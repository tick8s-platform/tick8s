-- JWT claims are trusted only after Clerk verification (PostgREST or API middleware).
CREATE FUNCTION private.current_user_id() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT id FROM public.users WHERE clerk_user_id = auth.jwt()->>'sub'
$$;
CREATE FUNCTION private.in_org(org uuid, roles text[] DEFAULT ARRAY['admin','finance','staff']) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.organizations WHERE id = org AND owner_id = private.current_user_id())
    OR EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id = org AND user_id = private.current_user_id() AND role = ANY(roles))
$$;
CREATE FUNCTION private.in_event(event uuid, roles text[] DEFAULT ARRAY['admin','finance','staff']) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.events WHERE id = event AND private.in_org(organization_id, roles))
$$;
REVOKE ALL ON FUNCTION private.current_user_id(), private.in_org(uuid,text[]), private.in_event(uuid,text[]) FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.current_user_id(), private.in_org(uuid,text[]), private.in_event(uuid,text[]) TO authenticated, service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON public.events, public.ticket_tiers TO anon;
GRANT SELECT ON public.users, public.organizations, public.organization_members, public.events, public.ticket_tiers,
  public.promoters, public.orders, public.tickets, public.gate_scanners, public.scan_logs, public.project_workstreams,
  public.project_tasks, public.noc_clearances, public.financial_accounts, public.financial_transfers, public.promoter_cash_ledger TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project_workstreams, public.project_tasks, public.noc_clearances TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public, private TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

CREATE POLICY self_read ON public.users FOR SELECT TO authenticated USING (id = private.current_user_id());
CREATE POLICY org_read ON public.organizations FOR SELECT TO authenticated USING (private.in_org(id));
CREATE POLICY members_read ON public.organization_members FOR SELECT TO authenticated USING (private.in_org(organization_id));
CREATE POLICY published_read ON public.events FOR SELECT TO anon, authenticated USING (status IN ('upcoming','doors_open','live','completed'));
CREATE POLICY event_team_read ON public.events FOR SELECT TO authenticated USING (private.in_org(organization_id));
CREATE POLICY tier_public_read ON public.ticket_tiers FOR SELECT TO anon, authenticated USING (is_active AND EXISTS(SELECT 1 FROM public.events e WHERE e.id = event_id AND e.status IN ('upcoming','doors_open','live','completed')));
CREATE POLICY tier_team_read ON public.ticket_tiers FOR SELECT TO authenticated USING(private.in_event(event_id));
CREATE POLICY promoter_read ON public.promoters FOR SELECT TO authenticated USING(user_id = private.current_user_id() OR private.in_event(event_id, ARRAY['admin','finance']));
CREATE POLICY order_read ON public.orders FOR SELECT TO authenticated USING(user_id = private.current_user_id() OR private.in_event(event_id, ARRAY['admin','finance']));
CREATE POLICY ticket_read ON public.tickets FOR SELECT TO authenticated USING(
  EXISTS(SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = private.current_user_id()) OR private.in_event(event_id)
);
CREATE POLICY scanner_read ON public.gate_scanners FOR SELECT TO authenticated USING(bouncer_id = private.current_user_id() OR private.in_event(event_id));
CREATE POLICY scan_read ON public.scan_logs FOR SELECT TO authenticated USING(private.in_event(event_id));
CREATE POLICY workstream_team ON public.project_workstreams FOR ALL TO authenticated USING(private.in_event(event_id, ARRAY['admin','staff'])) WITH CHECK(private.in_event(event_id, ARRAY['admin','staff']));
CREATE POLICY task_team ON public.project_tasks FOR ALL TO authenticated USING(private.in_event(event_id, ARRAY['admin','staff'])) WITH CHECK(private.in_event(event_id, ARRAY['admin','staff']));
CREATE POLICY noc_team ON public.noc_clearances FOR ALL TO authenticated USING(private.in_event(event_id, ARRAY['admin','staff'])) WITH CHECK(private.in_event(event_id, ARRAY['admin','staff']));
CREATE POLICY account_read ON public.financial_accounts FOR SELECT TO authenticated USING(
  private.in_org(organization_id, ARRAY['admin','finance']) OR EXISTS(SELECT 1 FROM public.promoters p WHERE p.id = promoter_id AND p.user_id = private.current_user_id())
);
CREATE POLICY transfer_finance_read ON public.financial_transfers FOR SELECT TO authenticated USING(private.in_org(organization_id, ARRAY['admin','finance']));
CREATE POLICY cash_ledger_read ON public.promoter_cash_ledger FOR SELECT TO authenticated USING(EXISTS(
  SELECT 1 FROM public.promoters p WHERE p.id = promoter_id AND (p.user_id = private.current_user_id() OR private.in_event(p.event_id, ARRAY['admin','finance']))
));
CREATE POLICY server_secrets ON private.ticket_secrets FOR ALL TO service_role USING(true) WITH CHECK(true);
