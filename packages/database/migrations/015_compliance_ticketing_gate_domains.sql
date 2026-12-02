-- 015_compliance_ticketing_gate_domains.sql
-- Specialized Domain Tables for Wave C & D: Sponsors, Legal & NOC, Ticketing, Gate Scanners

CREATE TABLE IF NOT EXISTS public.sponsor_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  sponsor_name varchar(120) NOT NULL,
  stall_zone varchar(80) NOT NULL,
  deliverable_title varchar(160) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'delivered_pending_evidence', 'verified')),
  evidence_photo_url text,
  gstin varchar(20),
  sac_code varchar(10) NOT NULL DEFAULT '9996',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.legal_noc_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  authority_name varchar(120) NOT NULL,
  permit_type varchar(80) NOT NULL,
  status text NOT NULL DEFAULT 'identified' CHECK (status IN ('identified', 'submitted', 'approved', 'approved_with_conditions')),
  conditions_note varchar(500) NOT NULL DEFAULT '',
  offline_vault_pdf_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.legal_noc_legal_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title varchar(160) NOT NULL,
  access_class text NOT NULL DEFAULT 'privileged' CHECK (access_class = 'privileged'),
  counsel_notes text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.promoter_float_caps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  promoter_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  cap_paise bigint NOT NULL DEFAULT 1000000 CHECK (cap_paise <= 1000000),
  collected_cash_paise bigint NOT NULL DEFAULT 0 CHECK (collected_cash_paise >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, promoter_user_id)
);

CREATE TABLE IF NOT EXISTS public.gate_lanes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  gate_name varchar(60) NOT NULL,
  lane_code varchar(30) NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'paused', 'closed')),
  scans_total integer NOT NULL DEFAULT 0,
  mesh_peers integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, lane_code)
);

ALTER TABLE public.sponsor_deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_noc_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_noc_legal_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promoter_float_caps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gate_lanes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS legal_holds_privileged_leader_only ON public.legal_noc_legal_holds;
CREATE POLICY legal_holds_privileged_leader_only ON public.legal_noc_legal_holds
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
    AND current_setting('app.current_role', true) = 'leader'
  );
