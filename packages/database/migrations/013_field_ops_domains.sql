-- 013_field_ops_domains.sql
-- Specialized Domain Tables for Wave A: Medical, Tech, Logistics, Hospitality, Security, Sanitation

CREATE TABLE IF NOT EXISTS public.medical_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  station_label varchar(80) NOT NULL,
  severity text NOT NULL CHECK (severity IN ('minor', 'moderate', 'critical')),
  quick_tag varchar(60) NOT NULL,
  status text NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'en_route', 'treating', 'discharged', 'hospital_transfer')),
  claimed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  notes varchar(500) NOT NULL DEFAULT '',
  wristband_ref varchar(80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.medical_stock_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  station_label varchar(80) NOT NULL,
  item_name varchar(120) NOT NULL,
  quantity integer NOT NULL DEFAULT 0,
  min_threshold integer NOT NULL DEFAULT 5,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, station_label, item_name)
);

CREATE TABLE IF NOT EXISTS public.tech_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  asset_code varchar(40) NOT NULL,
  name varchar(120) NOT NULL,
  category varchar(60) NOT NULL,
  zone_label varchar(80) NOT NULL DEFAULT 'Control Room',
  custodian_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'issued', 'faulty', 'returned')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, asset_code)
);

CREATE TABLE IF NOT EXISTS public.logistics_inventory_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  sku_code varchar(40) NOT NULL,
  item_name varchar(120) NOT NULL,
  warehouse_label varchar(80) NOT NULL,
  delta_available integer NOT NULL DEFAULT 0,
  delta_reserved integer NOT NULL DEFAULT 0,
  delta_in_transit integer NOT NULL DEFAULT 0,
  reason varchar(200) NOT NULL,
  actor_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.logistics_trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  trip_code varchar(30) NOT NULL,
  driver_name varchar(100) NOT NULL,
  driver_phone varchar(20) NOT NULL,
  origin_zone varchar(80) NOT NULL,
  dest_zone varchar(80) NOT NULL,
  status text NOT NULL DEFAULT 'dispatched' CHECK (status IN ('dispatched', 'in_transit', 'delivered_pod')),
  pod_photo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hospitality_arrivals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  guest_name varchar(120) NOT NULL,
  party_size integer NOT NULL DEFAULT 1,
  pickup_point varchar(80) NOT NULL,
  masked_phone varchar(24) NOT NULL,
  dietary_preset varchar(60) NOT NULL DEFAULT 'Veg',
  status text NOT NULL DEFAULT 'expected' CHECK (status IN ('expected', 'landed', 'at_desk', 'checked_in')),
  room_label varchar(40),
  room_state text NOT NULL DEFAULT 'proposed' CHECK (room_state IN ('proposed', 'confirmed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.security_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  zone_name varchar(80) NOT NULL,
  deployed_count integer NOT NULL DEFAULT 0,
  required_count integer NOT NULL DEFAULT 0,
  lead_name varchar(100) NOT NULL DEFAULT '',
  lead_phone varchar(20),
  status text NOT NULL DEFAULT 'clear' CHECK (status IN ('clear', 'watch', 'surge')),
  UNIQUE (event_id, zone_name)
);

CREATE TABLE IF NOT EXISTS public.security_sensitive_case_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  case_type text NOT NULL CHECK (case_type IN ('lost_person', 'minor_safeguarding', 'witness_statement')),
  summary text NOT NULL,
  restricted_to_role text NOT NULL DEFAULT 'leader',
  created_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sanitation_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  zone_code varchar(30) NOT NULL,
  zone_name varchar(100) NOT NULL,
  bin_fill_level text NOT NULL DEFAULT 'normal' CHECK (bin_fill_level IN ('normal', 'high', 'overflow')),
  last_round_at timestamptz,
  last_round_photo_url text,
  UNIQUE (event_id, zone_code)
);

CREATE TABLE IF NOT EXISTS public.sanitation_venue_handovers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  security_crowd_cleared boolean NOT NULL DEFAULT false,
  stage_power_isolated boolean NOT NULL DEFAULT false,
  landlord_signed_off boolean NOT NULL DEFAULT false,
  handover_notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id)
);

ALTER TABLE public.medical_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_stock_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tech_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logistics_inventory_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logistics_trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospitality_arrivals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_sensitive_case_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sanitation_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sanitation_venue_handovers ENABLE ROW LEVEL SECURITY;

-- Strict leader/co_leader isolation for sensitive security cases
DROP POLICY IF EXISTS security_sensitive_leader_only ON public.security_sensitive_case_details;
CREATE POLICY security_sensitive_leader_only ON public.security_sensitive_case_details
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
    AND current_setting('app.current_role', true) IN ('leader', 'co_leader')
  );
