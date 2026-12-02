-- 011_department_portals_and_auth.sql
-- Adds Department Portal configs (slug, icon, accent_color, enabled_modules),
-- Email-to-Portal invites (Google OAuth auto-routing), Intra-Dept Chat,
-- Cross-Dept Notifications, Web Push Subscriptions, Attendee Bans,
-- Department Module Records, and strict per-department Supabase RLS isolation.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS email varchar(255);

CREATE INDEX IF NOT EXISTS users_email_lower_idx
  ON public.users (lower(email))
  WHERE email IS NOT NULL;

ALTER TABLE public.project_workstreams
  ADD COLUMN IF NOT EXISTS slug varchar(100),
  ADD COLUMN IF NOT EXISTS is_prebuilt boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS icon varchar(50) NOT NULL DEFAULT 'layers',
  ADD COLUMN IF NOT EXISTS accent_color varchar(20) NOT NULL DEFAULT '#00FFA3',
  ADD COLUMN IF NOT EXISTS enabled_modules jsonb NOT NULL DEFAULT '{"chat":true,"tasks":true}'::jsonb;

-- Backfill slug for any pre-existing workstreams safely
UPDATE public.project_workstreams
SET slug = trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g'))
WHERE slug IS NULL;

ALTER TABLE public.project_workstreams
  ALTER COLUMN slug SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'project_workstreams_event_slug_key'
  ) THEN
    ALTER TABLE public.project_workstreams
      ADD CONSTRAINT project_workstreams_event_slug_key UNIQUE (event_id, slug);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.event_team_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  email varchar(255) NOT NULL,
  user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  portal_type text NOT NULL CHECK (portal_type IN ('department', 'gate_scanner', 'promoter')),
  role text NOT NULL CHECK (role IN ('leader', 'co_leader', 'crew', 'promoter', 'gate_scanner')),
  shift_label varchar(80) NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  invited_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS event_team_invites_unique_idx
  ON public.event_team_invites (event_id, lower(email), portal_type, COALESCE(workstream_id, '00000000-0000-0000-0000-000000000000'::uuid));

CREATE INDEX IF NOT EXISTS event_team_invites_email_idx
  ON public.event_team_invites (lower(email))
  WHERE is_active = true;

CREATE TABLE IF NOT EXISTS public.department_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipient_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  attachment_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dept_messages_stream_idx
  ON public.department_messages (workstream_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.cross_dept_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  from_workstream_id uuid REFERENCES public.project_workstreams(id) ON DELETE SET NULL,
  to_workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'action_needed', 'urgent')),
  title varchar(160) NOT NULL,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'resolved')),
  acknowledged_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  resolved_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cross_dept_notif_target_idx
  ON public.cross_dept_notifications (to_workstream_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.attendee_bans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  banned_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  reason varchar(500) NOT NULL,
  evidence_photo_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, ticket_id)
);

CREATE TABLE IF NOT EXISTS public.department_module_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  workstream_id uuid NOT NULL REFERENCES public.project_workstreams(id) ON DELETE CASCADE,
  module_key varchar(80) NOT NULL,
  status varchar(60) NOT NULL DEFAULT 'open',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dept_module_records_idx
  ON public.department_module_records (workstream_id, module_key, created_at DESC);

-- Strict per-department membership helper
CREATE OR REPLACE FUNCTION private.in_workstream(
  p_workstream_id uuid,
  p_roles text[] DEFAULT ARRAY['leader', 'co_leader', 'crew']
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.event_team_invites eti
    JOIN public.users u ON (eti.user_id = u.id OR (u.email IS NOT NULL AND lower(eti.email) = lower(u.email)))
    WHERE eti.workstream_id = p_workstream_id
      AND eti.is_active = true
      AND eti.role = ANY(p_roles)
      AND u.id = private.current_user_id()
  )
  OR EXISTS (
    SELECT 1
    FROM public.project_workstreams pw
    WHERE pw.id = p_workstream_id
      AND private.in_event(pw.event_id, ARRAY['admin'])
  );
$$;

