-- BookMyShow-style M-Ticket enhancements: event entry mode, ticket holder ownership,
-- transfer counters, and secure single-active-claim ticket transfers.

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS entry_mode text NOT NULL DEFAULT 'mticket_totp'
  CHECK (entry_mode IN ('mticket_totp', 'eticket_pdf', 'hybrid'));

ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS holder_user_id uuid REFERENCES public.users(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS transfer_count integer NOT NULL DEFAULT 0 CHECK (transfer_count >= 0),
  ADD COLUMN IF NOT EXISTS last_transferred_at timestamptz;

UPDATE public.tickets t
SET holder_user_id = o.user_id
FROM public.orders o
WHERE o.id = t.order_id
  AND t.holder_user_id IS NULL;

CREATE INDEX IF NOT EXISTS tickets_holder_idx ON public.tickets(holder_user_id);

DROP POLICY IF EXISTS ticket_read ON public.tickets;
CREATE POLICY ticket_read ON public.tickets
  FOR SELECT TO authenticated
  USING (
    holder_user_id = private.current_user_id()
    OR (
      holder_user_id IS NULL
      AND EXISTS (
        SELECT 1 FROM public.orders o
        WHERE o.id = order_id AND o.user_id = private.current_user_id()
      )
    )
    OR private.in_event(event_id)
  );

CREATE TABLE IF NOT EXISTS public.ticket_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  from_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  to_user_id uuid REFERENCES public.users(id) ON DELETE RESTRICT,
  recipient_name varchar(120) NOT NULL,
  recipient_phone varchar(20) NOT NULL CHECK (recipient_phone ~ '^\+[1-9][0-9]{7,14}$'),
  claim_token_hash varchar(64) UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'cancelled', 'expired')),
  expires_at timestamptz NOT NULL,
  claimed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ticket_transfers_one_pending_idx
  ON public.ticket_transfers(ticket_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS ticket_transfers_from_idx ON public.ticket_transfers(from_user_id);
CREATE INDEX IF NOT EXISTS ticket_transfers_to_idx ON public.ticket_transfers(to_user_id);
CREATE INDEX IF NOT EXISTS ticket_transfers_token_idx ON public.ticket_transfers(claim_token_hash);

CREATE TRIGGER touch_updated_at_ticket_transfers
  BEFORE UPDATE ON public.ticket_transfers
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

ALTER TABLE public.ticket_transfers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ticket_transfers FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ticket_transfers TO authenticated;
GRANT ALL ON public.ticket_transfers TO service_role;

CREATE POLICY ticket_transfer_participant_read ON public.ticket_transfers
  FOR SELECT TO authenticated
  USING (
    from_user_id = private.current_user_id()
    OR to_user_id = private.current_user_id()
    OR private.in_event(event_id)
  );
