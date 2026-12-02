-- 014_live_show_media_creative_domains.sql
-- Specialized Domain Tables for Wave B & C: Stage, Artist Management, Design & Creative, Videography, Media & PR

CREATE TABLE IF NOT EXISTS public.stage_cues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  segment_title varchar(160) NOT NULL,
  cue_code varchar(30) NOT NULL,
  scheduled_time_ist varchar(16) NOT NULL,
  status text NOT NULL DEFAULT 'standby' CHECK (status IN ('standby', 'called', 'executed')),
  is_hold_active boolean NOT NULL DEFAULT false,
  notes varchar(500) NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.artist_engagements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  artist_name varchar(120) NOT NULL,
  stage_label varchar(80) NOT NULL,
  call_time_ist varchar(20) NOT NULL,
  runner_name varchar(100) NOT NULL DEFAULT '',
  runner_phone varchar(20),
  status text NOT NULL DEFAULT 'en_route' CHECK (status IN ('en_route', 'in_green_room', 'soundcheck', 'ready_for_stage', 'on_stage')),
  rider_status text NOT NULL DEFAULT 'pending' CHECK (rider_status IN ('pending', 'verified', 'blocked')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.artist_commercial_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  engagement_id uuid NOT NULL REFERENCES public.artist_engagements(id) ON DELETE CASCADE,
  milestone_label varchar(120) NOT NULL,
  amount_paise bigint NOT NULL DEFAULT 0,
  tds_section varchar(20) NOT NULL DEFAULT '194J',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.creative_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title varchar(160) NOT NULL,
  format_preset varchar(40) NOT NULL,
  status text NOT NULL DEFAULT 'brief' CHECK (status IN ('brief', 'in_progress', 'preflight', 'approved')),
  devanagari_verified boolean NOT NULL DEFAULT false,
  qr_quiet_zone_verified boolean NOT NULL DEFAULT false,
  preview_url text,
  external_source_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title varchar(160) NOT NULL,
  proxy_url text NOT NULL,
  external_master_url text,
  clearance text NOT NULL DEFAULT 'shortlisted' CHECK (clearance IN ('shortlisted', 'press_cleared', 'sponsor_cleared', 'needs_consent', 'takedown')),
  exif_gps_stripped boolean NOT NULL DEFAULT true,
  captured_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media_pr_accreditations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  journalist_name varchar(120) NOT NULL,
  outlet_name varchar(120) NOT NULL,
  locale varchar(10) NOT NULL DEFAULT 'en-IN',
  interview_slot varchar(60),
  checked_in boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media_pr_crisis_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title varchar(160) NOT NULL,
  statement_draft text NOT NULL,
  is_crisis boolean NOT NULL DEFAULT true,
  approved_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.stage_cues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_commercial_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creative_deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_pr_accreditations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_pr_crisis_holds ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS artist_milestones_leader_only ON public.artist_commercial_milestones;
CREATE POLICY artist_milestones_leader_only ON public.artist_commercial_milestones
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
    AND current_setting('app.current_role', true) = 'leader'
  );

DROP POLICY IF EXISTS media_pr_crisis_leader_only ON public.media_pr_crisis_holds;
CREATE POLICY media_pr_crisis_leader_only ON public.media_pr_crisis_holds
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
    AND current_setting('app.current_role', true) = 'leader'
  );
