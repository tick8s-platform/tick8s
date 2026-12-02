-- 016_department_domain_rls_and_indexes.sql
-- Completes explicit RLS policies across all 012-015 department core & domain tables,
-- adds offline mutation idempotency ledger, and indexes all primary domain list queries.

-- 1. Offline Outbox Idempotency Ledger (prevents duplicate inserts when Dexie retries flaky requests)
CREATE TABLE IF NOT EXISTS public.department_mutation_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  dept_slug varchar(64) NOT NULL,
  client_mutation_id varchar(128) NOT NULL,
  actor_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  endpoint varchar(160) NOT NULL,
  response_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, client_mutation_id)
);

ALTER TABLE public.department_mutation_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS dept_mutation_log_isolation ON public.department_mutation_log;
CREATE POLICY dept_mutation_log_isolation ON public.department_mutation_log
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
    OR private.in_event(event_id)
  )
  WITH CHECK (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
    OR private.in_event(event_id)
  );

-- 2. Complete missing RLS policies for 012 join tables
DROP POLICY IF EXISTS announcement_ack_isolation ON public.announcement_acknowledgements;
CREATE POLICY announcement_ack_isolation ON public.announcement_acknowledgements
  USING (
    user_id = private.current_user_id()
    OR EXISTS (
      SELECT 1 FROM public.department_announcements da
      WHERE da.id = announcement_acknowledgements.announcement_id
        AND (
          da.event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
          OR private.in_event(da.event_id)
        )
    )
  )
  WITH CHECK (
    user_id = private.current_user_id()
    OR EXISTS (
      SELECT 1 FROM public.department_announcements da
      WHERE da.id = announcement_acknowledgements.announcement_id
        AND (
          da.event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
          OR private.in_event(da.event_id)
        )
    )
  );

DROP POLICY IF EXISTS attendance_records_isolation ON public.attendance_records;
CREATE POLICY attendance_records_isolation ON public.attendance_records
  USING (
    user_id = private.current_user_id()
    OR EXISTS (
      SELECT 1 FROM public.department_shifts ds
      WHERE ds.id = attendance_records.shift_id
        AND (
          ds.event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
          OR private.in_event(ds.event_id)
        )
    )
  )
  WITH CHECK (
    user_id = private.current_user_id()
    OR EXISTS (
      SELECT 1 FROM public.department_shifts ds
      WHERE ds.id = attendance_records.shift_id
        AND (
          ds.event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
          OR private.in_event(ds.event_id)
        )
    )
  );

-- 3. Complete missing RLS policies across 013-015 specialized domain tables
DO $$
DECLARE
  tbl text;
  domain_tables text[] := ARRAY[
    'medical_incidents',
    'medical_stock_items',
    'tech_assets',
    'logistics_inventory_ledger',
    'logistics_trips',
    'hospitality_arrivals',
    'security_zones',
    'sanitation_zones',
    'sanitation_venue_handovers',
    'stage_cues',
    'artist_engagements',
    'creative_deliverables',
    'media_assets',
    'media_pr_accreditations',
    'sponsor_deliverables',
    'legal_noc_applications',
    'promoter_float_caps',
    'gate_lanes'
  ];
BEGIN
  FOREACH tbl IN ARRAY domain_tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_event_isolation', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I USING (event_id = NULLIF(current_setting(''app.current_event_id'', true), '''')::uuid OR private.in_event(event_id)) WITH CHECK (event_id = NULLIF(current_setting(''app.current_event_id'', true), '''')::uuid OR private.in_event(event_id))',
      tbl || '_event_isolation',
      tbl
    );
  END LOOP;
END $$;

-- 4. Allow Event Admins via private.in_event alongside PgBouncer GUCs on leader-restricted tables
DROP POLICY IF EXISTS security_sensitive_leader_only ON public.security_sensitive_case_details;
CREATE POLICY security_sensitive_leader_only ON public.security_sensitive_case_details
  USING (
    (
      event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
      AND current_setting('app.current_role', true) IN ('leader', 'co_leader')
    )
    OR private.in_event(event_id, ARRAY['admin'])
  );

DROP POLICY IF EXISTS artist_milestones_leader_only ON public.artist_commercial_milestones;
CREATE POLICY artist_milestones_leader_only ON public.artist_commercial_milestones
  USING (
    (
      event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
      AND current_setting('app.current_role', true) = 'leader'
    )
    OR private.in_event(event_id, ARRAY['admin', 'finance'])
  );

DROP POLICY IF EXISTS media_pr_crisis_leader_only ON public.media_pr_crisis_holds;
CREATE POLICY media_pr_crisis_leader_only ON public.media_pr_crisis_holds
  USING (
    (
      event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
      AND current_setting('app.current_role', true) = 'leader'
    )
    OR private.in_event(event_id, ARRAY['admin'])
  );

DROP POLICY IF EXISTS legal_holds_privileged_leader_only ON public.legal_noc_legal_holds;
CREATE POLICY legal_holds_privileged_leader_only ON public.legal_noc_legal_holds
  USING (
    (
      event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
      AND current_setting('app.current_role', true) = 'leader'
    )
    OR private.in_event(event_id, ARRAY['admin'])
  );

-- 5. Least-privilege grants for authenticated and service_role (zero anon access)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.department_memberships,
  public.department_tasks,
  public.department_announcements,
  public.announcement_acknowledgements,
  public.department_issues,
  public.department_shifts,
  public.attendance_records,
  public.department_handovers,
  public.interdepartmental_pings,
  public.medical_incidents,
  public.medical_stock_items,
  public.tech_assets,
  public.logistics_inventory_ledger,
  public.logistics_trips,
  public.hospitality_arrivals,
  public.security_zones,
  public.security_sensitive_case_details,
  public.sanitation_zones,
  public.sanitation_venue_handovers,
  public.stage_cues,
  public.artist_engagements,
  public.artist_commercial_milestones,
  public.creative_deliverables,
  public.media_assets,
  public.media_pr_accreditations,
  public.media_pr_crisis_holds,
  public.sponsor_deliverables,
  public.legal_noc_applications,
  public.legal_noc_legal_holds,
  public.promoter_float_caps,
  public.gate_lanes,
  public.department_mutation_log
TO authenticated, service_role;

-- 6. Performance indexes for portal bootstrap queries
CREATE INDEX IF NOT EXISTS medical_incidents_event_idx ON public.medical_incidents (event_id, created_at DESC);
CREATE INDEX IF NOT EXISTS tech_assets_event_idx ON public.tech_assets (event_id, status);
CREATE INDEX IF NOT EXISTS logistics_ledger_event_idx ON public.logistics_inventory_ledger (event_id, created_at DESC);
CREATE INDEX IF NOT EXISTS logistics_trips_event_idx ON public.logistics_trips (event_id, created_at DESC);
CREATE INDEX IF NOT EXISTS hospitality_arrivals_event_idx ON public.hospitality_arrivals (event_id, created_at DESC);
CREATE INDEX IF NOT EXISTS stage_cues_event_idx ON public.stage_cues (event_id, sort_order ASC, scheduled_time_ist ASC);
CREATE INDEX IF NOT EXISTS creative_deliverables_event_idx ON public.creative_deliverables (event_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS media_assets_event_idx ON public.media_assets (event_id, captured_at DESC);
CREATE INDEX IF NOT EXISTS sponsor_deliverables_event_idx ON public.sponsor_deliverables (event_id, status);
CREATE INDEX IF NOT EXISTS legal_noc_apps_event_idx ON public.legal_noc_applications (event_id, status);
