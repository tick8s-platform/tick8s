import {
  CanonicalDepartmentSlugSchema,
  createArtistEngagementSchema,
  createCreativeDeliverableSchema,
  createCrisisHoldSchema,
  createHospitalityArrivalSchema,
  createLegalHoldSchema,
  createLogisticsLedgerSchema,
  createLogisticsTripSchema,
  createMediaAssetSchema,
  createMedicalIncidentSchema,
  createNocApplicationSchema,
  createPressAccreditationSchema,
  createSecurityBanSchema,
  createSecuritySensitiveCaseSchema,
  createSponsorDeliverableSchema,
  createStageCueSchema,
  recordPromoterCashFloatSchema,
  recordSanitationRoundSchema,
  restockMedicalStockSchema,
  updateArtistEngagementSchema,
  updateArtistMilestoneSchema,
  updateCreativeDeliverableSchema,
  updateGateLaneSchema,
  updateHospitalityArrivalSchema,
  updateLogisticsTripSchema,
  updateMediaAssetSchema,
  updateMedicalIncidentSchema,
  updateNocApplicationSchema,
  updatePressAccreditationSchema,
  updateSanitationHandoverSchema,
  updateSecurityZoneSchema,
  updateSponsorDeliverableSchema,
  updateStageCueSchema,
  updateTechAssetSchema,
  upsertTechAssetSchema,
  type CanonicalDepartmentSlug,
  type DepartmentRole,
} from "@tick8s/types";
import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import type { DbQueryable } from "../services/ticket-minting.js";
import {
  isValidIndianGstin,
  resolveDepartmentContext,
  resolveEventByKey,
  withIdempotentMutation,
} from "../services/department-access.js";

const eventKeyDeptParamSchema = z.strictObject({
  eventKey: z.string().trim().min(1).max(120),
  deptSlug: CanonicalDepartmentSlugSchema,
});

const eventDeptParamSchema = z.strictObject({
  eventId: z.string().uuid(),
  deptSlug: CanonicalDepartmentSlugSchema,
});

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function assertRole(
  actual: DepartmentRole,
  allowed: readonly DepartmentRole[],
  message: string,
): void {
  if (!allowed.includes(actual)) {
    throw Object.assign(new Error(message), { statusCode: 403 });
  }
}

