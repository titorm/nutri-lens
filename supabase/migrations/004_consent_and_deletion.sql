-- Migration: 004_consent_and_deletion
-- Adds LGPD consent fields and atomic account deletion RPC

ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS consent_granted_at timestamptz,
  -- No DEFAULT here: existing rows stay NULL to accurately reflect that no
  -- consent was collected from them. Only new consents set this value.
  ADD COLUMN IF NOT EXISTS consent_version text,
  ADD COLUMN IF NOT EXISTS consent_refused_at timestamptz;

-- Backfill: only rows that already have a consent timestamp get the version tag.
-- Rows without consent_granted_at remain NULL (never consented under this mechanism).
UPDATE user_profiles
  SET consent_version = 'v1.0-2026'
  WHERE consent_granted_at IS NOT NULL AND consent_version IS NULL;

-- Atomic account deletion — cascade order matters (FK children before parents).
-- SECURITY DEFINER runs as function owner; search_path is locked to prevent
-- search-path hijacking. auth.uid() check ensures callers can only delete
-- their own account even if the RPC is called directly via PostgREST.
CREATE OR REPLACE FUNCTION delete_user_account(target_user_id uuid)
RETURNS void AS $$
BEGIN
  IF auth.uid() IS DISTINCT FROM target_user_id THEN
    RAISE EXCEPTION 'forbidden: caller may only delete their own account';
  END IF;

  DELETE FROM recipe_items ri
    USING recipes r
    WHERE ri.recipe_id = r.id AND r.user_id = target_user_id;

  DELETE FROM recipes WHERE user_id = target_user_id;
  DELETE FROM consumption_logs WHERE user_id = target_user_id;
  DELETE FROM receipt_imports WHERE user_id = target_user_id;
  DELETE FROM user_goals WHERE user_id = target_user_id;
  DELETE FROM user_profiles WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
