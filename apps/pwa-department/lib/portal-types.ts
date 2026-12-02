import type { CanonicalDepartmentSlug, DepartmentRole } from "@tick8s/types";

export interface PortalTaskItem {
  id: string;
  deptSlug: CanonicalDepartmentSlug;
  title: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "todo" | "in_progress" | "blocked" | "done";
  zoneLabel: string;
  ownerName: string;
  ownerPhone: string;
  dueAt: string;
}

export interface PortalChatMessage {
  id: string;
  deptSlug: CanonicalDepartmentSlug;
  senderName: string;
  senderRole: DepartmentRole;
  body: string;
  createdAt: string;
  convertedTaskId?: string | null;
}

export interface PortalAnnouncement {
  id: string;
  deptSlug: CanonicalDepartmentSlug;
  title: string;
  body: string;
  severity: "info" | "urgent" | "emergency";
  requiresAck: boolean;
  acknowledged: boolean;
  createdAt: string;
}

export interface PortalShiftItem {
  shiftId: string;
  deptSlug: CanonicalDepartmentSlug;
  deptName: string;
  shiftLabel: string;
  crewName: string;
  zoneLabel: string;
  startsAt: string;
  endsAt: string;
  supervisorName: string;
  supervisorPhone: string | null;
  checkedInAt: string | null;
  checkedOutAt: string | null;
}

export interface PortalHandoverItem {
  id: string;
  deptSlug: CanonicalDepartmentSlug;
  outgoingShift: string;
  incomingShift: string;
  outgoingLead: string;
  summary: string;
  openIssuesCount: number;
  pendingTasksCount: number;
  acknowledged: boolean;
  acknowledgedBy?: string | null;
  createdAt: string;
}

export interface PortalRosterMember {
  id: string;
  deptSlug: CanonicalDepartmentSlug;
  fullName: string;
  role: DepartmentRole;
  shiftLabel: string;
  zoneLabel: string;
  phone: string;
  email: string;
}

export interface PortalPingItem {
  id: string;
  fromDeptSlug: CanonicalDepartmentSlug;
  toDeptSlug: CanonicalDepartmentSlug;
  category: string;
  priority: "normal" | "urgent" | "critical";
  zoneLabel: string;
  title: string;
  summary: string;
  status: "open" | "acknowledged" | "resolved";
  createdAt: string;
}

export interface MedicalIncidentItem {
  id: string;
  severity: "P1" | "P2" | "P3";
  zone: string;
  summary: string;
  status: "active" | "stabilized" | "hospital_referred";
  ambulanceDispatched: boolean;
  openedAtMs: number;
  responderName: string;
}

export interface MedicalStockItem {
  id: string;
  station: string;
  itemName: string;
  qty: number;
  minThreshold: number;
  restockRequested: boolean;
}

export interface SecurityIncidentItem {
  id: string;
  code: string;
  category: string;
  zone: string;
  summary: string;
  status: "open" | "dispatched" | "resolved";
  createdAt: string;
}

export interface SecuritySensitiveCaseItem {
  id: string;
  code: string;
  category: string;
  zone: string;
  actionSummary: string;
  restrictedTo: string;
  openedAt: string;
}

export interface SecurityBanItem {
  id: string;
  ticketCode: string;
  reason: string;
  revokedByRole: DepartmentRole;
  createdAt: string;
}

export interface SecurityZoneOccupancy {
  id: string;
  zone: string;
  headcount: number;
  capacity: number;
  status: "normal" | "hold_entry" | "evacuate";
}

export interface TechAssetItem {
  id: string;
  serial: string;
  title: string;
  zone: string;
  priority: "P0" | "P1" | "P2" | "P3";
  batteryPct: number;
  status: "online" | "investigating" | "offline";
  ownerName?: string | null | undefined;
}

export interface TechChecklistItem {
  id: string;
  label: string;
  owner: string;
  verified: boolean;
}

export interface TechCustodyItem {
  id: string;
  assetCode: string;
  deviceName: string;
  holderName: string;
  holderPhone: string;
  zone: string;
  status: "issued" | "returned";
}

export interface LogisticsDispatchItem {
  id: string;
  code: string;
  fromZone: string;
  toZone: string;
  itemSummary: string;
  status: "requested" | "dispatched" | "delivered";
  runnerName: string | null;
}

