-- Add macro_visibility column to user_profiles
-- Stores which macros are visible on the dashboard per user preference
-- Default: calories, protein, carbs, fat enabled; sodium and fiber optional/disabled

ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS macro_visibility jsonb NOT NULL DEFAULT '{"calories":true,"protein":true,"carbs":true,"fat":true,"sodium":false,"fiber":false}';
