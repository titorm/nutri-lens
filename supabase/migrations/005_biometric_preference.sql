-- Story 1.9: Add biometric_enabled preference to user_profiles
ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS biometric_enabled boolean DEFAULT false;
