import { z } from "zod";
import { DepartmentRoleSchema } from "./departments.js";
import { idSchema, timestampSchema } from "./models.js";

export const CANONICAL_DEPARTMENT_SLUGS = [
  "medical",
  "tech",
  "logistics",
  "hospitality",
  "security",
  "stage",
  "sponsors",
  "videography-photography",
  "media-pr",
  "legal-noc",
  "ticketing",
  "sanitation-post-event",
  "artist-management",
  "design-creative",
  "gate-scanners",
] as const;

export const CanonicalDepartmentSlugSchema = z.enum(CANONICAL_DEPARTMENT_SLUGS);
export type CanonicalDepartmentSlug = z.infer<typeof CanonicalDepartmentSlugSchema>;

export const CoLeaderScopeSchema = z.strictObject({
  workstreamIds: z.array(idSchema).default([]),
  zoneIds: z.array(z.string().trim().min(1).max(80)).default([]),
  shiftLabels: z.array(z.string().trim().min(1).max(80)).default([]),
  canAssignTasks: z.boolean().default(true),
  canPublishAnnouncements: z.boolean().default(false),
});
export type CoLeaderScope = z.infer<typeof CoLeaderScopeSchema>;

export const ChatChannelTypeSchema = z.enum([
  "dept_general",
  "dept_leadership",
  "zone_shift",
  "direct_message",
]);
export type ChatChannelType = z.infer<typeof ChatChannelTypeSchema>;

const clientMutationIdField = z.string().trim().min(1).max(128).optional();

export const createCoreChatMessageSchema = z.strictObject({
  channelType: ChatChannelTypeSchema.default("dept_general"),
  zoneId: z.string().trim().max(80).nullable().optional(),
  recipientId: idSchema.nullable().optional(),
  replyToId: idSchema.nullable().optional(),
  body: z.string().trim().min(1).max(4000),
  attachmentUrl: z.string().url().nullable().optional(),
  clientMutationId: clientMutationIdField,
});
export type CreateCoreChatMessageInput = z.infer<typeof createCoreChatMessageSchema>;

export const convertChatToTaskSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  ownerId: idSchema.optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  zoneLabel: z.string().trim().max(80).optional(),
  dueAt: timestampSchema.optional(),
  clientMutationId: clientMutationIdField,
});
export type ConvertChatToTaskInput = z.infer<typeof convertChatToTaskSchema>;

export const createDepartmentTaskSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000).optional(),
  ownerId: idSchema.optional(),
  collaboratorIds: z.array(idSchema).default([]),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  status: z.enum(["todo", "in_progress", "blocked", "done"]).default("todo"),
  zoneLabel: z.string().trim().max(80).optional(),
  dueAt: timestampSchema.optional(),
  sourceMessageId: idSchema.nullable().optional(),
  clientMutationId: clientMutationIdField,
});
export type CreateDepartmentTaskInput = z.infer<typeof createDepartmentTaskSchema>;

export const updateDepartmentTaskSchema = z.strictObject({
  status: z.enum(["todo", "in_progress", "blocked", "done"]).optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).optional(),
  ownerId: idSchema.optional(),
  blockedReason: z.string().trim().max(400).nullable().optional(),
  clientMutationId: clientMutationIdField,
});
export type UpdateDepartmentTaskInput = z.infer<typeof updateDepartmentTaskSchema>;

export const createAnnouncementSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(2).max(2000),
  severity: z.enum(["info", "urgent", "emergency"]).default("info"),
  targetZone: z.string().trim().max(80).nullable().optional(),
  requiresAck: z.boolean().default(true),
  expiresAt: timestampSchema.nullable().optional(),
  clientMutationId: clientMutationIdField,
});
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

export const PingPrioritySchema = z.enum(["normal", "urgent", "critical"]);
export type PingPriority = z.infer<typeof PingPrioritySchema>;

export const PingStatusSchema = z.enum([
  "open",
  "acknowledged",
  "in_progress",
  "resolved",
  "rejected",
]);
export type PingStatus = z.infer<typeof PingStatusSchema>;

export const createInterdepartmentalPingSchema = z.strictObject({
  fromDeptSlug: CanonicalDepartmentSlugSchema,
  toDeptSlug: CanonicalDepartmentSlugSchema,
  priority: PingPrioritySchema.default("normal"),
  category: z.string().trim().min(2).max(80),
  zoneLabel: z.string().trim().max(80).optional(),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().min(2).max(2000),
  clientMutationId: clientMutationIdField,
});
export type CreateInterdepartmentalPingInput = z.infer<typeof createInterdepartmentalPingSchema>;

