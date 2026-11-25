-- Consumer portal completion: rich event discovery metadata, tier squad rules,
-- student profile fields, Razorpay order holds, and persisted squad split-pay.

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS category varchar(80) NOT NULL DEFAULT 'Music',
  ADD COLUMN IF NOT EXISTS poster_url text,
  ADD COLUMN IF NOT EXISTS hero_url text,
  ADD COLUMN IF NOT EXISTS offer_label varchar(120),
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS performers jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS lat double precision,
  ADD COLUMN IF NOT EXISTS lng double precision;

CREATE INDEX IF NOT EXISTS events_venue_trgm_idx ON public.events USING gin(venue_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS events_district_category_idx ON public.events(district, category, status);

ALTER TABLE public.ticket_tiers
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS squad_min_qty integer NOT NULL DEFAULT 4 CHECK (squad_min_qty BETWEEN 2 AND 10),
  ADD COLUMN IF NOT EXISTS squad_discount_pct numeric(5,2) NOT NULL DEFAULT 15 CHECK (squad_discount_pct BETWEEN 0 AND 50);

ALTER TABLE public.users
  ALTER COLUMN phone_number DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS email varchar(255),
  ADD COLUMN IF NOT EXISTS home_district varchar(100) NOT NULL DEFAULT 'Sasaram',
  ADD COLUMN IF NOT EXISTS institution_name varchar(160),
  ADD COLUMN IF NOT EXISTS student_roll_no varchar(60),
  ADD COLUMN IF NOT EXISTS is_student_verified boolean NOT NULL DEFAULT false;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS gateway_order_id varchar(255) UNIQUE,
  ADD COLUMN IF NOT EXISTS hold_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS attendee_name varchar(255),
  ADD COLUMN IF NOT EXISTS attendee_phone varchar(20);

CREATE TABLE IF NOT EXISTS public.order_splits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  tier_id uuid NOT NULL REFERENCES public.ticket_tiers(id) ON DELETE RESTRICT,
  leader_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  room_code varchar(24) UNIQUE NOT NULL,
  split_token varchar(64) UNIQUE NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 2 AND 10),
  total_amount_paise integer NOT NULL CHECK (total_amount_paise > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'settled', 'expired')),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_split_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  split_id uuid NOT NULL REFERENCES public.order_splits(id) ON DELETE CASCADE,
  member_name varchar(120) NOT NULL,
  member_phone varchar(20),
  is_leader boolean NOT NULL DEFAULT false,
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  gateway_order_id varchar(255) UNIQUE,
  gateway_payment_id varchar(255) UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS order_splits_token_idx ON public.order_splits(split_token);
CREATE INDEX IF NOT EXISTS order_splits_leader_idx ON public.order_splits(leader_user_id);
CREATE INDEX IF NOT EXISTS order_split_shares_split_idx ON public.order_split_shares(split_id);

CREATE TRIGGER touch_updated_at_order_splits
  BEFORE UPDATE ON public.order_splits
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

ALTER TABLE public.order_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_split_shares ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.order_splits, public.order_split_shares FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.order_splits, public.order_split_shares TO authenticated;
GRANT ALL ON public.order_splits, public.order_split_shares TO service_role;

CREATE POLICY split_leader_read ON public.order_splits
  FOR SELECT TO authenticated
  USING (leader_user_id = private.current_user_id());

CREATE POLICY split_share_leader_read ON public.order_split_shares
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.order_splits s
      WHERE s.id = split_id AND s.leader_user_id = private.current_user_id()
    )
  );
