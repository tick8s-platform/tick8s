-- 010_studio_maps_and_performers.sql
-- Adds Google Maps link and rich performer profiles (image, role, bio) to events.

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS google_maps_url text,
  ADD COLUMN IF NOT EXISTS performer_profiles jsonb NOT NULL DEFAULT '[]'::jsonb;