export const updateInterdepartmentalPingSchema = z.strictObject({
  status: PingStatusSchema,
  assignedOwnerId: idSchema.nullable().optional(),
  resolutionNote: z.string().trim().max(1000).optional(),
  clientMutationId: clientMutationIdField,
});
export type UpdateInterdepartmentalPingInput = z.infer<typeof updateInterdepartmentalPingSchema>;

export const createDepartmentIssueSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(2).max(2000),
  severity: z.enum(["minor", "moderate", "critical"]).default("moderate"),
  category: z.string().trim().min(2).max(80),
  zoneLabel: z.string().trim().max(80).optional(),
  photoUrl: z.string().url().nullable().optional(),
  ownerId: idSchema.nullable().optional(),
  clientMutationId: clientMutationIdField,
});
export type CreateDepartmentIssueInput = z.infer<typeof createDepartmentIssueSchema>;

export const createShiftHandoverSchema = z.strictObject({
  outgoingShiftLabel: z.string().trim().min(1).max(80),
  incomingShiftLabel: z.string().trim().min(1).max(80),
  incomingLeadId: idSchema.nullable().optional(),
  summary: z.string().trim().min(5).max(3000),
  openIssuesCount: z.number().int().min(0).default(0),
  pendingTasksCount: z.number().int().min(0).default(0),
  clientMutationId: clientMutationIdField,
});
export type CreateShiftHandoverInput = z.infer<typeof createShiftHandoverSchema>;

