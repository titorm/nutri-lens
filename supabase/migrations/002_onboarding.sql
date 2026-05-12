-- Migration: 002_onboarding
-- Adds onboarding fields to user_profiles

ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS onboarding_completed_at timestamptz;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS is_minor boolean DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS objective text CHECK (objective IN ('lose_weight', 'maintain', 'gain_muscle', 'athletic_performance'));
