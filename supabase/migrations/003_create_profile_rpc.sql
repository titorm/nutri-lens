-- Migration: 003_create_profile_rpc
-- Atomic profile + goals creation to prevent orphaned rows

CREATE OR REPLACE FUNCTION create_user_profile(
  p_user_id       uuid,
  p_weight_kg     numeric,
  p_height_cm     numeric,
  p_biological_sex text,
  p_birth_year    integer,
  p_objective     text,
  p_is_minor      boolean,
  p_daily_calories integer,
  p_daily_protein_g integer,
  p_daily_carbs_g  integer,
  p_daily_fat_g    integer,
  p_daily_sodium_mg integer DEFAULT NULL,
  p_daily_fiber_g   integer DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_profile_id  uuid;
  v_goals_id    uuid;
  v_active_from date := CURRENT_DATE;
BEGIN
  INSERT INTO user_profiles (
    id, weight_kg, height_cm, biological_sex, birth_year,
    objective, is_minor, onboarding_completed_at
  ) VALUES (
    p_user_id, p_weight_kg, p_height_cm, p_biological_sex, p_birth_year,
    p_objective, p_is_minor, NOW()
  )
  RETURNING id INTO v_profile_id;

  INSERT INTO user_goals (
    user_id, daily_calories, daily_protein_g, daily_carbs_g, daily_fat_g,
    daily_sodium_mg, daily_fiber_g, active_from
  ) VALUES (
    p_user_id, p_daily_calories, p_daily_protein_g, p_daily_carbs_g, p_daily_fat_g,
    p_daily_sodium_mg, p_daily_fiber_g, v_active_from
  )
  RETURNING id INTO v_goals_id;

  RETURN jsonb_build_object(
    'profileId', v_profile_id,
    'goalsId',   v_goals_id
  );
END;
$$;