REVOKE ALL ON FUNCTION private.in_workstream(uuid, text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.in_workstream(uuid, text[]) TO authenticated, service_role;

-- Enable RLS on all new tables
ALTER TABLE public.event_team_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cross_dept_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendee_bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_module_records ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.event_team_invites,
  public.department_messages,
  public.cross_dept_notifications,
  public.push_subscriptions,
  public.attendee_bans,
  public.department_module_records
TO authenticated, service_role;

-- Scoped RLS Policies (zero cross-department leakage)
DROP POLICY IF EXISTS invite_self_or_admin ON public.event_team_invites;
CREATE POLICY invite_self_or_admin ON public.event_team_invites
  FOR SELECT TO authenticated
  USING (
    user_id = private.current_user_id()
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = private.current_user_id()
        AND u.email IS NOT NULL
        AND lower(u.email) = lower(event_team_invites.email)
    )
    OR private.in_event(event_id, ARRAY['admin', 'staff'])
    OR (workstream_id IS NOT NULL AND private.in_workstream(workstream_id, ARRAY['leader', 'co_leader', 'crew']))
  );

DROP POLICY IF EXISTS invite_leader_write ON public.event_team_invites;
CREATE POLICY invite_leader_write ON public.event_team_invites
  FOR INSERT TO authenticated
  WITH CHECK (
    private.in_event(event_id, ARRAY['admin'])
    OR (workstream_id IS NOT NULL AND private.in_workstream(workstream_id, ARRAY['leader', 'co_leader']) AND role = 'crew')
  );

DROP POLICY IF EXISTS workstream_member_read ON public.project_workstreams;
CREATE POLICY workstream_member_read ON public.project_workstreams
  FOR SELECT TO authenticated
  USING (private.in_workstream(id));

DROP POLICY IF EXISTS task_workstream_member_all ON public.project_tasks;
CREATE POLICY task_workstream_member_all ON public.project_tasks
  FOR ALL TO authenticated
  USING (private.in_workstream(workstream_id))
  WITH CHECK (private.in_workstream(workstream_id, ARRAY['leader', 'co_leader', 'crew']));

DROP POLICY IF EXISTS dept_messages_isolated ON public.department_messages;
CREATE POLICY dept_messages_isolated ON public.department_messages
  FOR ALL TO authenticated
  USING (
    private.in_workstream(workstream_id)
    AND (recipient_id IS NULL OR sender_id = private.current_user_id() OR recipient_id = private.current_user_id())
  )
  WITH CHECK (
    private.in_workstream(workstream_id)
    AND sender_id = private.current_user_id()
  );

DROP POLICY IF EXISTS cross_dept_notif_read ON public.cross_dept_notifications;
CREATE POLICY cross_dept_notif_read ON public.cross_dept_notifications
  FOR SELECT TO authenticated
  USING (
    private.in_workstream(to_workstream_id)
    OR (from_workstream_id IS NOT NULL AND private.in_workstream(from_workstream_id))
    OR private.in_event(event_id, ARRAY['admin'])
  );

DROP POLICY IF EXISTS cross_dept_notif_insert ON public.cross_dept_notifications;
CREATE POLICY cross_dept_notif_insert ON public.cross_dept_notifications
  FOR INSERT TO authenticated
  WITH CHECK (
    sender_id = private.current_user_id()
    AND (
      (from_workstream_id IS NOT NULL AND private.in_workstream(from_workstream_id))
      OR private.in_event(event_id, ARRAY['admin'])
    )
  );

DROP POLICY IF EXISTS cross_dept_notif_update ON public.cross_dept_notifications;
CREATE POLICY cross_dept_notif_update ON public.cross_dept_notifications
  FOR UPDATE TO authenticated
  USING (private.in_workstream(to_workstream_id, ARRAY['leader', 'co_leader']) OR private.in_event(event_id, ARRAY['admin']))
  WITH CHECK (private.in_workstream(to_workstream_id, ARRAY['leader', 'co_leader']) OR private.in_event(event_id, ARRAY['admin']));

DROP POLICY IF EXISTS push_sub_self ON public.push_subscriptions;
CREATE POLICY push_sub_self ON public.push_subscriptions
  FOR ALL TO authenticated
  USING (user_id = private.current_user_id())
  WITH CHECK (user_id = private.current_user_id());

DROP POLICY IF EXISTS attendee_bans_security_read ON public.attendee_bans;
CREATE POLICY attendee_bans_security_read ON public.attendee_bans
  FOR SELECT TO authenticated
  USING (private.in_event(event_id));

DROP POLICY IF EXISTS attendee_bans_security_write ON public.attendee_bans;
CREATE POLICY attendee_bans_security_write ON public.attendee_bans
  FOR INSERT TO authenticated
  WITH CHECK (banned_by = private.current_user_id() AND private.in_event(event_id));

DROP POLICY IF EXISTS dept_module_records_isolated ON public.department_module_records;
CREATE POLICY dept_module_records_isolated ON public.department_module_records
  FOR ALL TO authenticated
  USING (private.in_workstream(workstream_id))
  WITH CHECK (private.in_workstream(workstream_id));
