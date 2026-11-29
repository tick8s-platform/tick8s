-- 008_host_os_modules.sql
-- Adds Sponsors, Vendor Network, Promo Codes, Volunteer Gate Scanner PINs,
-- and Organization Payout/GST Settings with strict Supabase RLS policies.

CREATE TABLE IF NOT EXISTS public.event_sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  brand_name varchar(160) NOT NULL,
  tier text NOT NULL CHECK (tier IN ('title', 'stage', 'stall', 'digital')),
  amount_inr numeric(12, 2) NOT NULL DEFAULT 0 CHECK (amount_inr >= 0),
  payment_status text NOT NULL DEFAULT 'pitched' CHECK (payment_status IN ('pitched', 'invoiced', 'received')),
  vip_passes_quota integer NOT NULL DEFAULT 0 CHECK (vip_passes_quota >= 0),
  vip_passes_claimed integer NOT NULL DEFAULT 0 CHECK (vip_passes_claimed >= 0),
  deliverables text NOT NULL DEFAULT '',
  contact_name varchar(120),
  contact_phone varchar(40),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.event_vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  vendor_name varchar(160) NOT NULL,
  category text NOT NULL CHECK (category IN ('sound_lights', 'stage_truss', 'security', 'bar_catering', 'medical_fire', 'other')),
  contact_name varchar(120) NOT NULL,
  contact_phone varchar(40) NOT NULL,
  gstin varchar(20),
  quoted_inr numeric(12, 2) NOT NULL DEFAULT 0 CHECK (quoted_inr >= 0),
  advance_paid_inr numeric(12, 2) NOT NULL DEFAULT 0 CHECK (advance_paid_inr >= 0),
  status text NOT NULL DEFAULT 'shortlisted' CHECK (status IN ('shortlisted', 'booked', 'on_site', 'settled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.promo_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  code varchar(32) NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('flat', 'percent')),
  discount_value numeric(10, 2) NOT NULL CHECK (discount_value > 0),
  usage_limit integer NOT NULL DEFAULT 100 CHECK (usage_limit > 0),
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, code)
);

CREATE TABLE IF NOT EXISTS public.gate_scanner_pins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  volunteer_name varchar(120) NOT NULL,
  gate_name varchar(120) NOT NULL,
  pin_hash varchar(128) NOT NULL,
  pin_last_four char(4) NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.organization_payout_settings (
  organization_id uuid PRIMARY KEY REFERENCES public.organizations(id) ON DELETE CASCADE,
  legal_entity_name varchar(200) NOT NULL,
  gstin varchar(20),
  pan varchar(20),
  bank_name varchar(120) NOT NULL DEFAULT '',
  account_mask varchar(24) NOT NULL DEFAULT '',
  ifsc_code varchar(20) NOT NULL DEFAULT '',
  upi_vpa varchar(120),
  payout_cycle text NOT NULL DEFAULT 't_plus_2' CHECK (payout_cycle IN ('t_plus_2', 'weekly_friday', 'instant')),
  kyc_verified boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gate_scanner_pins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_payout_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.event_sponsors,
  public.event_vendors,
  public.promo_codes,
  public.gate_scanner_pins,
  public.organization_payout_settings
TO authenticated, service_role;

CREATE POLICY sponsor_team_all ON public.event_sponsors
  FOR ALL TO authenticated
  USING (private.in_event(event_id, ARRAY['admin', 'finance', 'staff']))
  WITH CHECK (private.in_event(event_id, ARRAY['admin', 'finance', 'staff']));

CREATE POLICY vendor_team_all ON public.event_vendors
  FOR ALL TO authenticated
  USING (private.in_event(event_id, ARRAY['admin', 'finance', 'staff']))
  WITH CHECK (private.in_event(event_id, ARRAY['admin', 'finance', 'staff']));

CREATE POLICY promo_team_all ON public.promo_codes
  FOR ALL TO authenticated
  USING (private.in_event(event_id, ARRAY['admin', 'staff']))
  WITH CHECK (private.in_event(event_id, ARRAY['admin', 'staff']));

CREATE POLICY gate_pin_team_all ON public.gate_scanner_pins
  FOR ALL TO authenticated
  USING (private.in_event(event_id, ARRAY['admin', 'staff']))
  WITH CHECK (private.in_event(event_id, ARRAY['admin', 'staff']));

CREATE POLICY org_payout_settings_team_all ON public.organization_payout_settings
  FOR ALL TO authenticated
  USING (private.in_org(organization_id, ARRAY['admin', 'finance']))
  WITH CHECK (private.in_org(organization_id, ARRAY['admin', 'finance']));
