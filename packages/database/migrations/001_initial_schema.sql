CREATE SCHEMA IF NOT EXISTS private;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TYPE public.user_role AS ENUM ('customer','organizer','promoter','bouncer','admin');
CREATE TYPE public.event_status AS ENUM ('draft','upcoming','doors_open','live','completed','cancelled','archived');
CREATE TYPE public.ticket_scan_status AS ENUM ('valid','scanned','revoked','duplicate_attempt');
CREATE TYPE public.order_status AS ENUM ('pending','paid','failed','expired','refunded');
CREATE TYPE public.ledger_account_type AS ENUM ('promoter_cash_in_hand','organizer_host_receivable','tick8s_platform_revenue','promoter_commission_payable','organizer_cash');

CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id varchar(255) UNIQUE NOT NULL,
  phone_number varchar(20) UNIQUE NOT NULL CHECK (phone_number ~ '^\+[1-9][0-9]{7,14}$'),
  full_name varchar(255) NOT NULL,
  role public.user_role NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clerk_org_id varchar(255) UNIQUE NOT NULL,
  owner_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  name varchar(255) NOT NULL, slug varchar(100) UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.organization_members (
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('admin','finance','staff')),
  PRIMARY KEY (organization_id, user_id)
);
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  slug varchar(100) UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), title varchar(255) NOT NULL,
  description text NOT NULL DEFAULT '', district varchar(100) NOT NULL, state varchar(100) NOT NULL,
  venue_name varchar(255) NOT NULL, venue_address text NOT NULL,
  doors_open_at timestamptz NOT NULL, starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
  status public.event_status NOT NULL DEFAULT 'draft',
  search_document tsvector GENERATED ALWAYS AS (to_tsvector('simple', title || ' ' || description || ' ' || district)) STORED,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (doors_open_at <= starts_at AND starts_at < ends_at), UNIQUE (id, organization_id)
);
CREATE TABLE public.ticket_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  name varchar(100) NOT NULL, price_inr numeric(10,2) NOT NULL CHECK (price_inr >= 0),
  total_capacity integer NOT NULL CHECK (total_capacity > 0),
  seats_sold integer NOT NULL DEFAULT 0 CHECK (seats_sold BETWEEN 0 AND total_capacity),
  max_per_order integer NOT NULL DEFAULT 10 CHECK (max_per_order BETWEEN 1 AND 10),
  is_active boolean NOT NULL DEFAULT true, UNIQUE (id, event_id), UNIQUE (event_id, name)
);
CREATE TABLE public.promoters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  referral_code varchar(20) UNIQUE NOT NULL CHECK (referral_code ~ '^[A-Z0-9_-]{3,20}$'),
  target_quota integer NOT NULL DEFAULT 50 CHECK (target_quota >= 0),
  max_daily_float numeric(10,2) NOT NULL DEFAULT 10000 CHECK (max_daily_float >= 0),
  commission_rate_percent numeric(5,2) NOT NULL DEFAULT 10 CHECK (commission_rate_percent BETWEEN 0 AND 100),
  is_active boolean NOT NULL DEFAULT true, UNIQUE (event_id, user_id), UNIQUE (id, event_id)
);
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT, promoter_id uuid,
  gross_amount numeric(10,2) NOT NULL CHECK (gross_amount >= 0),
  discount_amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (discount_amount BETWEEN 0 AND gross_amount),
  platform_fee numeric(10,2) NOT NULL DEFAULT 0 CHECK (platform_fee >= 0),
  net_amount numeric(10,2) GENERATED ALWAYS AS (gross_amount - discount_amount + platform_fee) STORED,
  payment_mode text NOT NULL CHECK (payment_mode IN ('upi','cash','complimentary')),
  status public.order_status NOT NULL DEFAULT 'pending', idempotency_key varchar(128) UNIQUE NOT NULL,
  gateway_payment_id varchar(255) UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (promoter_id, event_id) REFERENCES public.promoters(id, event_id) ON DELETE RESTRICT,
  UNIQUE (id, event_id), UNIQUE (id, promoter_id)
);
CREATE TABLE public.tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), serial bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  order_id uuid NOT NULL, event_id uuid NOT NULL, tier_id uuid NOT NULL,
  attendee_name varchar(255) NOT NULL, attendee_phone varchar(20) NOT NULL CHECK (attendee_phone ~ '^\+[1-9][0-9]{7,14}$'),
  attendee_roll_no varchar(100), scan_status public.ticket_scan_status NOT NULL DEFAULT 'valid',
  scanned_at timestamptz, wristband_serial varchar(64) UNIQUE, created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (order_id, event_id) REFERENCES public.orders(id, event_id) ON DELETE RESTRICT,
  FOREIGN KEY (tier_id, event_id) REFERENCES public.ticket_tiers(id, event_id) ON DELETE RESTRICT,
  UNIQUE (id, event_id)
);
-- Ticket DTOs and organizer reads cannot expose reusable gate secrets.
CREATE TABLE private.ticket_secrets (
  ticket_id uuid PRIMARY KEY REFERENCES public.tickets(id) ON DELETE CASCADE,
  encrypted_seed bytea NOT NULL CHECK (octet_length(encrypted_seed) >= 32),
  key_version integer NOT NULL CHECK (key_version > 0)
);
CREATE TABLE public.gate_scanners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  gate_id smallint NOT NULL CHECK (gate_id BETWEEN 0 AND 255), gate_name varchar(100) NOT NULL,
  device_id integer NOT NULL CHECK (device_id BETWEEN 0 AND 65535),
  bouncer_id uuid REFERENCES public.users(id) ON DELETE RESTRICT,
  is_active boolean NOT NULL DEFAULT false, UNIQUE(event_id, device_id), UNIQUE(id, event_id)
);
CREATE TABLE public.scan_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ticket_id uuid NOT NULL, event_id uuid NOT NULL,
  scanner_id uuid NOT NULL, status public.ticket_scan_status NOT NULL, scanned_at timestamptz NOT NULL,
  idempotency_key uuid UNIQUE NOT NULL,
  FOREIGN KEY(ticket_id, event_id) REFERENCES public.tickets(id, event_id) ON DELETE RESTRICT,
  FOREIGN KEY(scanner_id, event_id) REFERENCES public.gate_scanners(id, event_id) ON DELETE RESTRICT
);
CREATE TABLE public.project_workstreams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name varchar(100) NOT NULL, UNIQUE(id, event_id), UNIQUE(event_id, name)
);
CREATE TABLE public.project_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL, workstream_id uuid NOT NULL,
  title varchar(255) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','overdue','blocked','completed')),
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low','medium','high','critical')),
  assignee_id uuid REFERENCES public.users(id) ON DELETE SET NULL, due_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workstream_id, event_id) REFERENCES public.project_workstreams(id, event_id) ON DELETE CASCADE
);
CREATE TABLE public.noc_clearances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  authority text NOT NULL CHECK (authority IN ('police','sdo','fire','municipal','electricity')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted','approved','rejected')),
  document_path text, UNIQUE(event_id, authority)
);
CREATE TABLE public.financial_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  promoter_id uuid REFERENCES public.promoters(id) ON DELETE RESTRICT,
  account_type public.ledger_account_type NOT NULL, currency char(3) NOT NULL DEFAULT 'INR' CHECK(currency = 'INR'),
  CHECK ((account_type IN ('promoter_cash_in_hand','promoter_commission_payable')) = (promoter_id IS NOT NULL)),
  UNIQUE NULLS NOT DISTINCT (organization_id, promoter_id, account_type), UNIQUE(id, organization_id)
);
CREATE TABLE public.financial_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  debit_account_id uuid NOT NULL, credit_account_id uuid NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0), order_id uuid REFERENCES public.orders(id) ON DELETE RESTRICT,
  idempotency_key varchar(128) NOT NULL, reference_notes varchar(500) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), CHECK(debit_account_id <> credit_account_id),
  FOREIGN KEY (debit_account_id, organization_id) REFERENCES public.financial_accounts(id, organization_id) ON DELETE RESTRICT,
  FOREIGN KEY (credit_account_id, organization_id) REFERENCES public.financial_accounts(id, organization_id) ON DELETE RESTRICT,
  UNIQUE (organization_id, idempotency_key)
);
CREATE TABLE public.promoter_cash_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), promoter_id uuid NOT NULL REFERENCES public.promoters(id) ON DELETE RESTRICT,
  order_id uuid UNIQUE NOT NULL, amount_collected numeric(10,2) NOT NULL CHECK(amount_collected > 0),
  promoter_commission numeric(10,2) NOT NULL CHECK(promoter_commission BETWEEN 0 AND amount_collected),
  net_host_payable numeric(10,2) GENERATED ALWAYS AS (amount_collected - promoter_commission) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (order_id, promoter_id) REFERENCES public.orders(id, promoter_id) ON DELETE RESTRICT
);