export interface PortalTabDefinition {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

export const PORTAL_LOCKED_TABS: Record<
  CanonicalDepartmentSlug,
  readonly [PortalTabDefinition, PortalTabDefinition, PortalTabDefinition, PortalTabDefinition]
> = {
  medical: [
    { id: "triage", label: "Triage", icon: "heart-pulse" },
    { id: "dispatch", label: "Dispatch", icon: "siren" },
    { id: "stock", label: "Stock", icon: "package" },
    { id: "team", label: "Team", icon: "users" },
  ],
  tech: [
    { id: "health", label: "Health", icon: "activity" },
    { id: "issues", label: "Issues", icon: "wrench" },
    { id: "assets", label: "Assets", icon: "qr-code" },
    { id: "team", label: "Team", icon: "users" },
  ],
  logistics: [
    { id: "requests", label: "Requests", icon: "inbox" },
    { id: "stock", label: "Stock", icon: "boxes" },
    { id: "fleet", label: "Fleet", icon: "truck" },
    { id: "team", label: "Team", icon: "users" },
  ],
  hospitality: [
    { id: "arrivals", label: "Arrivals", icon: "plane-landing" },
    { id: "rooms", label: "Rooms", icon: "bed" },
    { id: "requests", label: "Requests", icon: "utensils" },
    { id: "team", label: "Team", icon: "users" },
  ],
  security: [
    { id: "zones", label: "Zones", icon: "shield-check" },
    { id: "incidents", label: "Incidents", icon: "shield-alert" },
    { id: "bans", label: "Bans", icon: "ban" },
    { id: "team", label: "Team", icon: "users" },
  ],
  stage: [
    { id: "show", label: "Show", icon: "play-circle" },
    { id: "cues", label: "Cues", icon: "list-checks" },
    { id: "changeover", label: "Changeover", icon: "arrow-left-right" },
    { id: "team", label: "Team", icon: "users" },
  ],
  sponsors: [
    { id: "booths", label: "Booths", icon: "store" },
    { id: "evidence", label: "Evidence", icon: "camera" },
    { id: "deals", label: "Deals", icon: "file-text" },
    { id: "team", label: "Team", icon: "users" },
  ],
  "videography-photography": [
    { id: "gallery", label: "Gallery", icon: "images" },
    { id: "uploads", label: "Uploads", icon: "upload" },
    { id: "shots", label: "Shots", icon: "clapperboard" },
    { id: "team", label: "Team", icon: "users" },
  ],
  "media-pr": [
    { id: "press-desk", label: "Press Desk", icon: "badge-check" },
    { id: "publish", label: "Publish", icon: "megaphone" },
    { id: "media-kit", label: "Media Kit", icon: "folder-open" },
    { id: "team", label: "Team", icon: "users" },
  ],
  "legal-noc": [
    { id: "noc-vault", label: "NOC Vault", icon: "shield" },
    { id: "compliance", label: "Compliance", icon: "file-check" },
    { id: "inspections", label: "Inspections", icon: "clipboard-check" },
    { id: "team", label: "Team", icon: "users" },
  ],
  ticketing: [
    { id: "pulse", label: "Pulse", icon: "trending-up" },
    { id: "box-office", label: "Box Office", icon: "qr-code" },
    { id: "orders", label: "Orders", icon: "receipt" },
    { id: "team", label: "Team", icon: "users" },
  ],
  "sanitation-post-event": [
    { id: "rounds", label: "Rounds", icon: "sparkles" },
    { id: "waste", label: "Waste", icon: "trash-2" },
    { id: "strike", label: "Strike", icon: "hammer" },
    { id: "team", label: "Team", icon: "users" },
  ],
  "artist-management": [
    { id: "lineup", label: "Lineup", icon: "mic-2" },
    { id: "riders", label: "Riders", icon: "clipboard-list" },
    { id: "travel", label: "Travel", icon: "car" },
    { id: "team", label: "Team", icon: "users" },
  ],
  "design-creative": [
    { id: "board", label: "Board", icon: "kanban" },
    { id: "studio", label: "Studio", icon: "crop" },
    { id: "vault", label: "Vault", icon: "layers" },
    { id: "team", label: "Team", icon: "users" },
  ],
  "gate-scanners": [
    { id: "gates", label: "Gates", icon: "door-open" },
    { id: "exceptions", label: "Exceptions", icon: "alert-triangle" },
    { id: "devices", label: "Devices", icon: "smartphone" },
    { id: "team", label: "Team", icon: "users" },
  ],
};

export interface MyWorkShiftCard {
  shiftId: string;
  deptSlug: CanonicalDepartmentSlug;
  deptName: string;
  zoneLabel: string;
  startsAt: string;
  endsAt: string;
  supervisorName: string;
  supervisorPhone: string | null;
  checkedInAt: string | null;
}

export interface MyWorkSummary {
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  role: z.infer<typeof DepartmentRoleSchema>;
  assignedDepartments: CanonicalDepartmentSlug[];
  activeShift: MyWorkShiftCard | null;
  unacknowledgedAnnouncements: Array<{
    id: string;
    deptSlug: CanonicalDepartmentSlug;
    title: string;
    body: string;
    severity: "info" | "urgent" | "emergency";
    createdAt: string;
  }>;
  activeTasks: Array<{
    id: string;
    deptSlug: CanonicalDepartmentSlug;
    title: string;
    priority: "low" | "medium" | "high" | "critical";
    status: "todo" | "in_progress" | "blocked" | "done";
    zoneLabel: string | null;
    dueAt: string | null;
  }>;
}

export interface PromoterDashboardTierDto {
  id: string;
  name: string;
  priceInr: number;
  pricePaise: number;
  remaining: number;
}

export interface PromoterSaleRecordDto {
  id: string;
  orderId: string;
  attendeeName: string;
  tierName: string;
  paymentMode: "cash" | "upi" | "online";
  amountInr: number;
  commissionInr: number;
  createdAt: string;
}

export interface PromoterDashboardAssignmentDto {
  promoterId: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  venueName: string;
  startsAt: string;
  referralCode: string;
  upiVpa: string;
  targetQuota: number;
  commissionRatePercent: number;
  maxDailyFloatInr: number;
  todayCashCollectedInr: number;
  totalCashCollectedInr: number;
  totalCommissionInr: number;
  ticketsSoldCount: number;
  tiers: PromoterDashboardTierDto[];
  recentSales: PromoterSaleRecordDto[];
}

export const createMedicalIncidentSchema = z.strictObject({
  stationLabel: z.string().trim().min(2).max(80),
  severity: z.enum(["minor", "moderate", "critical"]),
  quickTag: z.string().trim().min(2).max(60),
  notes: z.string().trim().max(500).default(""),
  wristbandRef: z.string().trim().max(80).nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const updateMedicalIncidentSchema = z.strictObject({
  status: z.enum(["reported", "en_route", "treating", "discharged", "hospital_transfer"]),
  notes: z.string().trim().max(500).optional(),
  clientMutationId: clientMutationIdField,
});

export const restockMedicalStockSchema = z.strictObject({
  stationLabel: z.string().trim().min(2).max(80),
  itemName: z.string().trim().min(2).max(120),
  deltaQty: z.number().int().min(-500).max(5000),
  clientMutationId: clientMutationIdField,
});

export const upsertTechAssetSchema = z.strictObject({
  assetCode: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  zoneLabel: z.string().trim().min(1).max(80).default("Control Room"),
  status: z.enum(["available", "issued", "faulty", "returned"]).default("available"),
  clientMutationId: clientMutationIdField,
});

export const updateTechAssetSchema = z.strictObject({
  status: z.enum(["available", "issued", "faulty", "returned"]),
  zoneLabel: z.string().trim().min(1).max(80).optional(),
  clientMutationId: clientMutationIdField,
});

export const createLogisticsLedgerSchema = z.strictObject({
  skuCode: z.string().trim().min(2).max(40),
  itemName: z.string().trim().min(2).max(120),
  warehouseLabel: z.string().trim().min(2).max(80),
  deltaAvailable: z.number().int().min(-10000).max(10000).default(0),
  deltaReserved: z.number().int().min(-10000).max(10000).default(0),
  deltaInTransit: z.number().int().min(-10000).max(10000).default(0),
  reason: z.string().trim().min(2).max(200),
  clientMutationId: clientMutationIdField,
});

export const createLogisticsTripSchema = z.strictObject({
  tripCode: z.string().trim().min(2).max(30),
  driverName: z.string().trim().min(2).max(100),
  driverPhone: z.string().trim().min(6).max(20),
  originZone: z.string().trim().min(2).max(80),
  destZone: z.string().trim().min(2).max(80),
  clientMutationId: clientMutationIdField,
});

export const updateLogisticsTripSchema = z.strictObject({
  status: z.enum(["dispatched", "in_transit", "delivered_pod"]),
  podPhotoUrl: z.string().url().nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const createHospitalityArrivalSchema = z.strictObject({
  guestName: z.string().trim().min(2).max(120),
  partySize: z.number().int().min(1).max(50).default(1),
  pickupPoint: z.string().trim().min(2).max(80),
  maskedPhone: z.string().trim().min(4).max(24),
  dietaryPreset: z.string().trim().min(1).max(60).default("Veg"),
  roomLabel: z.string().trim().max(40).nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const updateHospitalityArrivalSchema = z.strictObject({
  status: z.enum(["expected", "landed", "at_desk", "checked_in"]).optional(),
  roomLabel: z.string().trim().max(40).nullable().optional(),
  roomState: z.enum(["proposed", "confirmed"]).optional(),
  clientMutationId: clientMutationIdField,
});

export const updateSecurityZoneSchema = z.strictObject({
  zoneName: z.string().trim().min(2).max(80),
  deployedCount: z.number().int().min(0).max(500).optional(),
  requiredCount: z.number().int().min(0).max(500).optional(),
  status: z.enum(["clear", "watch", "surge"]),
  clientMutationId: clientMutationIdField,
});

export const createSecuritySensitiveCaseSchema = z.strictObject({
  caseType: z.enum(["lost_person", "minor_safeguarding", "witness_statement"]),
  summary: z.string().trim().min(4).max(2000),
  clientMutationId: clientMutationIdField,
});

export const createSecurityBanSchema = z.strictObject({
  ticketId: idSchema.optional(),
  ticketCode: z.string().trim().min(3).max(80).optional(),
  reason: z.string().trim().min(3).max(500),
  evidencePhotoUrl: z.string().url().nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const recordSanitationRoundSchema = z.strictObject({
  zoneCode: z.string().trim().min(2).max(30),
  zoneName: z.string().trim().min(2).max(100),
  binFillLevel: z.enum(["normal", "high", "overflow"]).default("normal"),
  lastRoundPhotoUrl: z.string().url().nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const updateSanitationHandoverSchema = z.strictObject({
  securityCrowdCleared: z.boolean().optional(),
  stagePowerIsolated: z.boolean().optional(),
  landlordSignedOff: z.boolean().optional(),
  handoverNotes: z.string().trim().max(2000).optional(),
  clientMutationId: clientMutationIdField,
});

export const createStageCueSchema = z.strictObject({
  segmentTitle: z.string().trim().min(2).max(160),
  cueCode: z.string().trim().min(2).max(30),
  scheduledTimeIst: z.string().trim().min(3).max(16),
  notes: z.string().trim().max(500).default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  clientMutationId: clientMutationIdField,
});

export const updateStageCueSchema = z.strictObject({
  status: z.enum(["standby", "called", "executed"]).optional(),
  isHoldActive: z.boolean().optional(),
  notes: z.string().trim().max(500).optional(),
  clientMutationId: clientMutationIdField,
});

export const createArtistEngagementSchema = z.strictObject({
  artistName: z.string().trim().min(2).max(120),
  stageLabel: z.string().trim().min(2).max(80),
  callTimeIst: z.string().trim().min(3).max(20),
  runnerName: z.string().trim().max(100).default(""),
  runnerPhone: z.string().trim().max(20).nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const updateArtistEngagementSchema = z.strictObject({
  status: z.enum(["en_route", "in_green_room", "soundcheck", "ready_for_stage", "on_stage"]).optional(),
  riderStatus: z.enum(["pending", "verified", "blocked"]).optional(),
  runnerName: z.string().trim().max(100).optional(),
  clientMutationId: clientMutationIdField,
});

export const updateArtistMilestoneSchema = z.strictObject({
  status: z.enum(["pending", "approved", "paid"]),
  clientMutationId: clientMutationIdField,
});

export const createCreativeDeliverableSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  formatPreset: z.string().trim().min(2).max(40),
  status: z.enum(["brief", "in_progress", "preflight", "approved"]).default("brief"),
  externalSourceUrl: z.string().url().nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const updateCreativeDeliverableSchema = z.strictObject({
  status: z.enum(["brief", "in_progress", "preflight", "approved"]).optional(),
  devanagariVerified: z.boolean().optional(),
  qrQuietZoneVerified: z.boolean().optional(),
  previewUrl: z.string().url().nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const createMediaAssetSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  proxyUrl: z.string().trim().min(5).max(2048),
  externalMasterUrl: z.string().url().nullable().optional(),
  clearance: z.enum(["shortlisted", "press_cleared", "sponsor_cleared", "needs_consent", "takedown"]).default("shortlisted"),
  exifGpsStripped: z.boolean().default(true),
  clientMutationId: clientMutationIdField,
});

export const updateMediaAssetSchema = z.strictObject({
  clearance: z.enum(["shortlisted", "press_cleared", "sponsor_cleared", "needs_consent", "takedown"]),
  clientMutationId: clientMutationIdField,
});

export const createPressAccreditationSchema = z.strictObject({
  journalistName: z.string().trim().min(2).max(120),
  outletName: z.string().trim().min(2).max(120),
  locale: z.string().trim().min(2).max(10).default("en-IN"),
  interviewSlot: z.string().trim().max(60).nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const updatePressAccreditationSchema = z.strictObject({
  checkedIn: z.boolean(),
  clientMutationId: clientMutationIdField,
});

export const createCrisisHoldSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  statementDraft: z.string().trim().min(5).max(4000),
  isCrisis: z.boolean().default(true),
  clientMutationId: clientMutationIdField,
});

export const createSponsorDeliverableSchema = z.strictObject({
  sponsorName: z.string().trim().min(2).max(120),
  stallZone: z.string().trim().min(2).max(80),
  deliverableTitle: z.string().trim().min(2).max(160),
  gstin: z.string().trim().toUpperCase().max(20).nullable().optional(),
  sacCode: z.string().trim().max(10).default("9996"),
  clientMutationId: clientMutationIdField,
});

export const updateSponsorDeliverableSchema = z.strictObject({
  status: z.enum(["pending", "delivered_pending_evidence", "verified"]),
  evidencePhotoUrl: z.string().url().nullable().optional(),
  clientMutationId: clientMutationIdField,
});

export const createNocApplicationSchema = z.strictObject({
  authorityName: z.string().trim().min(2).max(120),
  permitType: z.string().trim().min(2).max(80),
  status: z.enum(["identified", "submitted", "approved", "approved_with_conditions"]).default("identified"),
  conditionsNote: z.string().trim().max(500).default(""),
  clientMutationId: clientMutationIdField,
});

export const updateNocApplicationSchema = z.strictObject({
  status: z.enum(["identified", "submitted", "approved", "approved_with_conditions"]),
  conditionsNote: z.string().trim().max(500).optional(),
  clientMutationId: clientMutationIdField,
});

export const createLegalHoldSchema = z.strictObject({
  title: z.string().trim().min(2).max(160),
  counselNotes: z.string().trim().min(4).max(4000),
  clientMutationId: clientMutationIdField,
});

export const recordPromoterCashFloatSchema = z.strictObject({
  promoterUserId: idSchema.optional(),
  amountDeltaPaise: z.number().int().min(-1000000).max(1000000),
  resetFloat: z.boolean().default(false),
  clientMutationId: clientMutationIdField,
});

export const updateGateLaneSchema = z.strictObject({
  gateName: z.string().trim().min(2).max(60),
  laneCode: z.string().trim().min(2).max(30),
  status: z.enum(["open", "paused", "closed"]),
  scansDelta: z.number().int().min(0).max(5000).default(0),
  meshPeers: z.number().int().min(0).max(255).optional(),
  clientMutationId: clientMutationIdField,
});
