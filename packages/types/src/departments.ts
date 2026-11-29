import { z } from "zod";
import { idSchema, timestampSchema } from "./models.js";

export const PortalTypeSchema = z.enum(["department", "gate_scanner", "promoter"]);
export type PortalType = z.infer<typeof PortalTypeSchema>;

export const DepartmentRoleSchema = z.enum(["leader", "co_leader", "crew"]);
export type DepartmentRole = z.infer<typeof DepartmentRoleSchema>;

export const InviteRoleSchema = z.enum([
  "leader",
  "co_leader",
  "crew",
  "promoter",
  "gate_scanner",
]);
export type InviteRole = z.infer<typeof InviteRoleSchema>;

export const NotificationPrioritySchema = z.enum([
  "normal",
  "action_needed",
  "urgent",
]);
export type NotificationPriority = z.infer<typeof NotificationPrioritySchema>;

export const NotificationStatusSchema = z.enum([
  "open",
  "acknowledged",
  "resolved",
]);
export type NotificationStatus = z.infer<typeof NotificationStatusSchema>;

export const OptionalModuleKeySchema = z.enum([
  "inventory_tracker",
  "run_of_show",
  "duty_roster",
  "media_shot_list",
  "sos_security_ban",
  "hospitality_travel",
  "noc_compliance",
  "sponsor_deliverables",
  "box_office_ticketing",
  "sanitation_handover",
  "tech_device_health",
  "artist_timeline",
  "creative_assets",
  "press_pr_slots",
  "gate_scanner_hud",
]);
export type OptionalModuleKey = z.infer<typeof OptionalModuleKeySchema>;

export const EnabledModulesSchema = z
  .object({
    chat: z.literal(true).default(true),
    tasks: z.literal(true).default(true),
    inventory_tracker: z.boolean().optional(),
    run_of_show: z.boolean().optional(),
    duty_roster: z.boolean().optional(),
    media_shot_list: z.boolean().optional(),
    sos_security_ban: z.boolean().optional(),
    hospitality_travel: z.boolean().optional(),
    noc_compliance: z.boolean().optional(),
    sponsor_deliverables: z.boolean().optional(),
    box_office_ticketing: z.boolean().optional(),
    sanitation_handover: z.boolean().optional(),
    tech_device_health: z.boolean().optional(),
    artist_timeline: z.boolean().optional(),
    creative_assets: z.boolean().optional(),
    press_pr_slots: z.boolean().optional(),
    gate_scanner_hud: z.boolean().optional(),
  })
  .strict();
export type EnabledModules = z.infer<typeof EnabledModulesSchema>;

export interface PrebuiltDepartmentDefinition {
  readonly slug: string;
  readonly name: string;
  readonly icon: string;
  readonly accentColor: string;
  readonly description: string;
  readonly defaultModules: EnabledModules;
}

export const PREBUILT_DEPARTMENTS: readonly PrebuiltDepartmentDefinition[] = [
  {
    slug: "medical",
    name: "Medical",
    icon: "heart-pulse",
    accentColor: "#FF3366",
    description: "First-aid, ambulance dispatch, and emergency medical response",
    defaultModules: { chat: true, tasks: true, sos_security_ban: true, duty_roster: true },
  },
  {
    slug: "tech",
    name: "Tech",
    icon: "cpu",
    accentColor: "#00FFA3",
    description: "Venue Wi-Fi, network backhaul, scanner health, and IT support",
    defaultModules: { chat: true, tasks: true, tech_device_health: true, duty_roster: true },
  },
  {
    slug: "logistics",
    name: "Logistics",
    icon: "truck",
    accentColor: "#FFB800",
    description: "Equipment movement, vehicle gate-passes, radios, and inventory",
    defaultModules: { chat: true, tasks: true, inventory_tracker: true, duty_roster: true },
  },
  {
    slug: "hospitality",
    name: "Hospitality",
    icon: "utensils",
    accentColor: "#00FFA3",
    description: "Artist/VIP pickup-drop, hotel rooms, meals, and hydration",
    defaultModules: { chat: true, tasks: true, hospitality_travel: true, duty_roster: true },
  },
  {
    slug: "security",
    name: "Security",
    icon: "shield-alert",
    accentColor: "#FF3366",
    description: "Zone deployment, bouncers, crowd control, and instant attendee ban",
    defaultModules: { chat: true, tasks: true, sos_security_ban: true, duty_roster: true },
  },
  {
    slug: "stage",
    name: "Stage",
    icon: "sliders",
    accentColor: "#00FFA3",
    description: "Stage truss, sound engineering, DMX lighting, and Run-of-Show cues",
    defaultModules: { chat: true, tasks: true, run_of_show: true, duty_roster: true },
  },
  {
    slug: "sponsors",
    name: "Sponsors",
    icon: "award",
    accentColor: "#FFB800",
    description: "Sponsor deliverables, stall allocation, and VIP pass quotas",
    defaultModules: { chat: true, tasks: true, sponsor_deliverables: true },
  },
  {
    slug: "videography-photography",
    name: "Videography & Photography",
    icon: "camera",
    accentColor: "#00FFA3",
    description: "Camera crew, drone cues, live shot-list, and raw footage logs",
    defaultModules: { chat: true, tasks: true, media_shot_list: true },
  },
  {
    slug: "media-pr",
    name: "Media & PR",
    icon: "megaphone",
    accentColor: "#00FFA3",
    description: "Press check-in, influencer coordination, interview slots, and press kit",
    defaultModules: { chat: true, tasks: true, press_pr_slots: true },
  },
  {
    slug: "legal-noc",
    name: "Legal & NOC",
    icon: "file-check",
    accentColor: "#FFB800",
    description: "Police, fire, SDO, municipal & sound NOC vault and cutoff timers",
    defaultModules: { chat: true, tasks: true, noc_compliance: true },
  },
  {
    slug: "ticketing",
    name: "Ticketing",
    icon: "ticket",
    accentColor: "#00FFA3",
    description: "Box office stock, wristband exchange, and promoter settlement tracking",
    defaultModules: { chat: true, tasks: true, box_office_ticketing: true },
  },
  {
    slug: "sanitation-post-event",
    name: "Sanitation & Post-Event",
    icon: "sparkles",
    accentColor: "#8B9BB4",
    description: "Hourly venue cleaning, waste management, dismantling, and handover",
    defaultModules: { chat: true, tasks: true, sanitation_handover: true },
  },
  {
    slug: "artist-management",
    name: "Artist Management",
    icon: "mic-2",
    accentColor: "#00FFA3",
    description: "Artist arrival-to-stage timeline, green room riders, and runners",
    defaultModules: { chat: true, tasks: true, artist_timeline: true },
  },
  {
    slug: "design-creative",
    name: "Design & Creative",
    icon: "palette",
    accentColor: "#00FFA3",
    description: "Signage placement, stage LED visuals vault, and urgent creative requests",
    defaultModules: { chat: true, tasks: true, creative_assets: true },
  },
  {
    slug: "gate-scanners",
    name: "Gate Scanners",
    icon: "scan-line",
    accentColor: "#00FFA3",
    description: "Entry gate QR scanning, BLE mesh sync, and duplicate prevention",
    defaultModules: { chat: true, tasks: true, gate_scanner_hud: true, duty_roster: true },
  },
] as const;

export const createDepartmentWorkstreamSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .min(2)
    .max(100)
    .optional(),
  icon: z.string().trim().min(1).max(50).optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  enabledModules: EnabledModulesSchema.optional(),
});
export type CreateDepartmentWorkstreamInput = z.infer<typeof createDepartmentWorkstreamSchema>;

export const updateDepartmentTogglesSchema = z.strictObject({
  enabledModules: EnabledModulesSchema,
});

export const createTeamInviteSchema = z.strictObject({
  email: z.string().trim().toLowerCase().email().max(255),
  portalType: PortalTypeSchema,
  workstreamId: idSchema.nullable().optional(),
  role: InviteRoleSchema,
  shiftLabel: z.string().trim().max(80).optional(),
});
export type CreateTeamInviteInput = z.infer<typeof createTeamInviteSchema>;

export const createDepartmentMessageSchema = z.strictObject({
  recipientId: idSchema.nullable().optional(),
  body: z.string().trim().min(1).max(4000),
  attachmentUrl: z.string().url().optional(),
});

export const createCrossDeptNotificationSchema = z.strictObject({
  toWorkstreamId: idSchema,
  priority: NotificationPrioritySchema.default("normal"),
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(2).max(2000),
});

export const updateCrossDeptNotificationStatusSchema = z.strictObject({
  status: z.enum(["acknowledged", "resolved"]),
});

export const createAttendeeBanSchema = z.strictObject({
  ticketId: idSchema,
  reason: z.string().trim().min(3).max(500),
  evidencePhotoUrl: z.string().url().optional(),
});

export const createModuleRecordSchema = z.strictObject({
  moduleKey: OptionalModuleKeySchema,
  status: z.string().trim().min(1).max(60).default("open"),
  payload: z.record(z.string(), z.unknown()),
});

export interface ResolvedPortalAssignment {
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  portalType: PortalType;
  workstreamId: string | null;
  deptSlug: string | null;
  deptName: string | null;
  role: InviteRole;
  enabledModules: EnabledModules;
  shiftLabel: string;
}

export interface DepartmentMessageRecord {
  id: string;
  eventId: string;
  workstreamId: string;
  senderId: string;
  senderName: string;
  recipientId: string | null;
  body: string;
  attachmentUrl: string | null;
  createdAt: string;
}

export interface CrossDeptNotificationRecord {
  id: string;
  eventId: string;
  fromWorkstreamId: string | null;
  fromDeptName: string | null;
  toWorkstreamId: string;
  toDeptName: string;
  senderId: string;
  senderName: string;
  priority: NotificationPriority;
  title: string;
  body: string;
  status: NotificationStatus;
  createdAt: string;
  updatedAt: string;
}

export const pushSubscriptionSchema = z.strictObject({
  endpoint: z.string().url(),
  keys: z.strictObject({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
  createdAt: timestampSchema.optional(),
});
