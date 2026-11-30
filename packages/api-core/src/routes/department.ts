import {
  OptionalModuleKeySchema,
  createAttendeeBanSchema,
  createCrossDeptNotificationSchema,
  createDepartmentMessageSchema,
  createModuleRecordSchema,
  pushSubscriptionSchema,
  taskStatusSchema,
  updateCrossDeptNotificationStatusSchema,
  updateDepartmentTogglesSchema,
  type DepartmentRole,
  type EnabledModules,
  type ResolvedPortalAssignment,
} from "@tick8s/types";
import { z } from "zod";
import type { FastifyInstance, FastifyPluginAsync, FastifyRequest } from "fastify";
import { resolveOrCreateDbUser, withDbTransaction } from "../services/ticket-minting.js";

interface MembershipContext {
  dbUserId: string;
  eventId: string;
  workstreamId: string;
  role: DepartmentRole;
}

async function resolveDbUserAndEmail(
  fastify: FastifyInstance,
  request: FastifyRequest,
): Promise<{ dbUserId: string; email: string | null }> {
  if (!request.user) {
    throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
  }
  const userRes = await fastify.db.query<{ id: string; email: string | null }>(
    `SELECT id, email FROM public.users WHERE clerk_user_id = $1 LIMIT 1`,
    [request.user.id],
  );
  const dbUser = userRes.rows[0] ?? (await resolveOrCreateDbUser(fastify.db, request.user));
  let email = request.user.email ?? (dbUser.email ? dbUser.email.toLowerCase() : null);

  // Fallback: Clerk default session JWTs omit `email` unless customized. Fetch from Clerk Users API.
  if (!email && process.env.CLERK_SECRET_KEY && request.user.id.startsWith("user_")) {
    try {
      const clerkRes = await fetch(
        `https://api.clerk.com/v1/users/${encodeURIComponent(request.user.id)}`,
        {
          headers: { Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}` },
        },
      );
      if (clerkRes.ok) {
        const clerkUser = (await clerkRes.json()) as {
          primary_email_address_id?: string | null;
          email_addresses?: Array<{ id: string; email_address?: string }>;
        };
        const primary = clerkUser.email_addresses?.find(
          (e) => e.id === clerkUser.primary_email_address_id,
        );
        const resolved = primary?.email_address ?? clerkUser.email_addresses?.[0]?.email_address;
        if (resolved) {
          email = resolved.trim().toLowerCase();
        }
      }
    } catch {
      // Ignore transient Clerk API failures
    }
  }

  if (email && !dbUser.email) {
    await fastify.db.query(
      `UPDATE public.users SET email = $1 WHERE id = $2 AND email IS NULL`,
      [email, dbUser.id],
    );
  }
  return { dbUserId: dbUser.id, email };
}

async function requireWorkstreamAccess(
  fastify: FastifyInstance,
  request: FastifyRequest,
  workstreamId: string,
  allowedRoles: readonly DepartmentRole[] = ["leader", "co_leader", "crew"],
): Promise<MembershipContext> {
  const { dbUserId, email } = await resolveDbUserAndEmail(fastify, request);

  const memberRes = await fastify.db.query<{
    eventId: string;
    role: DepartmentRole;
  }>(
    `SELECT eti.event_id AS "eventId", eti.role
     FROM public.event_team_invites eti
     WHERE eti.workstream_id = $1
       AND eti.is_active = true
       AND eti.portal_type = 'department'
       AND (eti.user_id = $2 OR ($3::text IS NOT NULL AND lower(eti.email) = lower($3)))
     LIMIT 1`,
    [workstreamId, dbUserId, email],
  );

  const membership = memberRes.rows[0];
  if (membership) {
    if (!allowedRoles.includes(membership.role)) {
      throw Object.assign(new Error("Insufficient department role permissions"), {
        statusCode: 403,
      });
    }
    return {
      dbUserId,
      eventId: membership.eventId,
      workstreamId,
      role: membership.role,
    };
  }

  // Fallback: allow Organization Owner / Admin full oversight as leader
  const adminRes = await fastify.db.query<{ eventId: string }>(
    `SELECT pw.event_id AS "eventId"
     FROM public.project_workstreams pw
     JOIN public.events e ON e.id = pw.event_id
     JOIN public.organizations o ON o.id = e.organization_id
     LEFT JOIN public.organization_members om
       ON om.organization_id = o.id AND om.user_id = $2 AND om.role = 'admin'
     WHERE pw.id = $1 AND (o.owner_id = $2 OR om.user_id IS NOT NULL)
     LIMIT 1`,
    [workstreamId, dbUserId],
  );
  if (adminRes.rows[0]) {
    return {
      dbUserId,
      eventId: adminRes.rows[0].eventId,
      workstreamId,
      role: "leader",
    };
  }

  throw Object.assign(new Error("Access restricted to assigned department members"), {
    statusCode: 403,
  });
}

export const departmentRoutes: FastifyPluginAsync = async (fastify) => {
  // 1. Google OAuth Email-to-Portal Auto-Routing Resolver
  fastify.get(
    "/api/v1/auth/resolve-portal",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      if (request.user?.email && request.user.emailVerified === false) {
        throw Object.assign(new Error("Verified Google email is required"), {
          statusCode: 403,
        });
      }
      const { dbUserId, email } = await resolveDbUserAndEmail(fastify, request);
      if (!email) {
        return reply.code(403).send({
          status: "ERROR",
          error: {
            code: "NOT_INVITED",
            message: "No email found on account. Ask your organizer for an invite.",
          },
        });
      }

      // Backfill user_id on matching invites
      await fastify.db.query(
        `UPDATE public.event_team_invites
         SET user_id = $1, updated_at = now()
         WHERE lower(email) = lower($2) AND user_id IS NULL AND is_active = true`,
        [dbUserId, email],
      );

      const res = await fastify.db.query<ResolvedPortalAssignment>(
        `SELECT eti.event_id AS "eventId",
                e.slug AS "eventSlug",
                e.title AS "eventTitle",
                eti.portal_type AS "portalType",
                eti.workstream_id AS "workstreamId",
                pw.slug AS "deptSlug",
                pw.name AS "deptName",
                eti.role,
                COALESCE(pw.enabled_modules, '{"chat":true,"tasks":true}'::jsonb) AS "enabledModules",
                eti.shift_label AS "shiftLabel"
         FROM public.event_team_invites eti
         JOIN public.events e ON e.id = eti.event_id
         LEFT JOIN public.project_workstreams pw ON pw.id = eti.workstream_id
         WHERE lower(eti.email) = lower($1) AND eti.is_active = true
         ORDER BY eti.created_at DESC`,
        [email],
      );

      if (res.rows.length === 0) {
        return reply.code(403).send({
          status: "ERROR",
          error: {
            code: "NOT_INVITED",
            message: "This email is not invited to any event portal yet.",
          },
        });
      }

      const first = res.rows[0]!;
      const singleTarget =
        res.rows.length === 1
          ? first.portalType === "department" && first.deptSlug
            ? `/${first.eventSlug}/${first.deptSlug}`
            : first.portalType === "promoter"
              ? `/promoter/${first.eventSlug}`
              : `/scanner/${first.eventSlug}`
          : "/switch-portal";

      return {
        status: "SUCCESS",
        data: {
          email,
          assignments: res.rows,
          redirectTarget: singleTarget,
        },
      };
    },
  );

  // 2. Department Portal Bootstrap (Role + Config + Roster + Tasks + Cross-Dept Alerts)
  fastify.get(
    "/api/v1/dept/:workstreamId/bootstrap",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);

      const [wsRes, rosterRes, tasksRes, notifRes, otherDeptsRes] = await Promise.all([
        fastify.db.query<{
          id: string;
          name: string;
          slug: string;
          icon: string;
          accentColor: string;
          enabledModules: EnabledModules;
          eventTitle: string;
          eventSlug: string;
        }>(
          `SELECT pw.id, pw.name, pw.slug, pw.icon, pw.accent_color AS "accentColor",
                  pw.enabled_modules AS "enabledModules",
                  e.title AS "eventTitle", e.slug AS "eventSlug"
           FROM public.project_workstreams pw
           JOIN public.events e ON e.id = pw.event_id
           WHERE pw.id = $1 LIMIT 1`,
          [workstreamId],
        ),
        fastify.db.query(
          `SELECT eti.id, eti.email, eti.user_id AS "userId", eti.role,
                  eti.shift_label AS "shiftLabel",
                  COALESCE(u.full_name, split_part(eti.email, '@', 1)) AS "fullName"
           FROM public.event_team_invites eti
           LEFT JOIN public.users u ON u.id = eti.user_id
           WHERE eti.workstream_id = $1 AND eti.is_active = true
           ORDER BY CASE eti.role WHEN 'leader' THEN 1 WHEN 'co_leader' THEN 2 ELSE 3 END, eti.created_at ASC`,
          [workstreamId],
        ),
        fastify.db.query(
          ctx.role === "crew"
            ? `SELECT id, title, status, severity, assignee_id AS "assigneeId", due_at AS "dueAt"
               FROM public.project_tasks
               WHERE workstream_id = $1 AND (assignee_id = $2 OR assignee_id IS NULL)
               ORDER BY created_at DESC`
            : `SELECT id, title, status, severity, assignee_id AS "assigneeId", due_at AS "dueAt"
               FROM public.project_tasks
               WHERE workstream_id = $1
               ORDER BY created_at DESC`,
          ctx.role === "crew" ? [workstreamId, ctx.dbUserId] : [workstreamId],
        ),
        fastify.db.query(
          `SELECT n.id, n.from_workstream_id AS "fromWorkstreamId",
                  fw.name AS "fromDeptName", n.to_workstream_id AS "toWorkstreamId",
                  tw.name AS "toDeptName", n.priority, n.title, n.body, n.status,
                  n.created_at AS "createdAt"
           FROM public.cross_dept_notifications n
           LEFT JOIN public.project_workstreams fw ON fw.id = n.from_workstream_id
           JOIN public.project_workstreams tw ON tw.id = n.to_workstream_id
           WHERE n.to_workstream_id = $1 OR n.from_workstream_id = $1
           ORDER BY n.created_at DESC LIMIT 50`,
          [workstreamId],
        ),
        fastify.db.query(
          `SELECT id, name, slug, icon FROM public.project_workstreams
           WHERE event_id = $1 AND id <> $2 ORDER BY name ASC`,
          [ctx.eventId, workstreamId],
        ),
      ]);

      return {
        status: "SUCCESS",
        data: {
          currentUserId: ctx.dbUserId,
          role: ctx.role,
          department: wsRes.rows[0],
          roster: rosterRes.rows,
          tasks: tasksRes.rows,
          notifications: notifRes.rows,
          otherDepartments: otherDeptsRes.rows,
        },
      };
    },
  );

  // 3. Leader-only: Update Feature Toggles
  fastify.patch(
    "/api/v1/dept/:workstreamId/toggles",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      await requireWorkstreamAccess(fastify, request, workstreamId, ["leader"]);
      const body = updateDepartmentTogglesSchema.parse(request.body);
      const res = await fastify.db.query(
        `UPDATE public.project_workstreams SET enabled_modules = $1::jsonb
         WHERE id = $2 RETURNING id, enabled_modules AS "enabledModules"`,
        [JSON.stringify(body.enabledModules), workstreamId],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  // 4. Leader & Co-Leader: Add Crew (Leader can also add Co-Leader)
  fastify.post(
    "/api/v1/dept/:workstreamId/invites",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId, [
        "leader",
        "co_leader",
      ]);
      const body = z
        .strictObject({
          email: z.string().trim().toLowerCase().email().max(255),
          role: z.enum(["co_leader", "crew"]).default("crew"),
          shiftLabel: z.string().trim().max(80).optional(),
        })
        .parse(request.body);

      if (ctx.role === "co_leader" && body.role !== "crew") {
        throw Object.assign(new Error("Co-Leaders can only invite crew members"), {
          statusCode: 403,
        });
      }

      const res = await fastify.db.query(
        `INSERT INTO public.event_team_invites
           (event_id, workstream_id, email, portal_type, role, shift_label, invited_by, is_active)
         VALUES ($1, $2, $3, 'department', $4, $5, $6, true)
         ON CONFLICT (event_id, lower(email), portal_type, COALESCE(workstream_id, '00000000-0000-0000-0000-000000000000'::uuid))
         DO UPDATE SET role = EXCLUDED.role, shift_label = EXCLUDED.shift_label, is_active = true, updated_at = now()
         RETURNING id, email, role, shift_label AS "shiftLabel"`,
        [ctx.eventId, workstreamId, body.email, body.role, body.shiftLabel ?? "", ctx.dbUserId],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  // 5. Leader-only: Promote/Demote Co-Leader <-> Crew
  fastify.patch(
    "/api/v1/dept/:workstreamId/invites/:inviteId/role",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId, inviteId } = z
        .strictObject({ workstreamId: z.string().uuid(), inviteId: z.string().uuid() })
        .parse(request.params);
      await requireWorkstreamAccess(fastify, request, workstreamId, ["leader"]);
      const body = z.strictObject({ role: z.enum(["co_leader", "crew"]) }).parse(request.body);
      const res = await fastify.db.query(
        `UPDATE public.event_team_invites
         SET role = $1, updated_at = now()
         WHERE id = $2 AND workstream_id = $3 AND role <> 'leader'
         RETURNING id, email, role`,
        [body.role, inviteId, workstreamId],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  // 6. Task Management (Leader & Co-Leader assign/create; Leader deletes; Crew updates own)
  fastify.post(
    "/api/v1/dept/:workstreamId/tasks",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId, [
        "leader",
        "co_leader",
      ]);
      const body = z
        .strictObject({
          title: z.string().trim().min(2).max(255),
          severity: z.enum(["low", "medium", "high", "critical"]).default("medium"),
          assigneeId: z.string().uuid().nullable().optional(),
        })
        .parse(request.body);
      const res = await fastify.db.query(
        `INSERT INTO public.project_tasks (event_id, workstream_id, title, severity, assignee_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, title, status, severity, assignee_id AS "assigneeId"`,
        [ctx.eventId, workstreamId, body.title, body.severity, body.assigneeId ?? null],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  fastify.patch(
    "/api/v1/dept/:workstreamId/tasks/:taskId/status",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId, taskId } = z
        .strictObject({ workstreamId: z.string().uuid(), taskId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);
      const body = z.strictObject({ status: taskStatusSchema }).parse(request.body);
      const res = await fastify.db.query(
        ctx.role === "crew"
          ? `UPDATE public.project_tasks SET status = $1, updated_at = now()
             WHERE id = $2 AND workstream_id = $3 AND (assignee_id = $4 OR assignee_id IS NULL)
             RETURNING id, status`
          : `UPDATE public.project_tasks SET status = $1, updated_at = now()
             WHERE id = $2 AND workstream_id = $3
             RETURNING id, status`,
        ctx.role === "crew"
          ? [body.status, taskId, workstreamId, ctx.dbUserId]
          : [body.status, taskId, workstreamId],
      );
      if (!res.rows[0]) {
        throw Object.assign(new Error("Task not found or not assigned to you"), {
          statusCode: 404,
        });
      }
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  fastify.delete(
    "/api/v1/dept/:workstreamId/tasks/:taskId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId, taskId } = z
        .strictObject({ workstreamId: z.string().uuid(), taskId: z.string().uuid() })
        .parse(request.params);
      await requireWorkstreamAccess(fastify, request, workstreamId, ["leader"]);
      await fastify.db.query(
        `DELETE FROM public.project_tasks WHERE id = $1 AND workstream_id = $2`,
        [taskId, workstreamId],
      );
      return { status: "SUCCESS", data: { id: taskId, deleted: true } };
    },
  );

  // 7. Intra-Department Chat (#general & DMs)
  fastify.get(
    "/api/v1/dept/:workstreamId/messages",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);
      const res = await fastify.db.query(
        `SELECT m.id, m.event_id AS "eventId", m.workstream_id AS "workstreamId",
                m.sender_id AS "senderId", COALESCE(u.full_name, 'Crew') AS "senderName",
                m.recipient_id AS "recipientId", m.body, m.attachment_url AS "attachmentUrl",
                m.created_at AS "createdAt"
         FROM public.department_messages m
         JOIN public.users u ON u.id = m.sender_id
         WHERE m.workstream_id = $1
           AND (m.recipient_id IS NULL OR m.sender_id = $2 OR m.recipient_id = $2)
         ORDER BY m.created_at ASC LIMIT 100`,
        [workstreamId, ctx.dbUserId],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/dept/:workstreamId/messages",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);
      const body = createDepartmentMessageSchema.parse(request.body);
      const res = await fastify.db.query(
        `INSERT INTO public.department_messages (event_id, workstream_id, sender_id, recipient_id, body, attachment_url)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, event_id AS "eventId", workstream_id AS "workstreamId",
                   sender_id AS "senderId", recipient_id AS "recipientId", body,
                   attachment_url AS "attachmentUrl", created_at AS "createdAt"`,
        [
          ctx.eventId,
          workstreamId,
          ctx.dbUserId,
          body.recipientId ?? null,
          body.body,
          body.attachmentUrl ?? null,
        ],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  // 8. Cross-Department Notifications (Send Ping + Acknowledge/Resolve)
  fastify.post(
    "/api/v1/dept/:workstreamId/notifications",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);
      const body = createCrossDeptNotificationSchema.parse(request.body);
      const res = await fastify.db.query(
        `INSERT INTO public.cross_dept_notifications
           (event_id, from_workstream_id, to_workstream_id, sender_id, priority, title, body)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, priority, title, body, status, created_at AS "createdAt"`,
        [
          ctx.eventId,
          workstreamId,
          body.toWorkstreamId,
          ctx.dbUserId,
          body.priority,
          body.title,
          body.body,
        ],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  fastify.patch(
    "/api/v1/dept/:workstreamId/notifications/:notifId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId, notifId } = z
        .strictObject({ workstreamId: z.string().uuid(), notifId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId, [
        "leader",
        "co_leader",
      ]);
      const body = updateCrossDeptNotificationStatusSchema.parse(request.body);
      const res = await fastify.db.query(
        `UPDATE public.cross_dept_notifications
         SET status = $1,
             acknowledged_by = CASE WHEN $1 = 'acknowledged' THEN $2 ELSE acknowledged_by END,
             resolved_by = CASE WHEN $1 = 'resolved' THEN $2 ELSE resolved_by END,
             updated_at = now()
         WHERE id = $3 AND to_workstream_id = $4
         RETURNING id, status, updated_at AS "updatedAt"`,
        [body.status, ctx.dbUserId, notifId, workstreamId],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  // 9. Web Push Subscription
  fastify.post(
    "/api/v1/dept/:workstreamId/push-subscribe",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);
      const body = pushSubscriptionSchema.parse(request.body);
      await fastify.db.query(
        `INSERT INTO public.push_subscriptions (user_id, endpoint, p256dh, auth)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (endpoint) DO UPDATE SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth`,
        [ctx.dbUserId, body.endpoint, body.keys.p256dh, body.keys.auth],
      );
      return reply.code(201).send({ status: "SUCCESS", data: { subscribed: true } });
    },
  );

  // 10. Security Dept: Instant Attendee Suspend / Ban & Eject
  fastify.post(
    "/api/v1/dept/:workstreamId/security/ban-ticket",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { workstreamId } = z
        .strictObject({ workstreamId: z.string().uuid() })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);
      const body = createAttendeeBanSchema.parse(request.body);
      const ban = await withDbTransaction(fastify.db, async (client) => {
        const banRes = await client.query(
          `INSERT INTO public.attendee_bans (event_id, ticket_id, banned_by, reason, evidence_photo_url)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (event_id, ticket_id) DO UPDATE
             SET reason = EXCLUDED.reason, banned_by = EXCLUDED.banned_by, is_active = true
           RETURNING id, ticket_id AS "ticketId", reason, is_active AS "isActive", created_at AS "createdAt"`,
          [ctx.eventId, body.ticketId, ctx.dbUserId, body.reason, body.evidencePhotoUrl ?? null],
        );
        await client.query(
          `UPDATE public.tickets SET scan_status = 'revoked' WHERE id = $1 AND event_id = $2`,
          [body.ticketId, ctx.eventId],
        );
        return banRes.rows[0];
      });
      return reply.code(201).send({ status: "SUCCESS", data: ban });
    },
  );

  // 11. Department-Specific Module Records (All 15 Modules)
  fastify.get(
    "/api/v1/dept/:workstreamId/modules/:moduleKey",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { workstreamId, moduleKey } = z
        .strictObject({
          workstreamId: z.string().uuid(),
          moduleKey: OptionalModuleKeySchema,
        })
        .parse(request.params);
      await requireWorkstreamAccess(fastify, request, workstreamId);
      const res = await fastify.db.query(
        `SELECT id, module_key AS "moduleKey", status, payload, created_at AS "createdAt"
         FROM public.department_module_records
         WHERE workstream_id = $1 AND module_key = $2
         ORDER BY created_at DESC LIMIT 100`,
        [workstreamId, moduleKey],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/dept/:workstreamId/modules/:moduleKey",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { workstreamId, moduleKey } = z
        .strictObject({
          workstreamId: z.string().uuid(),
          moduleKey: OptionalModuleKeySchema,
        })
        .parse(request.params);
      const ctx = await requireWorkstreamAccess(fastify, request, workstreamId);
      const body = createModuleRecordSchema.omit({ moduleKey: true }).parse(request.body);
      const res = await fastify.db.query(
        `INSERT INTO public.department_module_records (event_id, workstream_id, module_key, status, payload, created_by)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6)
         RETURNING id, module_key AS "moduleKey", status, payload, created_at AS "createdAt"`,
        [ctx.eventId, workstreamId, moduleKey, body.status, JSON.stringify(body.payload), ctx.dbUserId],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );
};