async function loadDomainSlice(
  db: DbQueryable,
  eventId: string,
  deptSlug: CanonicalDepartmentSlug,
  role: DepartmentRole,
): Promise<Record<string, unknown>> {
  const isPrivileged = role === "leader" || role === "co_leader";
  const isLeader = role === "leader";

  switch (deptSlug) {
    case "medical": {
      const [incidents, stock] = await Promise.all([
        db.query(
          `SELECT id, station_label AS "stationLabel", severity, quick_tag AS "quickTag",
                  status, claimed_by AS "claimedBy", notes, wristband_ref AS "wristbandRef",
                  created_at AS "createdAt"
           FROM public.medical_incidents
           WHERE event_id = $1
           ORDER BY created_at DESC LIMIT 60`,
          [eventId],
        ),
        db.query(
          `SELECT id, station_label AS "stationLabel", item_name AS "itemName",
                  quantity, min_threshold AS "minThreshold", updated_at AS "updatedAt"
           FROM public.medical_stock_items
           WHERE event_id = $1
           ORDER BY station_label ASC, item_name ASC`,
          [eventId],
        ),
      ]);
      return { medicalIncidents: incidents.rows, medicalStock: stock.rows };
    }
    case "tech": {
      const assets = await db.query(
        `SELECT ta.id, ta.asset_code AS "assetCode", ta.name, ta.category,
                ta.zone_label AS "zoneLabel", ta.status, u.full_name AS "custodianName",
                ta.updated_at AS "updatedAt"
         FROM public.tech_assets ta
         LEFT JOIN public.users u ON u.id = ta.custodian_id
         WHERE ta.event_id = $1
         ORDER BY ta.asset_code ASC`,
        [eventId],
      );
      return { techAssets: assets.rows };
    }
    case "logistics": {
      const [ledger, trips] = await Promise.all([
        db.query(
          `SELECT id, sku_code AS "skuCode", item_name AS "itemName",
                  warehouse_label AS "warehouseLabel", delta_available AS "deltaAvailable",
                  delta_reserved AS "deltaReserved", delta_in_transit AS "deltaInTransit",
                  reason, created_at AS "createdAt"
           FROM public.logistics_inventory_ledger
           WHERE event_id = $1
           ORDER BY created_at DESC LIMIT 80`,
          [eventId],
        ),
        db.query(
          `SELECT id, trip_code AS "tripCode", driver_name AS "driverName",
                  driver_phone AS "driverPhone", origin_zone AS "originZone",
                  dest_zone AS "destZone", status, pod_photo_url AS "podPhotoUrl",
                  created_at AS "createdAt"
           FROM public.logistics_trips
           WHERE event_id = $1
           ORDER BY created_at DESC LIMIT 60`,
          [eventId],
        ),
      ]);
      return { logisticsLedger: ledger.rows, logisticsTrips: trips.rows };
    }
    case "hospitality": {
      const arrivals = await db.query(
        `SELECT id, guest_name AS "guestName", party_size AS "partySize",
                pickup_point AS "pickupPoint", masked_phone AS "maskedPhone",
                dietary_preset AS "dietaryPreset", status,
                room_label AS "roomLabel", room_state AS "roomState",
                created_at AS "createdAt"
         FROM public.hospitality_arrivals
         WHERE event_id = $1
         ORDER BY created_at DESC LIMIT 80`,
        [eventId],
      );
      return { hospitalityArrivals: arrivals.rows };
    }
    case "security": {
      const [zones, bans, sensitive] = await Promise.all([
        db.query(
          `SELECT id, zone_name AS "zoneName", deployed_count AS "deployedCount",
                  required_count AS "requiredCount", lead_name AS "leadName",
                  lead_phone AS "leadPhone", status
           FROM public.security_zones
           WHERE event_id = $1
           ORDER BY zone_name ASC`,
          [eventId],
        ),
        db.query(
          `SELECT ab.id, COALESCE(t.serial::text, ab.ticket_id::text) AS "ticketCode",
                  ab.reason, ab.created_at AS "createdAt"
           FROM public.attendee_bans ab
           LEFT JOIN public.tickets t ON t.id = ab.ticket_id
           WHERE ab.event_id = $1 AND ab.is_active = true
           ORDER BY ab.created_at DESC LIMIT 80`,
          [eventId],
        ),
        isPrivileged
          ? db.query(
              `SELECT id, case_type AS "caseType", summary, restricted_to_role AS "restrictedToRole",
                      created_at AS "createdAt"
               FROM public.security_sensitive_case_details
               WHERE event_id = $1
               ORDER BY created_at DESC LIMIT 40`,
              [eventId],
            )
          : Promise.resolve({ rows: [] }),
      ]);
      return {
        securityZones: zones.rows,
        securityBans: bans.rows,
        securitySensitiveCases: sensitive.rows,
      };
    }
    case "sanitation-post-event": {
      const [zones, handover] = await Promise.all([
        db.query(
          `SELECT id, zone_code AS "zoneCode", zone_name AS "zoneName",
                  bin_fill_level AS "binFillLevel", last_round_at AS "lastRoundAt",
                  last_round_photo_url AS "lastRoundPhotoUrl"
           FROM public.sanitation_zones
           WHERE event_id = $1
           ORDER BY zone_code ASC`,
          [eventId],
        ),
        db.query(
          `SELECT id, security_crowd_cleared AS "securityCrowdCleared",
                  stage_power_isolated AS "stagePowerIsolated",
                  landlord_signed_off AS "landlordSignedOff",
                  handover_notes AS "handoverNotes",
                  updated_at AS "updatedAt"
           FROM public.sanitation_venue_handovers
           WHERE event_id = $1 LIMIT 1`,
          [eventId],
        ),
      ]);
      return {
        sanitationZones: zones.rows,
        sanitationHandover: handover.rows[0] ?? null,
      };
    }
    case "stage": {
      const cues = await db.query(
        `SELECT id, segment_title AS "segmentTitle", cue_code AS "cueCode",
                scheduled_time_ist AS "scheduledTimeIst", status,
                is_hold_active AS "isHoldActive", notes, sort_order AS "sortOrder"
         FROM public.stage_cues
         WHERE event_id = $1
         ORDER BY sort_order ASC, scheduled_time_ist ASC`,
        [eventId],
      );
      return { stageCues: cues.rows };
    }
    case "artist-management": {
      const [artists, milestones] = await Promise.all([
        db.query(
          `SELECT id, artist_name AS "artistName", stage_label AS "stageLabel",
                  call_time_ist AS "callTimeIst", runner_name AS "runnerName",
                  runner_phone AS "runnerPhone", status, rider_status AS "riderStatus"
           FROM public.artist_engagements
           WHERE event_id = $1
           ORDER BY created_at ASC`,
          [eventId],
        ),
        isLeader
          ? db.query(
              `SELECT id, engagement_id AS "engagementId", milestone_label AS "milestoneLabel",
                      amount_paise AS "amountPaise", tds_section AS "tdsSection", status
               FROM public.artist_commercial_milestones
               WHERE event_id = $1
               ORDER BY created_at ASC`,
              [eventId],
            )
          : Promise.resolve({ rows: [] }),
      ]);
      return { artists: artists.rows, artistMilestones: milestones.rows };
    }
    case "design-creative": {
      const deliverables = await db.query(
        `SELECT id, title, format_preset AS "formatPreset", status,
                devanagari_verified AS "devanagariVerified",
                qr_quiet_zone_verified AS "qrQuietZoneVerified",
                preview_url AS "previewUrl", updated_at AS "updatedAt"
         FROM public.creative_deliverables
         WHERE event_id = $1
         ORDER BY updated_at DESC`,
        [eventId],
      );
      return { creativeDeliverables: deliverables.rows };
    }
    case "videography-photography": {
      const assets = await db.query(
        `SELECT id, title, proxy_url AS "proxyUrl",
                external_master_url AS "externalMasterUrl",
                clearance, exif_gps_stripped AS "exifGpsStripped",
                captured_at AS "capturedAt"
         FROM public.media_assets
         WHERE event_id = $1
         ORDER BY captured_at DESC LIMIT 80`,
        [eventId],
      );
      return { mediaAssets: assets.rows };
    }
    case "media-pr": {
      const [accreds, crisis] = await Promise.all([
        db.query(
          `SELECT id, journalist_name AS "journalistName", outlet_name AS "outletName",
                  locale, interview_slot AS "interviewSlot", checked_in AS "checkedIn"
           FROM public.media_pr_accreditations
           WHERE event_id = $1
           ORDER BY created_at DESC`,
          [eventId],
        ),
        isLeader
          ? db.query(
              `SELECT id, title, statement_draft AS "statementDraft",
                      is_crisis AS "isCrisis", created_at AS "createdAt"
               FROM public.media_pr_crisis_holds
               WHERE event_id = $1
               ORDER BY created_at DESC LIMIT 10`,
              [eventId],
            )
          : Promise.resolve({ rows: [] }),
      ]);
      return { pressAccreditations: accreds.rows, prCrisisHolds: crisis.rows };
    }
    case "sponsors": {
      const deliverables = await db.query(
        `SELECT id, sponsor_name AS "sponsorName", stall_zone AS "stallZone",
                deliverable_title AS "deliverableTitle", status,
                evidence_photo_url AS "evidencePhotoUrl", gstin, sac_code AS "sacCode",
                updated_at AS "updatedAt"
         FROM public.sponsor_deliverables
         WHERE event_id = $1
         ORDER BY updated_at DESC`,
        [eventId],
      );
      return { sponsorDeliverables: deliverables.rows };
    }
    case "legal-noc": {
      const [apps, holds] = await Promise.all([
        db.query(
          `SELECT id, authority_name AS "authorityName", permit_type AS "permitType",
                  status, conditions_note AS "conditionsNote",
                  offline_vault_pdf_url AS "offlineVaultPdfUrl",
                  updated_at AS "updatedAt"
           FROM public.legal_noc_applications
           WHERE event_id = $1
           ORDER BY updated_at DESC`,
          [eventId],
        ),
        isLeader
          ? db.query(
              `SELECT id, title, counsel_notes AS "counselNotes", created_at AS "createdAt"
               FROM public.legal_noc_legal_holds
               WHERE event_id = $1
               ORDER BY created_at DESC`,
              [eventId],
            )
          : Promise.resolve({ rows: [] }),
      ]);
      return { nocApplications: apps.rows, legalHolds: holds.rows };
    }
    case "ticketing": {
      const [tiers, orders, floats] = await Promise.all([
        db.query(
          `SELECT id, name, price_inr::float8 AS "priceInr", seats_sold AS sold, total_capacity AS capacity
           FROM public.ticket_tiers
           WHERE event_id = $1 AND is_active = true
           ORDER BY price_inr ASC`,
          [eventId],
        ),
        db.query(
          `SELECT o.id, o.attendee_name AS "attendeeName",
                  COALESCE(tt.name, 'Pass') AS "tierName",
                  o.net_amount::float8 AS "amountInr",
                  o.payment_mode AS mode,
                  o.status
           FROM public.orders o
           LEFT JOIN public.ticket_tiers tt ON tt.id = o.tier_id
           WHERE o.event_id = $1
           ORDER BY o.created_at DESC LIMIT 30`,
          [eventId],
        ),
        db.query(
          `SELECT pfc.id, pfc.promoter_user_id AS "promoterUserId",
                  u.full_name AS "promoterName",
                  pfc.cap_paise::int AS "capPaise",
                  pfc.collected_cash_paise::int AS "collectedCashPaise"
           FROM public.promoter_float_caps pfc
           LEFT JOIN public.users u ON u.id = pfc.promoter_user_id
           WHERE pfc.event_id = $1`,
          [eventId],
        ),
      ]);
      return {
        ticketingTiers: tiers.rows,
        ticketingOrders: orders.rows,
        promoterFloatCaps: floats.rows,
      };
    }
    case "gate-scanners": {
      const [lanes, scans, bans] = await Promise.all([
        db.query(
          `SELECT id, gate_name AS "gateName", lane_code AS "laneCode",
                  status, scans_total AS "scansTotal", mesh_peers AS "meshPeers",
                  updated_at AS "updatedAt"
           FROM public.gate_lanes
           WHERE event_id = $1
           ORDER BY lane_code ASC`,
          [eventId],
        ),
        db.query(
          `SELECT sl.id, COALESCE(t.serial::text, sl.ticket_id::text) AS "ticketCode",
                  COALESCE(gs.gate_name, 'Gate') AS "gateLabel",
                  sl.status, sl.scanned_at AS "scannedAt"
           FROM public.scan_logs sl
           LEFT JOIN public.tickets t ON t.id = sl.ticket_id
           LEFT JOIN public.gate_scanners gs ON gs.id = sl.scanner_id
           WHERE sl.event_id = $1
           ORDER BY sl.scanned_at DESC LIMIT 40`,
          [eventId],
        ),
        db.query(
          `SELECT COALESCE(t.serial::text, ab.ticket_id::text) AS "ticketCode"
           FROM public.attendee_bans ab
           LEFT JOIN public.tickets t ON t.id = ab.ticket_id
           WHERE ab.event_id = $1 AND ab.is_active = true`,
          [eventId],
        ),
      ]);
      return {
        gateLanes: lanes.rows,
        gateScans: scans.rows,
        gateRevokedCodes: bans.rows.map((r) => String((r as { ticketCode: string }).ticketCode)),
      };
    }
  }
}

