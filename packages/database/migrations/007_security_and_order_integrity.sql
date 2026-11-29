-- Security & order integrity hardening: store authoritative tier_id and quantity
-- directly on orders so webhook settlement and hold release never rely on client
-- bodies or mutable payment gateway notes.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS tier_id uuid REFERENCES public.ticket_tiers(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 10);

CREATE INDEX IF NOT EXISTS orders_pending_expiry_idx
  ON public.orders(hold_expires_at)
  WHERE status = 'pending';
