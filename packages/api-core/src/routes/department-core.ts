import {
  CanonicalDepartmentSlugSchema,
  PREBUILT_DEPARTMENTS,
  convertChatToTaskSchema,
  createAnnouncementSchema,
  createCoreChatMessageSchema,
  createDepartmentIssueSchema,
  createDepartmentTaskSchema,
  createInterdepartmentalPingSchema,
  createShiftHandoverSchema,
  updateDepartmentTaskSchema,
  updateInterdepartmentalPingSchema,
  type CanonicalDepartmentSlug,
  type DepartmentRole,
  type MyWorkSummary,
} from "@tick8s/types";
import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import { withDbTransaction } from "../services/ticket-minting.js";
import {
  resolveDepartmentContext,
  withIdempotentMutation,
} from "../services/department-access.js";

const eventIdParamSchema = z.strictObject({ eventId: z.string().uuid() });
const eventDeptParamSchema = z.strictObject({
  eventId: z.string().uuid(),
  deptSlug: CanonicalDepartmentSlugSchema,
});
const eventSlugParamSchema = z.strictObject({ eventSlug: z.string().min(1).max(120) });

export const departmentCoreRoutes: FastifyPluginAsync = async (fastify) => {
  // 1. Universal "My Work" aggregation
  fastify.get(
    "/api/v1/events/:eventSlug/my-work",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventSlugParamSchema },
    },
    async (request) => {
      const { eventSlug } = request.params as z.infer<typeof eventSlugParamSchema>;
      const eventRes = await fastify.db.query<{ id: string; slug: string; title: string }>(
        `SELECT id, slug, title FROM public.events WHERE slug = $1 LIMIT 1`,
        [eventSlug],
      );
      const event = eventRes.rows[0];
      if (!event) {
        throw Object.assign(new Error("Event not found"), { statusCode: 404 });
      }
      const ctx = await resolveDepartmentContext(fastify, request, event.id, undefined, {
        requireAccess: true,
      });

      const [memberships, tasks, announcements, shifts] = await Promise.all([
        fastify.db.query<{ dept_slug: string; role: DepartmentRole }>(
          `SELECT dept_slug, role FROM public.department_memberships WHERE event_id = $1 AND user_id = $2`,
          [event.id, ctx.dbUserId],
        ),
        fastify.db.query<{
          id: string;
          dept_slug: string;
          title: string;
          priority: string;
          status: string;
          zone_label: string | null;
          due_at: string | null;
        }>(
          `SELECT id, dept_slug, title, priority, status, zone_label, due_at
           FROM public.department_tasks
           WHERE event_id = $1 AND (owner_id = $2 OR $2 = ANY(collaborator_ids)) AND status != 'done'
           ORDER BY CASE priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, due_at ASC NULLS LAST
           LIMIT 30`,
          [event.id, ctx.dbUserId],
        ),
        fastify.db.query<{
          id: string;
          dept_slug: string;
          title: string;
          body: string;
          severity: string;
          created_at: string;
        }>(
          `SELECT a.id, a.dept_slug, a.title, a.body, a.severity, a.created_at
           FROM public.department_announcements a
           LEFT JOIN public.announcement_acknowledgements ack
             ON ack.announcement_id = a.id AND ack.user_id = $2
           WHERE a.event_id = $1 AND a.requires_ack = true AND ack.user_id IS NULL
           ORDER BY a.created_at DESC
           LIMIT 10`,
          [event.id, ctx.dbUserId],
        ),
        fastify.db.query<{
          id: string;
          dept_slug: string;
          zone_label: string;
          starts_at: string;
          ends_at: string;
          supervisor_name: string | null;
          supervisor_phone: string | null;
          checked_in_at: string | null;
        }>(
          `SELECT s.id, s.dept_slug, s.zone_label, s.starts_at, s.ends_at,
                  u.full_name AS supervisor_name, u.phone_number AS supervisor_phone,
                  ar.checked_in_at
           FROM public.department_shifts s
           LEFT JOIN public.users u ON u.id = s.supervisor_id
           LEFT JOIN public.attendance_records ar ON ar.shift_id = s.id AND ar.user_id = $2
           WHERE s.event_id = $1 AND s.user_id = $2
           ORDER BY s.starts_at ASC
           LIMIT 1`,
          [event.id, ctx.dbUserId],
        ),
      ]);

      const rawShift = shifts.rows[0] ?? null;
      const assigned =
        memberships.rows.length > 0
          ? memberships.rows.map((m) => m.dept_slug as CanonicalDepartmentSlug)
          : ctx.assignedDepartments;
      const summary: MyWorkSummary = {
        eventId: event.id,
        eventSlug: event.slug,
        eventTitle: event.title,
        role: memberships.rows[0]?.role ?? ctx.role,
        assignedDepartments: assigned,
        activeShift: rawShift
          ? {
              shiftId: rawShift.id,
              deptSlug: rawShift.dept_slug as CanonicalDepartmentSlug,
              deptName:
                PREBUILT_DEPARTMENTS.find((d) => d.slug === rawShift.dept_slug)?.name ??
                rawShift.dept_slug,
              zoneLabel: rawShift.zone_label,
              startsAt: rawShift.starts_at,
              endsAt: rawShift.ends_at,
              supervisorName: rawShift.supervisor_name ?? "Department Lead",
              supervisorPhone: rawShift.supervisor_phone,
              checkedInAt: rawShift.checked_in_at,
            }
          : null,
        unacknowledgedAnnouncements: announcements.rows.map((a) => ({
          id: a.id,
          deptSlug: a.dept_slug as CanonicalDepartmentSlug,
          title: a.title,
          body: a.body,
          severity: a.severity as "info" | "urgent" | "emergency",
          createdAt: a.created_at,
        })),
        activeTasks: tasks.rows.map((t) => ({
          id: t.id,
          deptSlug: t.dept_slug as CanonicalDepartmentSlug,
          title: t.title,
          priority: t.priority as "low" | "medium" | "high" | "critical",
          status: t.status as "todo" | "in_progress" | "blocked" | "done",
          zoneLabel: t.zone_label,
          dueAt: t.due_at,
        })),
      };

      return {
        status: "OK",
        data: summary,
      };
    },
  );

  // 2. Department Tasks (Single Owner)
  fastify.get(
    "/api/v1/events/:eventId/departments/:deptSlug/tasks",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const res = await fastify.db.query(
        `SELECT t.*, u.full_name AS owner_name
         FROM public.department_tasks t
         LEFT JOIN public.users u ON u.id = t.owner_id
         WHERE t.event_id = $1 AND t.dept_slug = $2
         ORDER BY CASE t.priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.created_at DESC`,
        [eventId, deptSlug],
      );
      return { status: "OK", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/tasks",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createDepartmentTaskSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createDepartmentTaskSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (!ctx.workstreamId) {
        throw Object.assign(new Error("Department workstream not initialized for this event"), { statusCode: 404 });
      }
      const { data: inserted } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /tasks",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.department_tasks
              (event_id, workstream_id, dept_slug, title, description, owner_id, collaborator_ids, priority, status, zone_label, due_at, source_message_id, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
             RETURNING *`,
            [
              eventId,
              ctx.workstreamId,
              deptSlug,
              body.title,
              body.description ?? "",
              body.ownerId ?? ctx.dbUserId,
              body.collaboratorIds,
              body.priority,
              body.status,
              body.zoneLabel ?? null,
              body.dueAt ?? null,
              body.sourceMessageId ?? null,
              ctx.dbUserId,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data: inserted });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/tasks/:taskId",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ taskId: z.string().uuid() }),
        body: updateDepartmentTaskSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, taskId } = request.params as z.infer<typeof eventDeptParamSchema> & {
        taskId: string;
      };
      const body = request.body as z.infer<typeof updateDepartmentTaskSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const res = await fastify.db.query(
        `UPDATE public.department_tasks
         SET status = COALESCE($1, status),
             priority = COALESCE($2, priority),
             owner_id = COALESCE($3, owner_id),
             blocked_reason = COALESCE($4, blocked_reason),
             updated_at = now()
         WHERE id = $5 AND event_id = $6 AND dept_slug = $7
         RETURNING *`,
        [
          body.status ?? null,
          body.priority ?? null,
          body.ownerId ?? null,
          body.blockedReason ?? null,
          taskId,
          eventId,
          deptSlug,
        ],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Task not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // 3. 4-Channel Chat + 1-Tap Chat-to-Task
  fastify.get(
    "/api/v1/events/:eventId/departments/:deptSlug/messages",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (!ctx.workstreamId) return { status: "OK", data: [] };

      const allowLeadership = ctx.role === "leader" || ctx.role === "co_leader";
      const res = await fastify.db.query(
        `SELECT m.*, u.full_name AS sender_name
         FROM public.department_messages m
         JOIN public.users u ON u.id = m.sender_id
         WHERE m.event_id = $1 AND m.workstream_id = $2
           AND (
             m.channel_type IN ('dept_general', 'zone_shift')
             OR ($3 = true AND m.channel_type = 'dept_leadership')
             OR (m.channel_type = 'direct_message' AND (m.sender_id = $4 OR m.recipient_id = $4))
           )
         ORDER BY m.created_at DESC
         LIMIT 80`,
        [eventId, ctx.workstreamId, allowLeadership, ctx.dbUserId],
      );
      return { status: "OK", data: res.rows.reverse() };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/messages",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createCoreChatMessageSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createCoreChatMessageSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (!ctx.workstreamId) {
        throw Object.assign(new Error("Department workstream not found"), { statusCode: 404 });
      }
      if (body.channelType === "dept_leadership" && ctx.role === "crew") {
        throw Object.assign(new Error("Leadership channel restricted"), { statusCode: 403 });
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /messages",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.department_messages
              (event_id, workstream_id, sender_id, recipient_id, channel_type, zone_id, reply_to_id, body, attachment_url)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
            [
              eventId,
              ctx.workstreamId,
              ctx.dbUserId,
              body.recipientId ?? null,
              body.channelType,
              body.zoneId ?? null,
              body.replyToId ?? null,
              body.body,
              body.attachmentUrl ?? null,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/messages/:msgId/convert-to-task",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ msgId: z.string().uuid() }),
        body: convertChatToTaskSchema,
      },
    },
    async (request, reply) => {
      const { eventId, deptSlug, msgId } = request.params as z.infer<typeof eventDeptParamSchema> & {
        msgId: string;
      };
      const body = request.body as z.infer<typeof convertChatToTaskSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (!ctx.workstreamId) {
        throw Object.assign(new Error("Department workstream not found"), { statusCode: 404 });
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: `POST /messages/${msgId}/convert-to-task`,
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.department_tasks
              (event_id, workstream_id, dept_slug, title, owner_id, priority, zone_label, due_at, source_message_id, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING *`,
            [
              eventId,
              ctx.workstreamId,
              deptSlug,
              body.title,
              body.ownerId ?? ctx.dbUserId,
              body.priority,
              body.zoneLabel ?? null,
              body.dueAt ?? null,
              msgId,
              ctx.dbUserId,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  // 4. Announcements & Acknowledgements
  fastify.get(
    "/api/v1/events/:eventId/departments/:deptSlug/announcements",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const res = await fastify.db.query(
        `SELECT a.*, (ack.user_id IS NOT NULL) AS is_acknowledged
         FROM public.department_announcements a
         LEFT JOIN public.announcement_acknowledgements ack
           ON ack.announcement_id = a.id AND ack.user_id = $3
         WHERE a.event_id = $1 AND a.dept_slug = $2
         ORDER BY a.created_at DESC
         LIMIT 25`,
        [eventId, deptSlug, ctx.dbUserId],
      );
      return { status: "OK", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/announcements",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createAnnouncementSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createAnnouncementSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (ctx.role === "crew") {
        throw Object.assign(new Error("Only leaders or scoped co-leaders can publish announcements"), {
          statusCode: 403,
        });
      }
      if (!ctx.workstreamId) {
        throw Object.assign(new Error("Department workstream not found"), { statusCode: 404 });
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /announcements",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.department_announcements
              (event_id, workstream_id, dept_slug, author_id, title, body, severity, target_zone, requires_ack, expires_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING *`,
            [
              eventId,
              ctx.workstreamId,
              deptSlug,
              ctx.dbUserId,
              body.title,
              body.body,
              body.severity,
              body.targetZone ?? null,
              body.requiresAck,
              body.expiresAt ?? null,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/announcements/:announcementId/acknowledge",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema.extend({ announcementId: z.string().uuid() }) },
    },
    async (request) => {
      const { eventId, deptSlug, announcementId } = request.params as z.infer<typeof eventDeptParamSchema> & {
        announcementId: string;
      };
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      await fastify.db.query(
        `INSERT INTO public.announcement_acknowledgements (announcement_id, user_id)
         VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [announcementId, ctx.dbUserId],
      );
      return { status: "OK", data: { acknowledged: true } };
    },
  );

  // 5. Issues & Shift Handovers
  fastify.get(
    "/api/v1/events/:eventId/departments/:deptSlug/issues",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const res = await fastify.db.query(
        `SELECT * FROM public.department_issues
         WHERE event_id = $1 AND dept_slug = $2
         ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'moderate' THEN 1 ELSE 2 END, created_at DESC`,
        [eventId, deptSlug],
      );
      return { status: "OK", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/issues",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createDepartmentIssueSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createDepartmentIssueSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (!ctx.workstreamId) {
        throw Object.assign(new Error("Department workstream not found"), { statusCode: 404 });
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /issues",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.department_issues
              (event_id, workstream_id, dept_slug, title, description, severity, category, zone_label, photo_url, reported_by, owner_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             RETURNING *`,
            [
              eventId,
              ctx.workstreamId,
              deptSlug,
              body.title,
              body.description,
              body.severity,
              body.category,
              body.zoneLabel ?? null,
              body.photoUrl ?? null,
              ctx.dbUserId,
              body.ownerId ?? null,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.get(
    "/api/v1/events/:eventId/departments/:deptSlug/handovers",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const res = await fastify.db.query(
        `SELECT * FROM public.department_handovers
         WHERE event_id = $1 AND dept_slug = $2
         ORDER BY created_at DESC LIMIT 20`,
        [eventId, deptSlug],
      );
      return { status: "OK", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/handovers",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createShiftHandoverSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createShiftHandoverSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (!ctx.workstreamId) {
        throw Object.assign(new Error("Department workstream not found"), { statusCode: 404 });
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /handovers",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.department_handovers
              (event_id, workstream_id, dept_slug, outgoing_lead_id, incoming_lead_id, outgoing_shift_label, incoming_shift_label, summary, open_issues_count, pending_tasks_count)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING *`,
            [
              eventId,
              ctx.workstreamId,
              deptSlug,
              ctx.dbUserId,
              body.incomingLeadId ?? null,
              body.outgoingShiftLabel,
              body.incomingShiftLabel,
              body.summary,
              body.openIssuesCount,
              body.pendingTasksCount,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  // 6. Interdepartmental Ping Engine (/api/v1/events/{eventId}/pings)
  fastify.get(
    "/api/v1/events/:eventId/pings",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventIdParamSchema },
    },
    async (request) => {
      const { eventId } = request.params as z.infer<typeof eventIdParamSchema>;
      await resolveDepartmentContext(fastify, request, eventId, undefined, {
        requireAccess: true,
      });
      const res = await fastify.db.query(
        `SELECT * FROM public.interdepartmental_pings
         WHERE event_id = $1
         ORDER BY CASE priority WHEN 'critical' THEN 0 WHEN 'urgent' THEN 1 ELSE 2 END, created_at DESC
         LIMIT 60`,
        [eventId],
      );
      return { status: "OK", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/pings",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventIdParamSchema, body: createInterdepartmentalPingSchema },
    },
    async (request, reply) => {
      const { eventId } = request.params as z.infer<typeof eventIdParamSchema>;
      const body = request.body as z.infer<typeof createInterdepartmentalPingSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, undefined, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug: body.fromDeptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /pings",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.interdepartmental_pings
              (event_id, from_dept_slug, to_dept_slug, sender_id, priority, category, zone_label, title, summary)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
            [
              eventId,
              body.fromDeptSlug,
              body.toDeptSlug,
              ctx.dbUserId,
              body.priority,
              body.category,
              body.zoneLabel ?? null,
              body.title,
              body.summary,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/pings/:pingId",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventIdParamSchema.extend({ pingId: z.string().uuid() }),
        body: updateInterdepartmentalPingSchema,
      },
    },
    async (request) => {
      const { eventId, pingId } = request.params as z.infer<typeof eventIdParamSchema> & {
        pingId: string;
      };
      const body = request.body as z.infer<typeof updateInterdepartmentalPingSchema>;
      await resolveDepartmentContext(fastify, request, eventId, undefined, {
        requireAccess: true,
      });
      const res = await fastify.db.query(
        `UPDATE public.interdepartmental_pings
         SET status = $1,
             assigned_owner_id = COALESCE($2, assigned_owner_id),
             resolution_note = COALESCE($3, resolution_note),
             updated_at = now()
         WHERE id = $4 AND event_id = $5
         RETURNING *`,
        [
          body.status,
          body.assignedOwnerId ?? null,
          body.resolutionNote ?? null,
          pingId,
          eventId,
        ],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Ping not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // 7. Shift Roster & Attendance Check-In / Check-Out
  fastify.get(
    "/api/v1/events/:eventId/departments/:deptSlug/shifts",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const res = await fastify.db.query<{
        id: string;
        deptSlug: string;
        shiftLabel: string;
        zoneLabel: string;
        startsAt: string;
        endsAt: string;
        userId: string;
        crewName: string | null;
        supervisorName: string | null;
        supervisorPhone: string | null;
        checkedInAt: string | null;
        checkedOutAt: string | null;
      }>(
        `SELECT s.id,
                s.dept_slug AS "deptSlug",
                s.shift_label AS "shiftLabel",
                s.zone_label AS "zoneLabel",
                s.starts_at AS "startsAt",
                s.ends_at AS "endsAt",
                s.user_id AS "userId",
                cu.full_name AS "crewName",
                su.full_name AS "supervisorName",
                su.phone_number AS "supervisorPhone",
                ar.checked_in_at AS "checkedInAt",
                ar.checked_out_at AS "checkedOutAt"
         FROM public.department_shifts s
         LEFT JOIN public.users cu ON cu.id = s.user_id
         LEFT JOIN public.users su ON su.id = s.supervisor_id
         LEFT JOIN public.attendance_records ar ON ar.shift_id = s.id AND ar.user_id = s.user_id
         WHERE s.event_id = $1 AND s.dept_slug = $2
           AND ($3::text != 'crew' OR s.user_id = $4)
         ORDER BY s.starts_at ASC`,
        [eventId, deptSlug, ctx.role, ctx.dbUserId],
      );
      return { status: "OK", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/shifts/:shiftId/attendance",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ shiftId: z.string().uuid() }),
        body: z.strictObject({
          action: z.enum(["check_in", "check_out"]),
          method: z.enum(["totp_qr", "manual"]).default("manual"),
          clientMutationId: z.string().trim().min(1).max(128).optional(),
        }),
      },
    },
    async (request, reply) => {
      const { eventId, deptSlug, shiftId } = request.params as z.infer<
        typeof eventDeptParamSchema
      > & { shiftId: string };
      const body = request.body as {
        action: "check_in" | "check_out";
        method: "totp_qr" | "manual";
      };
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });

      const shiftRes = await fastify.db.query<{ id: string; user_id: string }>(
        `SELECT id, user_id FROM public.department_shifts
         WHERE id = $1 AND event_id = $2 AND dept_slug = $3 LIMIT 1`,
        [shiftId, eventId, deptSlug],
      );
      const shift = shiftRes.rows[0];
      if (!shift) {
        return reply.code(404).send({
          status: "ERROR",
          error: { code: "NOT_FOUND", message: "Shift not found" },
        });
      }
      if (ctx.role === "crew" && shift.user_id !== ctx.dbUserId) {
        return reply.code(403).send({
          status: "ERROR",
          error: { code: "FORBIDDEN", message: "Crew can only check in or out of own shift" },
        });
      }

      const record = await withDbTransaction(fastify.db, async (client) => {
        if (body.action === "check_in") {
          const existing = await client.query<{ id: string }>(
            `SELECT id FROM public.attendance_records WHERE shift_id = $1 AND user_id = $2 LIMIT 1`,
            [shiftId, shift.user_id],
          );
          if (existing.rows[0]) {
            const upd = await client.query(
              `UPDATE public.attendance_records
               SET check_in_method = $1, checked_in_at = now(), checked_out_at = NULL
               WHERE id = $2
               RETURNING id, shift_id AS "shiftId", user_id AS "userId", check_in_method AS "checkInMethod", checked_in_at AS "checkedInAt", checked_out_at AS "checkedOutAt"`,
              [body.method, existing.rows[0].id],
            );
            return upd.rows[0];
          }
          const ins = await client.query(
            `INSERT INTO public.attendance_records (shift_id, user_id, check_in_method)
             VALUES ($1, $2, $3)
             RETURNING id, shift_id AS "shiftId", user_id AS "userId", check_in_method AS "checkInMethod", checked_in_at AS "checkedInAt", checked_out_at AS "checkedOutAt"`,
            [shiftId, shift.user_id, body.method],
          );
          return ins.rows[0];
        }

        const out = await client.query(
          `UPDATE public.attendance_records
           SET checked_out_at = now()
           WHERE shift_id = $1 AND user_id = $2
           RETURNING id, shift_id AS "shiftId", user_id AS "userId", check_in_method AS "checkInMethod", checked_in_at AS "checkedInAt", checked_out_at AS "checkedOutAt"`,
          [shiftId, shift.user_id],
        );
        return out.rows[0] ?? null;
      });

      if (!record) {
        return reply.code(400).send({
          status: "ERROR",
          error: { code: "BAD_REQUEST", message: "Shift must be checked in before check-out" },
        });
      }
      return { status: "OK", data: record };
    },
  );

  // 8. Department Roster
  fastify.get(
    "/api/v1/events/:eventId/departments/:deptSlug/roster",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const res = await fastify.db.query<{
        id: string;
        userId: string;
        deptSlug: string;
        role: DepartmentRole;
        fullName: string | null;
        phone: string | null;
        email: string | null;
      }>(
        `SELECT dm.id,
                dm.user_id AS "userId",
                dm.dept_slug AS "deptSlug",
                dm.role,
                u.full_name AS "fullName",
                u.phone_number AS phone,
                u.email
         FROM public.department_memberships dm
         JOIN public.users u ON u.id = dm.user_id
         WHERE dm.event_id = $1 AND dm.dept_slug = $2
         ORDER BY CASE dm.role WHEN 'leader' THEN 1 WHEN 'co_leader' THEN 2 ELSE 3 END, u.full_name ASC`,
        [eventId, deptSlug],
      );
      return { status: "OK", data: res.rows };
    },
  );
};