export interface LogisticsStockItem {
  id: string;
  sku: string;
  name: string;
  zone: string;
  qtyAvailable: number;
  unit: string;
  status: "ok" | "low";
}

export interface LogisticsFleetTrip {
  id: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  routeLabel: string;
  podOtpRequired: string;
  podVerified: boolean;
  podPhotoPreview?: string | null | undefined;
}

export interface SanitationZoneItem {
  id: string;
  zone: string;
  intervalMins: number;
  lastCleanAtMs: number;
  biohazardAlert: boolean;
  lastPhotoPreview?: string | null | undefined;
}

export interface SanitationBinMetric {
  id: string;
  stream: "wet" | "dry" | "e_waste" | "sanitary";
  label: string;
  fillPct: number;
  haulerDispatched: boolean;
}

export interface StageCueItem {
  id: string;
  sequence: number;
  title: string;
  deptOwner: string;
  scheduledTime: string;
  status: "standby" | "called" | "executed";
}

export interface StageChangeoverTask {
  id: string;
  label: string;
  ownerName: string;
  zone: string;
  column: "upcoming" | "on_stage" | "cleared";
  criticalFault?: boolean;
}

export interface ArtistEngagementItem {
  id: string;
  artistName: string;
  slotLabel: string;
  stageZone: string;
  arrivalStatus: "en_route" | "hotel_ready" | "greenroom" | "on_stage" | "completed";
  riderSummary: string;
  soundcheckWindow: string;
  escortOfficer: string;
  escortPhone: string;
  pickupVehicle: string;
  feeInr: number;
  tdsSection: "194J" | "194C";
  milestones: Array<{
    id: string;
    label: string;
    pct: number;
    amountInr: number;
    status: "settled" | "due" | "pending_completion";
  }>;
}

export interface HospitalityArrivalItem {
  id: string;
  guestName: string;
  category: string;
  status: "expected" | "landed" | "at_desk" | "checked_in";
  maskedPhone: string;
  fullPhone: string;
  phoneRevealedBy: string | null;
  roomCode: string | null;
}

export interface HospitalityRoomItem {
  id: string;
  roomCode: string;
  hotelName: string;
  allocationState: "proposed" | "confirmed";
  assignedGuest: string;
  amenities: string;
}

export interface HospitalityRequestItem {
  id: string;
  guestName: string;
  tags: string[];
  note: string;
  status: "open" | "dispatched" | "fulfilled";
}

export interface CreativeBriefItem {
  id: string;
  title: string;
  format: string;
  stage: "brief" | "in_progress" | "preflight" | "approved";
  ownerName: string;
  updatedAt: string;
}

export interface CreativeVaultAsset {
  id: string;
  title: string;
  version: string;
  format: string;
  devanagariVerified: boolean;
  qrQuietZoneVerified: boolean;
  sizeKb: number;
  previewDataUrl?: string | null;
}

export interface SponsorDeliverableItem {
  id: string;
  sponsorName: string;
  gstin: string;
  tierAmountInr: number;
  upiHandle: string;
  invoiceSettled: boolean;
  itemName: string;
  status: "pending" | "captured" | "verified";
  proofCount: number;
  proofPreviewUrl?: string | null;
  linkedVideoShotId: string;
}

export interface VideographyMediaAsset {
  id: string;
  title: string;
  photographer: string;
  tag: "All" | "Shortlisted" | "Press-Cleared" | "Sponsor-Cleared" | "Needs Consent";
  consentObtained: boolean;
  takedownRequested: boolean;
  capturedAt: string;
  previewDataUrl?: string | null;
}

export interface VideographyShotItem {
  id: string;
  title: string;
  zone: string;
  linkedTo: string;
  status: "pending" | "captured" | "uploaded";
}

export interface PressAccreditationItem {
  id: string;
  journalistName: string;
  outlet: string;
  badgeCode: string;
  checkedIn: boolean;
  escortZone: string;
}

export interface PressPostItem {
  id: string;
  title: string;
  channel: string;
  bilingualSummary: string;
  status: "draft" | "in_review" | "approved" | "scheduled" | "published";
}

