CREATE FUNCTION private.immutable_journal() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN RAISE EXCEPTION 'Journal entries are immutable; post a compensating transfer'; END $$;
CREATE TRIGGER immutable_transfers BEFORE UPDATE OR DELETE ON public.financial_transfers FOR EACH ROW EXECUTE FUNCTION private.immutable_journal();
CREATE TRIGGER immutable_cash_ledger BEFORE UPDATE OR DELETE ON public.promoter_cash_ledger FOR EACH ROW EXECUTE FUNCTION private.immutable_journal();
CREATE TRIGGER immutable_accounts BEFORE UPDATE OR DELETE ON public.financial_accounts FOR EACH ROW EXECUTE FUNCTION private.immutable_journal();

CREATE FUNCTION private.check_account_tenant() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.promoter_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.promoters p JOIN public.events e ON e.id = p.event_id
    WHERE p.id = NEW.promoter_id AND e.organization_id = NEW.organization_id
  ) THEN RAISE EXCEPTION 'Account promoter belongs to another organization'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER account_tenant BEFORE INSERT ON public.financial_accounts FOR EACH ROW EXECUTE FUNCTION private.check_account_tenant();

-- The single row transfers an identical amount to both sides of the journal.
-- Cash custody increases on a debit and decreases on a credit.
CREATE FUNCTION private.check_transfer() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE a public.financial_accounts; p public.promoters; balance numeric; delta numeric;
BEGIN
  IF NEW.order_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.orders o JOIN public.events e ON e.id = o.event_id
    WHERE o.id = NEW.order_id AND e.organization_id = NEW.organization_id
  ) THEN RAISE EXCEPTION 'Order belongs to another organization'; END IF;
  -- Stable lock ordering prevents opposing transfers from deadlocking.
  FOR a IN SELECT * FROM public.financial_accounts WHERE id IN (NEW.debit_account_id, NEW.credit_account_id) ORDER BY id FOR UPDATE LOOP
    IF a.account_type = 'promoter_cash_in_hand' THEN
      SELECT * INTO STRICT p FROM public.promoters WHERE id = a.promoter_id FOR UPDATE;
      SELECT coalesce(sum(CASE WHEN debit_account_id = a.id THEN amount ELSE -amount END), 0)
        INTO balance FROM public.financial_transfers WHERE debit_account_id = a.id OR credit_account_id = a.id;
      delta := CASE WHEN NEW.debit_account_id = a.id THEN NEW.amount ELSE -NEW.amount END;
      IF balance + delta < 0 OR balance + delta > p.max_daily_float THEN RAISE EXCEPTION 'FLOAT_LIMIT_EXCEEDED'; END IF;
    END IF;
  END LOOP;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_transfer BEFORE INSERT ON public.financial_transfers FOR EACH ROW EXECUTE FUNCTION private.check_transfer();

CREATE FUNCTION public.record_cash_transfer(
  p_org uuid, p_debit uuid, p_credit uuid, p_amount numeric, p_order uuid, p_key text, p_notes text
) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE existing public.financial_transfers; result uuid;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount <> round(p_amount, 2) OR p_key IS NULL OR length(p_key) NOT BETWEEN 16 AND 128
  THEN RAISE EXCEPTION 'Invalid transfer amount or idempotency key'; END IF;
  -- All calls for this tenant serialize replay checks on the same row.
  PERFORM 1 FROM public.organizations WHERE id = p_org FOR UPDATE;
  SELECT * INTO existing FROM public.financial_transfers WHERE organization_id = p_org AND idempotency_key = p_key;
  IF FOUND THEN
    IF existing.debit_account_id IS DISTINCT FROM p_debit OR existing.credit_account_id IS DISTINCT FROM p_credit
      OR existing.amount IS DISTINCT FROM p_amount OR existing.order_id IS DISTINCT FROM p_order OR existing.reference_notes IS DISTINCT FROM p_notes
    THEN RAISE EXCEPTION 'IDEMPOTENCY_CONFLICT'; END IF;
    RETURN existing.id;
  END IF;
  INSERT INTO public.financial_transfers(organization_id,debit_account_id,credit_account_id,amount,order_id,idempotency_key,reference_notes)
    VALUES(p_org,p_debit,p_credit,p_amount,p_order,p_key,p_notes) RETURNING id INTO result;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.record_cash_transfer(uuid,uuid,uuid,numeric,uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_cash_transfer(uuid,uuid,uuid,numeric,uuid,text,text) TO service_role;
REVOKE UPDATE, DELETE, TRUNCATE ON public.financial_transfers, public.financial_accounts, public.promoter_cash_ledger FROM service_role;