CREATE INDEX users_role_idx ON public.users(role);
CREATE INDEX organizations_owner_idx ON public.organizations(owner_id);
CREATE INDEX members_user_idx ON public.organization_members(user_id);
CREATE INDEX events_org_idx ON public.events(organization_id);
CREATE INDEX events_search_idx ON public.events USING gin(search_document);
CREATE INDEX events_title_trgm_idx ON public.events USING gin(title gin_trgm_ops);
CREATE INDEX promoters_user_idx ON public.promoters(user_id);
CREATE INDEX orders_user_idx ON public.orders(user_id);
CREATE INDEX orders_event_idx ON public.orders(event_id);
CREATE INDEX orders_promoter_idx ON public.orders(promoter_id);
CREATE INDEX tickets_order_idx ON public.tickets(order_id);
CREATE INDEX tickets_tier_idx ON public.tickets(tier_id);
CREATE INDEX tickets_event_scan_idx ON public.tickets(event_id, scan_status);
CREATE INDEX scanners_bouncer_idx ON public.gate_scanners(bouncer_id);
CREATE INDEX scans_ticket_idx ON public.scan_logs(ticket_id);
CREATE INDEX scans_scanner_idx ON public.scan_logs(scanner_id);
CREATE INDEX tasks_stream_idx ON public.project_tasks(workstream_id);
CREATE INDEX tasks_event_idx ON public.project_tasks(event_id);
CREATE INDEX tasks_assignee_idx ON public.project_tasks(assignee_id);
CREATE INDEX accounts_promoter_idx ON public.financial_accounts(promoter_id);
CREATE INDEX transfers_debit_idx ON public.financial_transfers(debit_account_id);
CREATE INDEX transfers_credit_idx ON public.financial_transfers(credit_account_id);
CREATE INDEX transfers_order_idx ON public.financial_transfers(order_id);
CREATE INDEX cash_ledger_promoter_idx ON public.promoter_cash_ledger(promoter_id);

CREATE FUNCTION private.touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['users','organizations','events','orders','project_tasks'] LOOP
    EXECUTE format('CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at()', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['users','organizations','organization_members','events','ticket_tiers','promoters','orders','tickets','gate_scanners','scan_logs','project_workstreams','project_tasks','noc_clearances','financial_accounts','financial_transfers','promoter_cash_ledger'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
  END LOOP;
END $$;
ALTER TABLE private.ticket_secrets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.ticket_secrets FROM PUBLIC, anon, authenticated;