export interface NocPermitItem {
  id: string;
  authority: string;
  title: string;
  status: "valid" | "pending" | "action_required";
  curfewRule: string;
  offlineVaultSynced: boolean;
}

export interface NocInspectionItem {
  id: string;
  inspectorAuthority: string;
  finding: string;
  severity: "minor" | "major";
  linkedTaskDept: CanonicalDepartmentSlug;
  loggedAt: string;
}

export interface TicketingTierStat {
  id: string;
  name: string;
  priceInr: number;
  sold: number;
  capacity: number;
}

export interface TicketingOrderRecord {
  id: string;
  orderCode: string;
  buyerPhoneMasked: string;
  tierName: string;
  qty: number;
  amountInr: number;
  mode: "upi" | "cash" | "online";
  status: "paid" | "upi_disputed" | "refunded";
}

export interface GateScanLogItem {
  id: string;
  ticketCode: string;
  tierLabel: string;
  gateLabel: string;
  outcome: "admitted" | "duplicate" | "revoked";
  scannedAt: string;
  mode: "BLE_MESH" | "CLOUD";
}

export interface GateExceptionItem {
  id: string;
  ticketCode: string;
  gateLabel: string;
  reason: string;
  status: "pending" | "overridden_admit" | "denied";
  resolvedBy?: string | null;
}

export interface GateDeviceItem {
  id: string;
  deviceLabel: string;
  gateLabel: string;
  operatorName: string;
  batteryPct: number;
  meshPeers: number;
  totpSeedPreview: string;
  lastHeartbeat: string;
}

export interface PortalState {
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  venueName: string;
  role: DepartmentRole;
  dataSource: "sample_ops_seed" | "live_api_synced";
  assignedDepartments: CanonicalDepartmentSlug[];
  shifts: PortalShiftItem[];
  tasks: PortalTaskItem[];
  messages: PortalChatMessage[];
  announcements: PortalAnnouncement[];
  handovers: PortalHandoverItem[];
  roster: PortalRosterMember[];
  pings: PortalPingItem[];
  medicalIncidents: MedicalIncidentItem[];
  medicalStock: MedicalStockItem[];
  securityIncidents: SecurityIncidentItem[];
  securitySensitiveCases: SecuritySensitiveCaseItem[];
  securityBans: SecurityBanItem[];
  securityZones: SecurityZoneOccupancy[];
  techAssets: TechAssetItem[];
  techChecklist: TechChecklistItem[];
  techCustody: TechCustodyItem[];
  logisticsDispatches: LogisticsDispatchItem[];
  logisticsStock: LogisticsStockItem[];
  logisticsFleet: LogisticsFleetTrip[];
  sanitationZones: SanitationZoneItem[];
  sanitationBins: SanitationBinMetric[];
  sanitationStrike: {
    siteWalkPassed: boolean;
    biohazardCleared: boolean;
    depositHandoverExportedAt: string | null;
  };
  stageCues: StageCueItem[];
  stageChangeover: StageChangeoverTask[];
  stageCurfewIso: string;
  stageHoldActive: boolean;
  stageHoldReason: string;
  artists: ArtistEngagementItem[];
  hospitalityArrivals: HospitalityArrivalItem[];
  hospitalityRooms: HospitalityRoomItem[];
  hospitalityRequests: HospitalityRequestItem[];
  creativeBriefs: CreativeBriefItem[];
  creativeVault: CreativeVaultAsset[];
  sponsorDeliverables: SponsorDeliverableItem[];
  mediaAssets: VideographyMediaAsset[];
  mediaShots: VideographyShotItem[];
  pressAccreditations: PressAccreditationItem[];
  pressPosts: PressPostItem[];
  prCrisisHold: boolean;
  prCrisisReason: string;
  nocPermits: NocPermitItem[];
  nocGstinInput: string;
  nocInspections: NocInspectionItem[];
  nocLegalHolds: Array<{ id: string; title: string; counselNote: string; active: boolean }>;
  ticketingTiers: TicketingTierStat[];
  ticketingCashFloatInr: number;
  ticketingCashFloatCapInr: number;
  ticketingOrders: TicketingOrderRecord[];
  gateScans: GateScanLogItem[];
  gateExceptions: GateExceptionItem[];
  gateDevices: GateDeviceItem[];
  gateRevokedCodes: string[];
}
