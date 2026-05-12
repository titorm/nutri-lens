-- Migration: 004_consent_and_deletion
-- Adds LGPD consent fields and atomic account deletion RPC

ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS consent_granted_at timestamptz,
  -- No DEFAULT here: existing rows stay NULL to accurately reflect that no
  -- consent was collected from them. Only new consents set this value.
  ADD COLUMN IF NOT EXISTS consent_version text,
  ADD COLUMN IF NOT EXISTS consent_refused_at timestamptz;

-- Backfill: intentionally omitted. consent_granted_at is brand-new in this migration,
-- so all existing rows have NULL — the WHERE clause would never match. No-op removed.

-- Atomic account deletion — cascade order matters (FK children before parents).
-- SECURITY DEFINER runs as function owner; search_path is locked to prevent
-- search-path hijacking.
-- NOTE: auth.uid() guard is intentionally absent here. This function is called
-- exclusively from the NestJS backend via the service-role key, where auth.uid()
-- returns NULL. Authorization is enforced at the API layer (AuthGuard + JWT claim).
CREATE OR REPLACE FUNCTION delete_user_account(target_user_id uuid)
RETURNS void AS $$
BEGIN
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