export const departmentDomainRoutes: FastifyPluginAsync = async (fastify) => {
  // Complete live portal bootstrap (Core + Role-scoped 013-015 Domain data)
  fastify.get(
    "/api/v1/events/:eventKey/departments/:deptSlug/workspace",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventKeyDeptParamSchema },
    },
    async (request) => {
      const { eventKey, deptSlug } = request.params as z.infer<
        typeof eventKeyDeptParamSchema
      >;
      const event = await resolveEventByKey(fastify.db, eventKey);
      if (!event) {
        throw Object.assign(new Error("Event not found"), { statusCode: 404 });
      }
      const ctx = await resolveDepartmentContext(fastify, request, event.id, deptSlug, {
        requireAccess: true,
      });

      const allowLeadership = ctx.role === "leader" || ctx.role === "co_leader";

      const [
        wsRow,
        tasksRes,
        messagesRes,
        announcementsRes,
        issuesRes,
        handoversRes,
        shiftsRes,
        rosterRes,
        pingsRes,
        domainData,
      ] = await Promise.all([
        fastify.db.query<{
          id: string;
          enabledModules: Record<string, boolean>;
        }>(
          `SELECT id, COALESCE(enabled_modules, '{"chat":true,"tasks":true}'::jsonb) AS "enabledModules"
           FROM public.project_workstreams
           WHERE event_id = $1 AND slug = $2 LIMIT 1`,
          [event.id, deptSlug],
        ),
        fastify.db.query(
          `SELECT t.id, t.dept_slug AS "deptSlug", t.title, t.priority, t.status,
                  COALESCE(t.zone_label, '') AS "zoneLabel",
                  COALESCE(u.full_name, 'Assigned Crew') AS "ownerName",
                  COALESCE(u.phone_number, '') AS "ownerPhone",
                  COALESCE(t.due_at::text, '') AS "dueAt"
           FROM public.department_tasks t
           LEFT JOIN public.users u ON u.id = t.owner_id
           WHERE t.event_id = $1 AND t.dept_slug = $2
           ORDER BY CASE t.priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.created_at DESC
           LIMIT 60`,
          [event.id, deptSlug],
        ),
        ctx.workstreamId
          ? fastify.db.query(
              `SELECT m.id, $3::text AS "deptSlug", u.full_name AS "senderName",
                      'crew'::text AS "senderRole", m.body,
                      m.created_at AS "createdAt"
               FROM public.department_messages m
               JOIN public.users u ON u.id = m.sender_id
               WHERE m.event_id = $1 AND m.workstream_id = $2
                 AND (
                   m.channel_type IN ('dept_general', 'zone_shift')
                   OR ($4 = true AND m.channel_type = 'dept_leadership')
                   OR (m.channel_type = 'direct_message' AND (m.sender_id = $5 OR m.recipient_id = $5))
                 )
               ORDER BY m.created_at DESC LIMIT 80`,
              [event.id, ctx.workstreamId, deptSlug, allowLeadership, ctx.dbUserId],
            )
          : Promise.resolve({ rows: [] }),
        fastify.db.query(
          `SELECT a.id, a.dept_slug AS "deptSlug", a.title, a.body, a.severity,
                  a.requires_ack AS "requiresAck", (ack.user_id IS NOT NULL) AS acknowledged,
                  a.created_at AS "createdAt"
           FROM public.department_announcements a
           LEFT JOIN public.announcement_acknowledgements ack
             ON ack.announcement_id = a.id AND ack.user_id = $3
           WHERE a.event_id = $1 AND a.dept_slug = $2
           ORDER BY a.created_at DESC LIMIT 25`,
          [event.id, deptSlug, ctx.dbUserId],
        ),
        fastify.db.query(
          `SELECT id, title, description, severity, category, zone_label AS "zoneLabel",
                  status, created_at AS "createdAt"
           FROM public.department_issues
           WHERE event_id = $1 AND dept_slug = $2
           ORDER BY created_at DESC LIMIT 40`,
          [event.id, deptSlug],
        ),
        fastify.db.query(
          `SELECT h.id, h.dept_slug AS "deptSlug", h.outgoing_shift_label AS "outgoingShift",
                  h.incoming_shift_label AS "incomingShift",
                  COALESCE(u.full_name, 'Outgoing Lead') AS "outgoingLead",
                  h.summary, h.open_issues_count AS "openIssuesCount",
                  h.pending_tasks_count AS "pendingTasksCount",
                  (h.acknowledged_at IS NOT NULL) AS acknowledged,
                  h.created_at AS "createdAt"
           FROM public.department_handovers h
           LEFT JOIN public.users u ON u.id = h.outgoing_lead_id
           WHERE h.event_id = $1 AND h.dept_slug = $2
           ORDER BY h.created_at DESC LIMIT 20`,
          [event.id, deptSlug],
        ),
        fastify.db.query(
          `SELECT s.id AS "shiftId", s.dept_slug AS "deptSlug", s.shift_label AS "shiftLabel",
                  s.zone_label AS "zoneLabel", s.starts_at AS "startsAt", s.ends_at AS "endsAt",
                  COALESCE(cu.full_name, 'Crew') AS "crewName",
                  COALESCE(su.full_name, 'Department Lead') AS "supervisorName",
                  su.phone_number AS "supervisorPhone",
                  ar.checked_in_at AS "checkedInAt", ar.checked_out_at AS "checkedOutAt"
           FROM public.department_shifts s
           LEFT JOIN public.users cu ON cu.id = s.user_id
           LEFT JOIN public.users su ON su.id = s.supervisor_id
           LEFT JOIN public.attendance_records ar ON ar.shift_id = s.id AND ar.user_id = s.user_id
           WHERE s.event_id = $1 AND s.dept_slug = $2
             AND ($3::text != 'crew' OR s.user_id = $4)
           ORDER BY s.starts_at ASC`,
          [event.id, deptSlug, ctx.role, ctx.dbUserId],
        ),
        fastify.db.query(
          `SELECT dm.id, dm.dept_slug AS "deptSlug",
                  COALESCE(u.full_name, split_part(u.email, '@', 1), 'Team Member') AS "fullName",
                  dm.role, ''::text AS "shiftLabel", dm.zone_label AS "zoneLabel",
                  COALESCE(u.phone_number, '') AS phone,
                  COALESCE(u.email, '') AS email
           FROM public.department_memberships dm
           JOIN public.users u ON u.id = dm.user_id
           WHERE dm.event_id = $1 AND dm.dept_slug = $2
           ORDER BY CASE dm.role WHEN 'leader' THEN 1 WHEN 'co_leader' THEN 2 ELSE 3 END, u.full_name ASC`,
          [event.id, deptSlug],
        ),
        fastify.db.query(
          `SELECT id, from_dept_slug AS "fromDeptSlug", to_dept_slug AS "toDeptSlug",
                  category, priority, COALESCE(zone_label, '') AS "zoneLabel",
                  title, summary,
                  CASE WHEN status IN ('acknowledged','in_progress') THEN 'acknowledged'
                       WHEN status = 'resolved' THEN 'resolved' ELSE 'open' END AS status,
                  created_at AS "createdAt"
           FROM public.interdepartmental_pings
           WHERE event_id = $1 AND (to_dept_slug = $2 OR from_dept_slug = $2)
           ORDER BY created_at DESC LIMIT 50`,
          [event.id, deptSlug],
        ),
        loadDomainSlice(fastify.db, event.id, deptSlug, ctx.role),
      ]);

      return {
        status: "OK",
        data: {
          event,
          currentUserId: ctx.dbUserId,
          role: ctx.role,
          workstreamId: wsRow.rows[0]?.id ?? ctx.workstreamId,
          enabledModules: wsRow.rows[0]?.enabledModules ?? { chat: true, tasks: true },
          assignedDepartments: ctx.assignedDepartments,
          core: {
            tasks: tasksRes.rows,
            messages: [...messagesRes.rows].reverse(),
            announcements: announcementsRes.rows,
            issues: issuesRes.rows,
            handovers: handoversRes.rows,
            shifts: shiftsRes.rows,
            roster: rosterRes.rows,
            pings: pingsRes.rows,
          },
          domain: domainData,
        },
      };
    },
  );

  // Medical: Incidents & Stock
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/medical/incidents",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createMedicalIncidentSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createMedicalIncidentSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /medical/incidents",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.medical_incidents
              (event_id, station_label, severity, quick_tag, notes, wristband_ref, claimed_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, station_label AS "stationLabel", severity, quick_tag AS "quickTag", status, created_at AS "createdAt"`,
            [
              eventId,
              body.stationLabel,
              body.severity,
              body.quickTag,
              body.notes,
              body.wristbandRef ?? null,
              ctx.dbUserId,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/medical/incidents/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateMedicalIncidentSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateMedicalIncidentSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, { requireAccess: true });
      const res = await fastify.db.query(
        `UPDATE public.medical_incidents
         SET status = $1, notes = COALESCE($2, notes), updated_at = now()
         WHERE id = $3 AND event_id = $4
         RETURNING id, status, updated_at AS "updatedAt"`,
        [body.status, body.notes ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Incident not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/medical/stock/restock",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: restockMedicalStockSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof restockMedicalStockSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /medical/stock/restock",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.medical_stock_items (event_id, station_label, item_name, quantity)
             VALUES ($1, $2, $3, GREATEST(0, $4))
             ON CONFLICT (event_id, station_label, item_name) DO UPDATE
             SET quantity = GREATEST(0, public.medical_stock_items.quantity + $4),
                 updated_at = now()
             RETURNING id, station_label AS "stationLabel", item_name AS "itemName", quantity, min_threshold AS "minThreshold"`,
            [eventId, body.stationLabel, body.itemName, body.deltaQty],
          );
          return res.rows[0];
        },
      );
      return { status: "OK", data };
    },
  );

  // Tech Assets
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/tech/assets",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: upsertTechAssetSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof upsertTechAssetSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /tech/assets",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.tech_assets (event_id, asset_code, name, category, zone_label, status, custodian_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (event_id, asset_code) DO UPDATE
             SET status = EXCLUDED.status, zone_label = EXCLUDED.zone_label, updated_at = now()
             RETURNING id, asset_code AS "assetCode", name, category, zone_label AS "zoneLabel", status`,
            [eventId, body.assetCode, body.name, body.category, body.zoneLabel, body.status, ctx.dbUserId],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/tech/assets/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateTechAssetSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateTechAssetSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, { requireAccess: true });
      const res = await fastify.db.query(
        `UPDATE public.tech_assets
         SET status = $1, zone_label = COALESCE($2, zone_label), updated_at = now()
         WHERE id = $3 AND event_id = $4
         RETURNING id, asset_code AS "assetCode", status, zone_label AS "zoneLabel"`,
        [body.status, body.zoneLabel ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Asset not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Logistics Ledger & Trips
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/logistics/ledger",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createLogisticsLedgerSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createLogisticsLedgerSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /logistics/ledger",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.logistics_inventory_ledger
              (event_id, sku_code, item_name, warehouse_label, delta_available, delta_reserved, delta_in_transit, reason, actor_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id, sku_code AS "skuCode", item_name AS "itemName", delta_available AS "deltaAvailable"`,
            [
              eventId,
              body.skuCode,
              body.itemName,
              body.warehouseLabel,
              body.deltaAvailable,
              body.deltaReserved,
              body.deltaInTransit,
              body.reason,
              ctx.dbUserId,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/logistics/trips",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createLogisticsTripSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createLogisticsTripSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /logistics/trips",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.logistics_trips
              (event_id, trip_code, driver_name, driver_phone, origin_zone, dest_zone)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, trip_code AS "tripCode", status`,
            [eventId, body.tripCode, body.driverName, body.driverPhone, body.originZone, body.destZone],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/logistics/trips/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateLogisticsTripSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateLogisticsTripSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, { requireAccess: true });
      const res = await fastify.db.query(
        `UPDATE public.logistics_trips
         SET status = $1, pod_photo_url = COALESCE($2, pod_photo_url)
         WHERE id = $3 AND event_id = $4
         RETURNING id, status`,
        [body.status, body.podPhotoUrl ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Trip not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Hospitality Arrivals & Room Confirmation
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/hospitality/arrivals",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createHospitalityArrivalSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createHospitalityArrivalSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /hospitality/arrivals",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.hospitality_arrivals
              (event_id, guest_name, party_size, pickup_point, masked_phone, dietary_preset, room_label)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, guest_name AS "guestName", status`,
            [
              eventId,
              body.guestName,
              body.partySize,
              body.pickupPoint,
              body.maskedPhone,
              body.dietaryPreset,
              body.roomLabel ?? null,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/hospitality/arrivals/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateHospitalityArrivalSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateHospitalityArrivalSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (body.roomState === "confirmed") {
        assertRole(ctx.role, ["leader", "co_leader"], "Only leaders can finalize hotel rooms");
      }
      const res = await fastify.db.query(
        `UPDATE public.hospitality_arrivals
         SET status = COALESCE($1, status),
             room_label = COALESCE($2, room_label),
             room_state = COALESCE($3, room_state)
         WHERE id = $4 AND event_id = $5
         RETURNING id, status, room_label AS "roomLabel", room_state AS "roomState"`,
        [body.status ?? null, body.roomLabel ?? null, body.roomState ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Arrival not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Security Zones, Sensitive Cases & Pass Bans
  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/security/zones",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: updateSecurityZoneSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof updateSecurityZoneSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "PATCH /security/zones",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.security_zones (event_id, zone_name, deployed_count, required_count, status)
             VALUES ($1, $2, COALESCE($3, 0), COALESCE($4, 0), $5)
             ON CONFLICT (event_id, zone_name) DO UPDATE
             SET deployed_count = COALESCE($3, public.security_zones.deployed_count),
                 required_count = COALESCE($4, public.security_zones.required_count),
                 status = EXCLUDED.status
             RETURNING id, zone_name AS "zoneName", deployed_count AS "deployedCount", required_count AS "requiredCount", status`,
            [eventId, body.zoneName, body.deployedCount ?? null, body.requiredCount ?? null, body.status],
          );
          return res.rows[0];
        },
      );
      return { status: "OK", data };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/security/sensitive-cases",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createSecuritySensitiveCaseSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createSecuritySensitiveCaseSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      assertRole(ctx.role, ["leader", "co_leader"], "Sensitive safeguarding logs require leadership clearance");
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /security/sensitive-cases",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.security_sensitive_case_details (event_id, case_type, summary, created_by)
             VALUES ($1, $2, $3, $4)
             RETURNING id, case_type AS "caseType", created_at AS "createdAt"`,
            [eventId, body.caseType, body.summary, ctx.dbUserId],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/security/bans",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createSecurityBanSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createSecurityBanSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      assertRole(ctx.role, ["leader", "co_leader"], "Only security leadership can revoke event passes");
      if (!body.ticketId && !body.ticketCode) {
        throw Object.assign(new Error("Provide ticketId or ticketCode"), { statusCode: 400 });
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /security/bans",
        },
        async (client) => {
          let resolvedTicketId = body.ticketId ?? null;
          if (!resolvedTicketId && body.ticketCode) {
            const digits = body.ticketCode.replace(/^T8-/i, "").trim();
            const tRes = await client.query<{ id: string }>(
              UUID_REGEX.test(digits)
                ? `SELECT id FROM public.tickets WHERE event_id = $1 AND id = $2::uuid LIMIT 1`
                : `SELECT id FROM public.tickets WHERE event_id = $1 AND serial::text = $2 LIMIT 1`,
              [eventId, digits],
            );
            resolvedTicketId = tRes.rows[0]?.id ?? null;
          }
          if (!resolvedTicketId) {
            throw Object.assign(new Error("Ticket not found for this event"), { statusCode: 404 });
          }
          const banRes = await client.query(
            `INSERT INTO public.attendee_bans (event_id, ticket_id, banned_by, reason, evidence_photo_url, is_active)
             VALUES ($1, $2, $3, $4, $5, true)
             ON CONFLICT (event_id, ticket_id) DO UPDATE
             SET reason = EXCLUDED.reason, is_active = true, banned_by = EXCLUDED.banned_by
             RETURNING id, ticket_id AS "ticketId", reason, is_active AS "isActive"`,
            [eventId, resolvedTicketId, ctx.dbUserId, body.reason, body.evidencePhotoUrl ?? null],
          );
          await client.query(
            `UPDATE public.tickets SET scan_status = 'revoked' WHERE id = $1 AND event_id = $2`,
            [resolvedTicketId, eventId],
          );
          return banRes.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  // Sanitation Rounds & Venue Handover
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/sanitation/rounds",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: recordSanitationRoundSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof recordSanitationRoundSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /sanitation/rounds",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.sanitation_zones (event_id, zone_code, zone_name, bin_fill_level, last_round_at, last_round_photo_url)
             VALUES ($1, $2, $3, $4, now(), $5)
             ON CONFLICT (event_id, zone_code) DO UPDATE
             SET bin_fill_level = EXCLUDED.bin_fill_level,
                 last_round_at = now(),
                 last_round_photo_url = COALESCE(EXCLUDED.last_round_photo_url, public.sanitation_zones.last_round_photo_url)
             RETURNING id, zone_code AS "zoneCode", bin_fill_level AS "binFillLevel", last_round_at AS "lastRoundAt"`,
            [eventId, body.zoneCode, body.zoneName, body.binFillLevel, body.lastRoundPhotoUrl ?? null],
          );
          return res.rows[0];
        },
      );
      return { status: "OK", data };
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/sanitation/handover",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: updateSanitationHandoverSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof updateSanitationHandoverSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (body.landlordSignedOff) {
        assertRole(ctx.role, ["leader", "co_leader"], "Only leads can confirm landlord handover");
      }
      const res = await fastify.db.query(
        `INSERT INTO public.sanitation_venue_handovers
          (event_id, security_crowd_cleared, stage_power_isolated, landlord_signed_off, handover_notes)
         VALUES ($1, COALESCE($2, false), COALESCE($3, false), COALESCE($4, false), COALESCE($5, ''))
         ON CONFLICT (event_id) DO UPDATE
         SET security_crowd_cleared = COALESCE($2, public.sanitation_venue_handovers.security_crowd_cleared),
             stage_power_isolated = COALESCE($3, public.sanitation_venue_handovers.stage_power_isolated),
             landlord_signed_off = COALESCE($4, public.sanitation_venue_handovers.landlord_signed_off),
             handover_notes = COALESCE($5, public.sanitation_venue_handovers.handover_notes),
             updated_at = now()
         RETURNING id, security_crowd_cleared AS "securityCrowdCleared", stage_power_isolated AS "stagePowerIsolated", landlord_signed_off AS "landlordSignedOff"`,
        [
          eventId,
          body.securityCrowdCleared ?? null,
          body.stagePowerIsolated ?? null,
          body.landlordSignedOff ?? null,
          body.handoverNotes ?? null,
        ],
      );
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Stage Cues & Holds
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/stage/cues",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createStageCueSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createStageCueSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /stage/cues",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.stage_cues (event_id, segment_title, cue_code, scheduled_time_ist, notes, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, segment_title AS "segmentTitle", cue_code AS "cueCode", status`,
            [eventId, body.segmentTitle, body.cueCode, body.scheduledTimeIst, body.notes, body.sortOrder],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/stage/cues/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateStageCueSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateStageCueSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (body.isHoldActive !== undefined) {
        assertRole(ctx.role, ["leader", "co_leader"], "Only Stage Leadership can trigger or release show holds");
      }
      const res = await fastify.db.query(
        `UPDATE public.stage_cues
         SET status = COALESCE($1, status),
             is_hold_active = COALESCE($2, is_hold_active),
             notes = COALESCE($3, notes),
             updated_at = now()
         WHERE id = $4 AND event_id = $5
         RETURNING id, status, is_hold_active AS "isHoldActive"`,
        [body.status ?? null, body.isHoldActive ?? null, body.notes ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Stage cue not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Artist Management & Commercial Milestones (Leader only for milestones)
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/artists",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createArtistEngagementSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createArtistEngagementSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /artists",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.artist_engagements (event_id, artist_name, stage_label, call_time_ist, runner_name, runner_phone)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, artist_name AS "artistName", status`,
            [eventId, body.artistName, body.stageLabel, body.callTimeIst, body.runnerName, body.runnerPhone ?? null],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/artists/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateArtistEngagementSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateArtistEngagementSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, { requireAccess: true });
      const res = await fastify.db.query(
        `UPDATE public.artist_engagements
         SET status = COALESCE($1, status),
             rider_status = COALESCE($2, rider_status),
             runner_name = COALESCE($3, runner_name)
         WHERE id = $4 AND event_id = $5
         RETURNING id, status, rider_status AS "riderStatus"`,
        [body.status ?? null, body.riderStatus ?? null, body.runnerName ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Artist engagement not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/artists/milestones/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateArtistMilestoneSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateArtistMilestoneSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      assertRole(ctx.role, ["leader"], "Only the Department Leader can approve or settle artist fee milestones");
      const res = await fastify.db.query(
        `UPDATE public.artist_commercial_milestones
         SET status = $1
         WHERE id = $2 AND event_id = $3
         RETURNING id, status`,
        [body.status, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Milestone not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Design & Creative Deliverables
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/creative/deliverables",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createCreativeDeliverableSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createCreativeDeliverableSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /creative/deliverables",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.creative_deliverables (event_id, title, format_preset, status, external_source_url)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, title, format_preset AS "formatPreset", status`,
            [eventId, body.title, body.formatPreset, body.status, body.externalSourceUrl ?? null],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/creative/deliverables/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateCreativeDeliverableSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateCreativeDeliverableSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (body.status === "approved") {
        assertRole(ctx.role, ["leader", "co_leader"], "Only Design leads can mark print files approved");
      }
      const res = await fastify.db.query(
        `UPDATE public.creative_deliverables
         SET status = COALESCE($1, status),
             devanagari_verified = COALESCE($2, devanagari_verified),
             qr_quiet_zone_verified = COALESCE($3, qr_quiet_zone_verified),
             preview_url = COALESCE($4, preview_url),
             updated_at = now()
         WHERE id = $5 AND event_id = $6
         RETURNING id, status, devanagari_verified AS "devanagariVerified", qr_quiet_zone_verified AS "qrQuietZoneVerified"`,
        [
          body.status ?? null,
          body.devanagariVerified ?? null,
          body.qrQuietZoneVerified ?? null,
          body.previewUrl ?? null,
          id,
          eventId,
        ],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Deliverable not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Videography & Photography Media Assets
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/media/assets",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createMediaAssetSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createMediaAssetSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /media/assets",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.media_assets (event_id, title, proxy_url, external_master_url, clearance, exif_gps_stripped)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, title, clearance, exif_gps_stripped AS "exifGpsStripped"`,
            [
              eventId,
              body.title,
              body.proxyUrl,
              body.externalMasterUrl ?? null,
              body.clearance,
              body.exifGpsStripped,
            ],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/media/assets/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateMediaAssetSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateMediaAssetSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, { requireAccess: true });
      const res = await fastify.db.query(
        `UPDATE public.media_assets
         SET clearance = $1
         WHERE id = $2 AND event_id = $3
         RETURNING id, clearance`,
        [body.clearance, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Media asset not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Media & PR Accreditations + Leader-only Crisis Holds
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/pr/accreditations",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createPressAccreditationSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createPressAccreditationSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /pr/accreditations",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.media_pr_accreditations (event_id, journalist_name, outlet_name, locale, interview_slot)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, journalist_name AS "journalistName", outlet_name AS "outletName", checked_in AS "checkedIn"`,
            [eventId, body.journalistName, body.outletName, body.locale, body.interviewSlot ?? null],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/pr/accreditations/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updatePressAccreditationSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updatePressAccreditationSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, { requireAccess: true });
      const res = await fastify.db.query(
        `UPDATE public.media_pr_accreditations
         SET checked_in = $1
         WHERE id = $2 AND event_id = $3
         RETURNING id, checked_in AS "checkedIn"`,
        [body.checkedIn, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Press pass not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/pr/crisis-holds",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createCrisisHoldSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createCrisisHoldSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      assertRole(ctx.role, ["leader"], "Only the Media & PR Leader can toggle or draft crisis holds");
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /pr/crisis-holds",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.media_pr_crisis_holds (event_id, title, statement_draft, is_crisis, approved_by)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, title, is_crisis AS "isCrisis"`,
            [eventId, body.title, body.statementDraft, body.isCrisis, ctx.dbUserId],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  // Sponsors Deliverables & GSTIN Checksum Validation
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/sponsors/deliverables",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createSponsorDeliverableSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createSponsorDeliverableSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (body.gstin && !isValidIndianGstin(body.gstin)) {
        throw Object.assign(new Error("Invalid 15-character Indian GSTIN checksum"), {
          statusCode: 400,
        });
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /sponsors/deliverables",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.sponsor_deliverables (event_id, sponsor_name, stall_zone, deliverable_title, gstin, sac_code)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, sponsor_name AS "sponsorName", status, gstin`,
            [eventId, body.sponsorName, body.stallZone, body.deliverableTitle, body.gstin ?? null, body.sacCode],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/sponsors/deliverables/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateSponsorDeliverableSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateSponsorDeliverableSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (body.status === "verified") {
        assertRole(ctx.role, ["leader", "co_leader"], "Only Sponsor Leads can approve booth proof");
      }
      const res = await fastify.db.query(
        `UPDATE public.sponsor_deliverables
         SET status = $1, evidence_photo_url = COALESCE($2, evidence_photo_url), updated_at = now()
         WHERE id = $3 AND event_id = $4
         RETURNING id, status`,
        [body.status, body.evidencePhotoUrl ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Deliverable not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  // Legal & NOC Permits + Privileged Legal Holds
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/legal/noc",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createNocApplicationSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createNocApplicationSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /legal/noc",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.legal_noc_applications (event_id, authority_name, permit_type, status, conditions_note)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, authority_name AS "authorityName", permit_type AS "permitType", status`,
            [eventId, body.authorityName, body.permitType, body.status, body.conditionsNote],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/legal/noc/:id",
    {
      preHandler: [fastify.authenticate],
      schema: {
        params: eventDeptParamSchema.extend({ id: z.string().uuid() }),
        body: updateNocApplicationSchema,
      },
    },
    async (request) => {
      const { eventId, deptSlug, id } = request.params as z.infer<typeof eventDeptParamSchema> & { id: string };
      const body = request.body as z.infer<typeof updateNocApplicationSchema>;
      await resolveDepartmentContext(fastify, request, eventId, deptSlug, { requireAccess: true });
      const res = await fastify.db.query(
        `UPDATE public.legal_noc_applications
         SET status = $1, conditions_note = COALESCE($2, conditions_note), updated_at = now()
         WHERE id = $3 AND event_id = $4
         RETURNING id, status`,
        [body.status, body.conditionsNote ?? null, id, eventId],
      );
      if (!res.rows[0]) throw Object.assign(new Error("Permit not found"), { statusCode: 404 });
      return { status: "OK", data: res.rows[0] };
    },
  );

  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/legal/holds",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: createLegalHoldSchema },
    },
    async (request, reply) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof createLegalHoldSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      assertRole(ctx.role, ["leader"], "Privileged legal hold records are restricted to the Legal Leader");
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /legal/holds",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.legal_noc_legal_holds (event_id, title, counsel_notes)
             VALUES ($1, $2, $3)
             RETURNING id, title, created_at AS "createdAt"`,
            [eventId, body.title, body.counselNotes],
          );
          return res.rows[0];
        },
      );
      return reply.code(201).send({ status: "OK", data });
    },
  );

  // Ticketing Desk Cash Float Caps (Hard INR 10,000 cap = 1,000,000 paise)
  fastify.post(
    "/api/v1/events/:eventId/departments/:deptSlug/ticketing/cash-float",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: recordPromoterCashFloatSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof recordPromoterCashFloatSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      const targetUserId = body.promoterUserId ?? ctx.dbUserId;
      if (body.resetFloat) {
        assertRole(ctx.role, ["leader", "co_leader"], "Only Ticketing Leads can confirm cash handover reset");
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "POST /ticketing/cash-float",
        },
        async (client) => {
          const existing = await client.query<{ cap_paise: string | number; collected_cash_paise: string | number }>(
            `SELECT cap_paise, collected_cash_paise
             FROM public.promoter_float_caps
             WHERE event_id = $1 AND promoter_user_id = $2
             FOR UPDATE`,
            [eventId, targetUserId],
          );
          const capPaise = Math.min(1000000, Number(existing.rows[0]?.cap_paise ?? 1000000));
          const currentPaise = Number(existing.rows[0]?.collected_cash_paise ?? 0);
          const nextPaise = body.resetFloat ? 0 : Math.max(0, currentPaise + body.amountDeltaPaise);
          if (!body.resetFloat && nextPaise > capPaise) {
            throw Object.assign(
              new Error(`Cash holding exceeds ₹${(capPaise / 100).toLocaleString("en-IN")} float cap`),
              { statusCode: 409 },
            );
          }
          const res = await client.query(
            `INSERT INTO public.promoter_float_caps (event_id, promoter_user_id, cap_paise, collected_cash_paise)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (event_id, promoter_user_id) DO UPDATE
             SET collected_cash_paise = EXCLUDED.collected_cash_paise, updated_at = now()
             RETURNING id, cap_paise::int AS "capPaise", collected_cash_paise::int AS "collectedCashPaise"`,
            [eventId, targetUserId, capPaise, nextPaise],
          );
          return res.rows[0];
        },
      );
      return { status: "OK", data };
    },
  );

  // Gate Scanners Lane Controls & Mesh Heartbeat Sync
  fastify.patch(
    "/api/v1/events/:eventId/departments/:deptSlug/gates/lanes",
    {
      preHandler: [fastify.authenticate],
      schema: { params: eventDeptParamSchema, body: updateGateLaneSchema },
    },
    async (request) => {
      const { eventId, deptSlug } = request.params as z.infer<typeof eventDeptParamSchema>;
      const body = request.body as z.infer<typeof updateGateLaneSchema>;
      const ctx = await resolveDepartmentContext(fastify, request, eventId, deptSlug, {
        requireAccess: true,
      });
      if (body.status === "closed") {
        assertRole(ctx.role, ["leader", "co_leader"], "Only Gate Supervisors can shut down an active lane");
      }
      const { data } = await withIdempotentMutation(
        fastify.db,
        {
          eventId,
          deptSlug,
          clientMutationId: body.clientMutationId,
          actorId: ctx.dbUserId,
          endpoint: "PATCH /gates/lanes",
        },
        async (client) => {
          const res = await client.query(
            `INSERT INTO public.gate_lanes (event_id, gate_name, lane_code, status, scans_total, mesh_peers)
             VALUES ($1, $2, $3, $4, $5, COALESCE($6, 0))
             ON CONFLICT (event_id, lane_code) DO UPDATE
             SET gate_name = EXCLUDED.gate_name,
                 status = EXCLUDED.status,
                 scans_total = public.gate_lanes.scans_total + $5,
                 mesh_peers = COALESCE($6, public.gate_lanes.mesh_peers),
                 updated_at = now()
             RETURNING id, gate_name AS "gateName", lane_code AS "laneCode", status, scans_total AS "scansTotal", mesh_peers AS "meshPeers"`,
            [eventId, body.gateName, body.laneCode, body.status, body.scansDelta, body.meshPeers ?? null],
          );
          return res.rows[0];
        },
      );
      return { status: "OK", data };
    },
  );
};
