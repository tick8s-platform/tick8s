-- 012_shared_department_core.sql
-- Shared Department Core tables for all 15 Tick8's EMOS portals
-- Pooler-safe RLS using current_setting('app.current_user_id', true)

CREATE TABLE IF NOT EXISTS public.department_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  dept_slug varchar(64) NOT NULL,
  role text NOT NULL CHECK (role IN ('leader', 'co_leader', 'crew')),
  zone_label varchar(80) NOT NULL DEFAULT '',
  co_leader_scopes jsonb NOT NULL DEFAULT '{}'::jsonb,
  phone_e164 varchar(20),
  availability_status text NOT NULL DEFAULT 'active' CHECK (availability_status IN ('active', 'on_break', 'unavailable')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, workstream_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.department_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  dept_slug varchar(64) NOT NULL,
  title varchar(160) NOT NULL,
  description text NOT NULL DEFAULT '',
  owner_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  collaborator_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  status text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'blocked', 'done')),
  blocked_reason varchar(400),
  zone_label varchar(80),
  due_at timestamptz,
  source_message_id uuid,
  created_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dept_tasks_owner_idx ON public.department_tasks (event_id, owner_id, status);
CREATE INDEX IF NOT EXISTS dept_tasks_stream_idx ON public.department_tasks (workstream_id, status, priority);

ALTER TABLE public.department_messages
  ADD COLUMN IF NOT EXISTS channel_type text NOT NULL DEFAULT 'dept_general'
    CHECK (channel_type IN ('dept_general', 'dept_leadership', 'zone_shift', 'direct_message')),
  ADD COLUMN IF NOT EXISTS zone_id varchar(80),
  ADD COLUMN IF NOT EXISTS reply_to_id uuid REFERENCES public.department_messages(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_pinned boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.department_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  dept_slug varchar(64) NOT NULL,
  author_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  title varchar(160) NOT NULL,
  body text NOT NULL,
  severity text NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'urgent', 'emergency')),
  target_zone varchar(80),
  requires_ack boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.announcement_acknowledgements (
  announcement_id uuid NOT NULL REFERENCES public.department_announcements(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  acknowledged_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (announcement_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.department_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  dept_slug varchar(64) NOT NULL,
  title varchar(160) NOT NULL,
  description text NOT NULL,
  severity text NOT NULL DEFAULT 'moderate' CHECK (severity IN ('minor', 'moderate', 'critical')),
  category varchar(80) NOT NULL,
  zone_label varchar(80),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'mitigated', 'resolved', 'escalated')),
  photo_url text,
  reported_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  owner_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.department_shifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  dept_slug varchar(64) NOT NULL,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  shift_label varchar(80) NOT NULL,
  zone_label varchar(80) NOT NULL,
  supervisor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL REFERENCES public.department_shifts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  check_in_method text NOT NULL CHECK (check_in_method IN ('totp_qr', 'manual')),
  checked_in_at timestamptz NOT NULL DEFAULT now(),
  checked_out_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.department_handovers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  dept_slug varchar(64) NOT NULL,
  outgoing_lead_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  incoming_lead_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  outgoing_shift_label varchar(80) NOT NULL,
  incoming_shift_label varchar(80) NOT NULL,
  summary text NOT NULL,
  open_issues_count integer NOT NULL DEFAULT 0,
  pending_tasks_count integer NOT NULL DEFAULT 0,
  acknowledged_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.interdepartmental_pings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  from_dept_slug varchar(64) NOT NULL,
  to_dept_slug varchar(64) NOT NULL,
  sender_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  assigned_owner_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent', 'critical')),
  category varchar(80) NOT NULL,
  zone_label varchar(80),
  title varchar(160) NOT NULL,
  summary text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'in_progress', 'resolved', 'rejected')),
  resolution_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS interp_pings_target_idx ON public.interdepartmental_pings (event_id, to_dept_slug, status, created_at DESC);

ALTER TABLE public.department_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcement_acknowledgements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_handovers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interdepartmental_pings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS dept_memberships_isolation ON public.department_memberships;
CREATE POLICY dept_memberships_isolation ON public.department_memberships
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
  );

DROP POLICY IF EXISTS dept_tasks_isolation ON public.department_tasks;
CREATE POLICY dept_tasks_isolation ON public.department_tasks
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
  );

DROP POLICY IF EXISTS dept_announcements_isolation ON public.department_announcements;
CREATE POLICY dept_announcements_isolation ON public.department_announcements
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
  );

DROP POLICY IF EXISTS dept_issues_isolation ON public.department_issues;
CREATE POLICY dept_issues_isolation ON public.department_issues
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
  );

DROP POLICY IF EXISTS dept_shifts_isolation ON public.department_shifts;
CREATE POLICY dept_shifts_isolation ON public.department_shifts
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
  );

DROP POLICY IF EXISTS dept_handovers_isolation ON public.department_handovers;
CREATE POLICY dept_handovers_isolation ON public.department_handovers
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
  );

DROP POLICY IF EXISTS interp_pings_isolation ON public.interdepartmental_pings;
CREATE POLICY interp_pings_isolation ON public.interdepartmental_pings
  USING (
    event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
  );
