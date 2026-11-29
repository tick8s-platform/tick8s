-- 009_event_rich_details.sql
-- Adds organizer-editable rich event details (FAQs, Terms, Gate Rules, Facilities,
-- Schedule Steps, Highlights, Gallery URLs, Languages, Age Restriction) to public.events.

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS terms_and_conditions text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS gate_rules jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS facilities jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS gallery_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS languages text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS age_restriction varchar(80) NOT NULL DEFAULT 'All Ages',
  ADD COLUMN IF NOT EXISTS highlight_notes jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS schedule_steps jsonb NOT NULL DEFAULT '[]'::jsonb;
