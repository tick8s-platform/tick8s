"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@clerk/nextjs";
import type {
  CanonicalDepartmentSlug,
  DepartmentRole,
  MyWorkSummary,
} from "@tick8s/types";
import { apiFetch, apiMutate, flushOfflineMutations } from "./api-client";
import { readPortalSnapshot, writePortalSnapshot } from "./offline-db";
import { createInitialPortalState } from "./portal-seed";
import type {
  CreativeVaultAsset,
  GateScanLogItem,
  PortalState,
  PortalTaskItem,
  PressPostItem,
} from "./portal-types";

interface AccessDeniedState {
  reason: string;
  allowedDepartments: CanonicalDepartmentSlug[];
}

interface PortalContextValue {
  state: PortalState;
  hydrating: boolean;
  syncError: string | null;
  accessDenied: AccessDeniedState | null;
  setPreviewRole: (role: DepartmentRole) => void;
  refreshFromServer: (deptSlug?: CanonicalDepartmentSlug) => Promise<void>;
  loadDepartmentWorkspace: (deptSlug: CanonicalDepartmentSlug) => Promise<void>;
  resetLocalVault: () => void;
  toggleShiftAttendance: (shiftId: string, method?: "totp_qr" | "manual") => void;
  createTask: (input: {
    deptSlug: CanonicalDepartmentSlug;
    title: string;
    priority: PortalTaskItem["priority"];
    zoneLabel: string;
    ownerName: string;
    ownerPhone?: string;
    dueAt?: string;
  }) => string;
  updateTaskStatus: (taskId: string, status: PortalTaskItem["status"]) => void;
  sendChatMessage: (
    deptSlug: CanonicalDepartmentSlug,
    senderName: string,
    body: string,
  ) => void;
  convertMessageToTask: (
    msgId: string,
    deptSlug: CanonicalDepartmentSlug,
    ownerName: string,
  ) => void;
  acknowledgeAnnouncement: (announcementId: string) => void;
  postAnnouncement: (input: {
    deptSlug: CanonicalDepartmentSlug;
    title: string;
    body: string;
    severity: "info" | "urgent" | "emergency";
  }) => void;
  submitHandover: (input: {
    deptSlug: CanonicalDepartmentSlug;
    outgoingShift: string;
    incomingShift: string;
    summary: string;
  }) => void;
  acknowledgeHandover: (handoverId: string) => void;
  inviteRosterMember: (input: {
    deptSlug: CanonicalDepartmentSlug;
    fullName: string;
    role: DepartmentRole;
    phone: string;
    zoneLabel: string;
    shiftLabel: string;
  }) => void;
  sendCrossDeptPing: (input: {
    fromDeptSlug: CanonicalDepartmentSlug;
    toDeptSlug: CanonicalDepartmentSlug;
    category: string;
    priority: "normal" | "urgent" | "critical";
    zoneLabel: string;
    title: string;
    summary: string;
  }) => void;
  updatePingStatus: (
    pingId: string,
    status: "open" | "acknowledged" | "resolved",
  ) => void;
  // Wave A
  logMedicalIncident: (input: {
    severity: "P1" | "P2" | "P3";
    zone: string;
    summary: string;
    ambulanceDispatched: boolean;
  }) => void;
  updateMedicalIncidentStatus: (
    id: string,
    status: "active" | "stabilized" | "hospital_referred",
  ) => void;
  requestMedicalRestock: (stockId: string) => void;
  logSecurityIncident: (input: {
    category: string;
    zone: string;
    summary: string;
  }) => void;
  cycleSecurityIncident: (id: string) => void;
  addSecuritySensitiveCase: (input: {
    category: string;
    zone: string;
    actionSummary: string;
  }) => void;
  banAttendeeTicket: (ticketCode: string, reason: string) => void;
  adjustSecurityZone: (id: string, delta: number, nextStatus?: "normal" | "hold_entry" | "evacuate") => void;
  logTechIssue: (input: {
    serial: string;
    title: string;
    zone: string;
    priority: "P0" | "P1" | "P2" | "P3";
  }) => void;
  claimTechAsset: (id: string) => void;
  toggleTechChecklist: (id: string) => void;
  transferTechCustody: (id: string, holderName: string, zone: string) => void;
  createLogisticsDispatch: (input: {
    fromZone: string;
    toZone: string;
    itemSummary: string;
  }) => void;
  advanceLogisticsDispatch: (id: string, runnerName?: string) => void;
  reserveLogisticsStock: (id: string) => void;
  verifyFleetPod: (id: string, enteredOtp: string, photoPreview?: string | null) => boolean;
  logSanitationRound: (id: string, photoPreview?: string | null) => void;
  dispatchSanitationHauler: (binId: string) => void;
  toggleSanitationStrikeCheck: (key: "siteWalkPassed" | "biohazardCleared") => void;
  markSanitationDepositExported: () => void;
  // Wave B
  advanceStageCue: (id: string) => void;
  toggleStageHold: (active: boolean, reason: string) => void;
  moveStageChangeover: (id: string, column: "upcoming" | "on_stage" | "cleared") => void;
  addStageChangeoverFault: (label: string, ownerName: string) => void;
  advanceArtistStatus: (id: string) => void;
  settleArtistMilestone: (artistId: string, milestoneId: string) => void;
  advanceHospitalityArrival: (id: string) => void;
  revealHospitalityPhone: (id: string) => void;
  assignHospitalityRoom: (roomId: string, guestName: string, stateValue: "proposed" | "confirmed") => void;
  logHospitalityRequest: (input: { guestName: string; tags: string[]; note: string }) => void;
  advanceHospitalityRequest: (id: string) => void;
  moveCreativeBrief: (id: string, stage: "brief" | "in_progress" | "preflight" | "approved") => void;
  addCreativeBrief: (title: string, format: string) => void;
  saveCreativeExportToVault: (asset: Omit<CreativeVaultAsset, "id">) => void;
  // Wave C
  captureSponsorProof: (id: string, previewDataUrl: string) => void;
  markSponsorSettled: (id: string) => void;
  addMediaAsset: (title: string, tag: "All" | "Shortlisted" | "Press-Cleared" | "Sponsor-Cleared" | "Needs Consent", previewDataUrl: string) => void;
  toggleMediaConsent: (id: string) => void;
  updateShotStatus: (id: string, status: "pending" | "captured" | "uploaded") => void;
  checkInPressMember: (id: string) => void;
  addPressAccreditation: (journalistName: string, outlet: string, escortZone: string) => void;
  advancePressPostStatus: (id: string) => void;
  togglePrCrisisHold: (active: boolean, reason: string) => void;
  updateNocGstin: (gstin: string) => void;
  logNocInspectionFinding: (authority: string, finding: string, severity: "minor" | "major", dept: CanonicalDepartmentSlug) => void;
  toggleLegalHold: (id: string) => void;
  issueBoxOfficeSale: (tierId: string, qty: number, mode: "upi" | "cash") => { ok: boolean; error?: string };
  resolveTicketingDispute: (orderId: string) => void;
  // Wave D
  recordGateScan: (ticketCode: string, gateLabel: string, forceMode?: "BLE_MESH" | "CLOUD") => GateScanLogItem;
  resolveGateException: (id: string, decision: "overridden_admit" | "denied") => void;
  enrollGateDevice: (deviceLabel: string, gateLabel: string, operatorName: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function notifyQueueUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("tick8s-queue-changed"));
  }
}

function nowIstTime(): string {
  return (
    new Date().toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) + " IST"
  );
}

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function createEmptyLiveState(eventSlug: string, base?: Partial<PortalState>): PortalState {
  const seed = createInitialPortalState(eventSlug);
  return {
    ...seed,
    role: "crew",
    dataSource: "live_api_synced",
    assignedDepartments: [],
    shifts: [],
    tasks: [],
    messages: [],
    announcements: [],
    handovers: [],
    roster: [],
    pings: [],
    medicalIncidents: [],
    medicalStock: [],
    securityIncidents: [],
    securitySensitiveCases: [],
    securityBans: [],
    securityZones: [],
    techAssets: [],
    techChecklist: seed.techChecklist,
    techCustody: [],
    logisticsDispatches: [],
    logisticsStock: [],
    logisticsFleet: [],
    sanitationZones: [],
    sanitationBins: seed.sanitationBins,
    sanitationStrike: {
      siteWalkPassed: false,
      biohazardCleared: false,
      depositHandoverExportedAt: null,
    },
    stageCues: [],
    stageChangeover: [],
    stageHoldActive: false,
    stageHoldReason: "",
    artists: [],
    hospitalityArrivals: [],
    hospitalityRooms: [],
    hospitalityRequests: [],
    creativeBriefs: [],
    creativeVault: [],
    sponsorDeliverables: [],
    mediaAssets: [],
    mediaShots: [],
    pressAccreditations: [],
    pressPosts: [],
    prCrisisHold: false,
    prCrisisReason: "",
    nocPermits: [],
    nocGstinInput: "",
    nocInspections: [],
    nocLegalHolds: [],
    ticketingTiers: [],
    ticketingCashFloatInr: 0,
    ticketingCashFloatCapInr: 10000,
    ticketingOrders: [],
    gateScans: [],
    gateExceptions: [],
    gateDevices: [],
    gateRevokedCodes: [],
    ...base,
  };
}

interface WorkspaceApiPayload {
  event: {
    id: string;
    slug: string;
    title: string;
    venueName: string;
    startsAt: string;
    endsAt: string;
    status: string;
  };
  currentUserId: string;
  role: DepartmentRole;
  assignedDepartments: CanonicalDepartmentSlug[];
  core: {
    tasks: Array<{
      id: string;
      deptSlug: CanonicalDepartmentSlug;
      title: string;
      priority: PortalTaskItem["priority"];
      status: PortalTaskItem["status"];
      zoneLabel: string;
      ownerName: string;
      ownerPhone: string;
      dueAt: string;
    }>;
    messages: Array<{
      id: string;
      deptSlug: CanonicalDepartmentSlug;
      senderName: string;
      senderRole: DepartmentRole;
      body: string;
      createdAt: string;
    }>;
    announcements: Array<{
      id: string;
      deptSlug: CanonicalDepartmentSlug;
      title: string;
      body: string;
      severity: "info" | "urgent" | "emergency";
      requiresAck: boolean;
      acknowledged: boolean;
      createdAt: string;
    }>;
    handovers: Array<{
      id: string;
      deptSlug: CanonicalDepartmentSlug;
      outgoingShift: string;
      incomingShift: string;
      outgoingLead: string;
      summary: string;
      openIssuesCount: number;
      pendingTasksCount: number;
      acknowledged: boolean;
      createdAt: string;
    }>;
    shifts: Array<{
      shiftId: string;
      deptSlug: CanonicalDepartmentSlug;
      shiftLabel: string;
      zoneLabel: string;
      startsAt: string;
      endsAt: string;
      crewName: string;
      supervisorName: string;
      supervisorPhone: string | null;
      checkedInAt: string | null;
      checkedOutAt: string | null;
    }>;
    roster: Array<{
      id: string;
      deptSlug: CanonicalDepartmentSlug;
      fullName: string;
      role: DepartmentRole;
      shiftLabel: string;
      zoneLabel: string;
      phone: string;
      email: string;
    }>;
    pings: Array<{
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
    }>;
  };
  domain: Record<string, unknown>;
}

function asArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function mergeWorkspaceIntoState(
  prev: PortalState,
  deptSlug: CanonicalDepartmentSlug,
  payload: WorkspaceApiPayload,
): PortalState {
  const base =
    prev.dataSource === "live_api_synced" && prev.eventId === payload.event.id
      ? prev
      : createEmptyLiveState(payload.event.slug, {
          eventId: payload.event.id,
          eventTitle: payload.event.title,
          venueName: payload.event.venueName || prev.venueName,
        });

  const deptName = deptSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const next: PortalState = {
    ...base,
    eventId: payload.event.id,
    eventSlug: payload.event.slug,
    eventTitle: payload.event.title,
    venueName: payload.event.venueName || base.venueName,
    role: payload.role,
    dataSource: "live_api_synced",
    assignedDepartments:
      payload.assignedDepartments.length > 0
        ? payload.assignedDepartments
        : [deptSlug],
    tasks: [
      ...payload.core.tasks,
      ...base.tasks.filter((t) => t.deptSlug !== deptSlug),
    ],
    messages: [
      ...payload.core.messages.map((m) => ({ ...m, convertedTaskId: null })),
      ...base.messages.filter((m) => m.deptSlug !== deptSlug),
    ],
    announcements: [
      ...payload.core.announcements,
      ...base.announcements.filter((a) => a.deptSlug !== deptSlug),
    ],
    handovers: [
      ...payload.core.handovers.map((h) => ({ ...h, acknowledgedBy: null })),
      ...base.handovers.filter((h) => h.deptSlug !== deptSlug),
    ],
    shifts: [
      ...payload.core.shifts.map((s) => ({ ...s, deptName })),
      ...base.shifts.filter((s) => s.deptSlug !== deptSlug),
    ],
    roster: [
      ...payload.core.roster,
      ...base.roster.filter((r) => r.deptSlug !== deptSlug),
    ],
    pings: payload.core.pings,
  };

  const d = payload.domain;
  if (deptSlug === "medical") {
    next.medicalIncidents = asArray<{
      id: string;
      stationLabel: string;
      severity: "minor" | "moderate" | "critical";
      quickTag: string;
      status: string;
      notes: string;
      createdAt: string;
    }>(d.medicalIncidents).map((r) => ({
      id: r.id,
      severity: r.severity === "critical" ? "P1" : r.severity === "moderate" ? "P2" : "P3",
      zone: r.stationLabel,
      summary: `${r.quickTag}${r.notes ? `: ${r.notes}` : ""}`,
      status:
        r.status === "hospital_transfer"
          ? "hospital_referred"
          : r.status === "discharged"
            ? "stabilized"
            : "active",
      ambulanceDispatched: r.status === "hospital_transfer",
      openedAtMs: Date.parse(r.createdAt) || Date.now(),
      responderName: "Duty Paramedic",
    }));
    next.medicalStock = asArray<{
      id: string;
      stationLabel: string;
      itemName: string;
      quantity: number;
      minThreshold: number;
    }>(d.medicalStock).map((s) => ({
      id: s.id,
      station: s.stationLabel,
      itemName: s.itemName,
      qty: s.quantity,
      minThreshold: s.minThreshold,
      restockRequested: s.quantity < s.minThreshold,
    }));
  } else if (deptSlug === "security") {
    next.securityZones = asArray<{
      id: string;
      zoneName: string;
      deployedCount: number;
      requiredCount: number;
      status: string;
    }>(d.securityZones).map((z) => ({
      id: z.id,
      zone: z.zoneName,
      headcount: z.deployedCount,
      capacity: Math.max(z.requiredCount, 1),
      status: z.status === "surge" ? "evacuate" : z.status === "watch" ? "hold_entry" : "normal",
    }));
    next.securityBans = asArray<{
      id: string;
      ticketCode: string;
      reason: string;
      createdAt: string;
    }>(d.securityBans).map((b) => ({
      id: b.id,
      ticketCode: b.ticketCode,
      reason: b.reason,
      revokedByRole: payload.role,
      createdAt: b.createdAt,
    }));
    next.securitySensitiveCases = asArray<{
      id: string;
      caseType: string;
      summary: string;
      restrictedToRole: string;
      createdAt: string;
    }>(d.securitySensitiveCases).map((c, idx) => ({
      id: c.id,
      code: `CONF-0${idx + 1}`,
      category: c.caseType.replace(/_/g, " "),
      zone: "Security Desk",
      actionSummary: c.summary,
      restrictedTo: c.restrictedToRole || "leader",
      openedAt: c.createdAt,
    }));
  } else if (deptSlug === "tech") {
    next.techAssets = asArray<{
      id: string;
      assetCode: string;
      name: string;
      zoneLabel: string;
      status: string;
      custodianName?: string | null;
    }>(d.techAssets).map((a) => ({
      id: a.id,
      serial: a.assetCode,
      title: a.name,
      zone: a.zoneLabel,
      priority: a.status === "faulty" ? "P1" : "P3",
      batteryPct: 100,
      status: a.status === "faulty" ? "offline" : a.status === "issued" ? "investigating" : "online",
      ownerName: a.custodianName ?? null,
    }));
  } else if (deptSlug === "logistics") {
    const ledger = asArray<{
      id: string;
      skuCode: string;
      itemName: string;
      warehouseLabel: string;
      deltaAvailable: number;
      reason: string;
    }>(d.logisticsLedger);
    next.logisticsDispatches = ledger.slice(0, 20).map((l) => ({
      id: l.id,
      code: l.skuCode,
      fromZone: l.warehouseLabel,
      toZone: "Venue Floor",
      itemSummary: `${l.itemName} (${l.reason})`,
      status: l.deltaAvailable < 0 ? "dispatched" : "requested",
      runnerName: null,
    }));
    next.logisticsFleet = asArray<{
      id: string;
      tripCode: string;
      driverName: string;
      driverPhone: string;
      originZone: string;
      destZone: string;
      status: string;
      podPhotoUrl?: string | null;
    }>(d.logisticsTrips).map((t) => ({
      id: t.id,
      vehicleNumber: t.tripCode,
      driverName: t.driverName,
      driverPhone: t.driverPhone,
      routeLabel: `${t.originZone} -> ${t.destZone}`,
      podOtpRequired: "0000",
      podVerified: t.status === "delivered_pod",
      podPhotoPreview: t.podPhotoUrl ?? null,
    }));
  } else if (deptSlug === "hospitality") {
    next.hospitalityArrivals = asArray<{
      id: string;
      guestName: string;
      partySize: number;
      maskedPhone: string;
      dietaryPreset: string;
      status: "expected" | "landed" | "at_desk" | "checked_in";
      roomLabel?: string | null;
    }>(d.hospitalityArrivals).map((g) => ({
      id: g.id,
      guestName: `${g.guestName} (${g.partySize})`,
      category: g.dietaryPreset,
      status: g.status,
      maskedPhone: g.maskedPhone,
      fullPhone: g.maskedPhone,
      phoneRevealedBy: null,
      roomCode: g.roomLabel ?? null,
    }));
  } else if (deptSlug === "sanitation-post-event") {
    next.sanitationZones = asArray<{
      id: string;
      zoneName: string;
      binFillLevel: string;
      lastRoundAt?: string | null;
      lastRoundPhotoUrl?: string | null;
    }>(d.sanitationZones).map((z) => ({
      id: z.id,
      zone: z.zoneName,
      intervalMins: 45,
      lastCleanAtMs: z.lastRoundAt ? Date.parse(z.lastRoundAt) : Date.now(),
      biohazardAlert: z.binFillLevel === "overflow",
      lastPhotoPreview: z.lastRoundPhotoUrl ?? null,
    }));
    const ho = d.sanitationHandover as {
      securityCrowdCleared?: boolean;
      stagePowerIsolated?: boolean;
      landlordSignedOff?: boolean;
      updatedAt?: string;
    } | null;
    if (ho) {
      next.sanitationStrike = {
        siteWalkPassed: Boolean(ho.securityCrowdCleared),
        biohazardCleared: Boolean(ho.stagePowerIsolated),
        depositHandoverExportedAt: ho.landlordSignedOff ? (ho.updatedAt ?? nowIstTime()) : null,
      };
    }
  } else if (deptSlug === "stage") {
    const cues = asArray<{
      id: string;
      sortOrder: number;
      segmentTitle: string;
      cueCode: string;
      scheduledTimeIst: string;
      status: "standby" | "called" | "executed";
      isHoldActive: boolean;
      notes: string;
    }>(d.stageCues);
    next.stageCues = cues.map((c, idx) => ({
      id: c.id,
      sequence: c.sortOrder || idx + 1,
      title: c.segmentTitle,
      deptOwner: c.cueCode,
      scheduledTime: c.scheduledTimeIst,
      status: c.status,
    }));
    const activeHold = cues.find((c) => c.isHoldActive);
    next.stageHoldActive = Boolean(activeHold);
    next.stageHoldReason = activeHold?.notes ?? "";
  } else if (deptSlug === "artist-management") {
    const msList = asArray<{
      id: string;
      engagementId: string;
      milestoneLabel: string;
      amountPaise: number;
      tdsSection: string;
      status: "pending" | "approved" | "paid";
    }>(d.artistMilestones);
    next.artists = asArray<{
      id: string;
      artistName: string;
      stageLabel: string;
      callTimeIst: string;
      runnerName: string;
      runnerPhone?: string | null;
      status: string;
      riderStatus: string;
    }>(d.artists).map((a) => {
      const ownMs = msList.filter((m) => m.engagementId === a.id);
      const totalPaise = ownMs.reduce((acc, m) => acc + Number(m.amountPaise || 0), 0);
      return {
        id: a.id,
        artistName: a.artistName,
        slotLabel: a.callTimeIst,
        stageZone: a.stageLabel,
        arrivalStatus:
          a.status === "on_stage"
            ? "on_stage"
            : a.status === "ready_for_stage" || a.status === "soundcheck" || a.status === "in_green_room"
              ? "greenroom"
              : "en_route",
        riderSummary: `Rider: ${a.riderStatus}`,
        soundcheckWindow: a.callTimeIst,
        escortOfficer: a.runnerName || "Artist Liaison",
        escortPhone: a.runnerPhone || "",
        pickupVehicle: "Assigned Escort",
        feeInr: Math.round(totalPaise / 100),
        tdsSection: ownMs[0]?.tdsSection === "194C" ? "194C" : "194J",
        milestones: ownMs.map((m) => ({
          id: m.id,
          label: m.milestoneLabel,
          pct: totalPaise > 0 ? Math.round((m.amountPaise / totalPaise) * 100) : 0,
          amountInr: Math.round(m.amountPaise / 100),
          status: m.status === "paid" ? "settled" : m.status === "approved" ? "due" : "pending_completion",
        })),
      };
    });
  } else if (deptSlug === "design-creative") {
    next.creativeBriefs = asArray<{
      id: string;
      title: string;
      formatPreset: string;
      status: "brief" | "in_progress" | "preflight" | "approved";
      updatedAt: string;
    }>(d.creativeDeliverables).map((c) => ({
      id: c.id,
      title: c.title,
      format: c.formatPreset,
      stage: c.status,
      ownerName: "Design Team",
      updatedAt: c.updatedAt,
    }));
  } else if (deptSlug === "videography-photography") {
    next.mediaAssets = asArray<{
      id: string;
      title: string;
      proxyUrl: string;
      clearance: string;
      capturedAt: string;
    }>(d.mediaAssets).map((m) => ({
      id: m.id,
      title: m.title,
      photographer: "Camera Crew",
      tag:
        m.clearance === "press_cleared"
          ? "Press-Cleared"
          : m.clearance === "sponsor_cleared"
            ? "Sponsor-Cleared"
            : m.clearance === "needs_consent"
              ? "Needs Consent"
              : "Shortlisted",
      consentObtained: m.clearance !== "needs_consent",
      takedownRequested: m.clearance === "takedown",
      capturedAt: m.capturedAt,
      previewDataUrl: m.proxyUrl,
    }));
  } else if (deptSlug === "media-pr") {
    next.pressAccreditations = asArray<{
      id: string;
      journalistName: string;
      outletName: string;
      checkedIn: boolean;
      interviewSlot?: string | null;
    }>(d.pressAccreditations).map((p, i) => ({
      id: p.id,
      journalistName: p.journalistName,
      outlet: p.outletName,
      badgeCode: `PRESS-${100 + i}`,
      checkedIn: p.checkedIn,
      escortZone: p.interviewSlot ?? "Media Lounge",
    }));
    const crisis = asArray<{ isCrisis: boolean; title: string }>(d.prCrisisHolds)[0];
    next.prCrisisHold = Boolean(crisis?.isCrisis);
    next.prCrisisReason = crisis?.title ?? "";
  } else if (deptSlug === "sponsors") {
    next.sponsorDeliverables = asArray<{
      id: string;
      sponsorName: string;
      stallZone: string;
      deliverableTitle: string;
      status: string;
      evidencePhotoUrl?: string | null;
      gstin?: string | null;
    }>(d.sponsorDeliverables).map((s) => ({
      id: s.id,
      sponsorName: s.sponsorName,
      gstin: s.gstin ?? "",
      tierAmountInr: 0,
      upiHandle: "",
      invoiceSettled: false,
      itemName: `${s.deliverableTitle} (${s.stallZone})`,
      status:
        s.status === "verified"
          ? "verified"
          : s.status === "delivered_pending_evidence"
            ? "captured"
            : "pending",
      proofCount: s.evidencePhotoUrl ? 1 : 0,
      proofPreviewUrl: s.evidencePhotoUrl ?? null,
      linkedVideoShotId: "",
    }));
  } else if (deptSlug === "legal-noc") {
    next.nocPermits = asArray<{
      id: string;
      authorityName: string;
      permitType: string;
      status: string;
      conditionsNote: string;
      offlineVaultPdfUrl?: string | null;
    }>(d.nocApplications).map((a) => ({
      id: a.id,
      authority: a.authorityName,
      title: a.permitType,
      status:
        a.status === "approved" || a.status === "approved_with_conditions"
          ? "valid"
          : a.status === "submitted"
            ? "pending"
            : "action_required",
      curfewRule: a.conditionsNote || "Standard permit rules apply",
      offlineVaultSynced: Boolean(a.offlineVaultPdfUrl),
    }));
    next.nocLegalHolds = asArray<{
      id: string;
      title: string;
      counselNotes: string;
    }>(d.legalHolds).map((h) => ({
      id: h.id,
      title: h.title,
      counselNote: h.counselNotes,
      active: true,
    }));
  } else if (deptSlug === "ticketing") {
    next.ticketingTiers = asArray<{
      id: string;
      name: string;
      priceInr: number;
      sold: number;
      capacity: number;
    }>(d.ticketingTiers);
    next.ticketingOrders = asArray<{
      id: string;
      attendeeName: string;
      tierName: string;
      amountInr: number;
      mode: string;
      status: string;
    }>(d.ticketingOrders).map((o) => ({
      id: o.id,
      orderCode: o.id.slice(0, 8).toUpperCase(),
      buyerPhoneMasked: o.attendeeName,
      tierName: o.tierName,
      qty: 1,
      amountInr: Number(o.amountInr),
      mode: o.mode === "cash" ? "cash" : o.mode === "upi" ? "upi" : "online",
      status: o.status === "refunded" ? "refunded" : "paid",
    }));
    const floats = asArray<{ capPaise: number; collectedCashPaise: number }>(d.promoterFloatCaps);
    const totalCashPaise = floats.reduce((acc, f) => acc + Number(f.collectedCashPaise || 0), 0);
    next.ticketingCashFloatInr = Math.round(totalCashPaise / 100);
    next.ticketingCashFloatCapInr = 10000;
  } else if (deptSlug === "gate-scanners") {
    next.gateDevices = asArray<{
      id: string;
      gateName: string;
      laneCode: string;
      status: string;
      scansTotal: number;
      meshPeers: number;
      updatedAt: string;
    }>(d.gateLanes).map((l) => ({
      id: l.id,
      deviceLabel: `${l.gateName} · ${l.laneCode}`,
      gateLabel: l.gateName,
      operatorName: `${l.scansTotal} scans`,
      batteryPct: 100,
      meshPeers: l.meshPeers,
      totpSeedPreview: l.status.toUpperCase(),
      lastHeartbeat: l.updatedAt,
    }));
    next.gateScans = asArray<{
      id: string;
      ticketCode: string;
      gateLabel: string;
      status: string;
      scannedAt: string;
    }>(d.gateScans).map((s) => ({
      id: s.id,
      ticketCode: s.ticketCode,
      tierLabel: "Verified Pass",
      gateLabel: s.gateLabel,
      outcome:
        s.status === "revoked"
          ? "revoked"
          : s.status === "duplicate_attempt"
            ? "duplicate"
            : "admitted",
      scannedAt: s.scannedAt,
      mode: "CLOUD",
    }));
    next.gateRevokedCodes = asArray<string>(d.gateRevokedCodes);
  }

  return next;
}

export function PortalProvider({
  eventSlug,
  children,
}: {
  eventSlug: string;
  children: ReactNode;
}) {
  const { getToken, isSignedIn } = useAuth();
  const snapshotKey = `portal:v2:${eventSlug}`;
  const [state, setState] = useState<PortalState>(() =>
    createInitialPortalState(eventSlug),
  );
  const [hydrating, setHydrating] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState<AccessDeniedState | null>(null);
  const activeDeptRef = useRef<CanonicalDepartmentSlug | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const commitState = useCallback(
    (updater: (prev: PortalState) => PortalState) => {
      setState((prev) => {
        const next = updater(prev);
        void writePortalSnapshot(snapshotKey, next);
        return next;
      });
    },
    [snapshotKey],
  );

  const runOptimistic = useCallback(
    (
      updater: (prev: PortalState) => PortalState,
      apiSpec?: {
        path: string;
        method: "POST" | "PATCH" | "DELETE";
        body: Record<string, unknown>;
        label: string;
      },
    ) => {
      const prevSnapshot = stateRef.current;
      commitState(updater);
      if (!apiSpec || prevSnapshot.dataSource !== "live_api_synced" || !isSignedIn) {
        return;
      }
      void (async () => {
        const token = await getToken().catch(() => null);
        const res = await apiMutate(apiSpec.path, apiSpec.method, apiSpec.body, {
          token,
          label: apiSpec.label,
        });
        notifyQueueUpdated();
        if (!res.ok) {
          commitState(() => prevSnapshot);
          setSyncError(res.error ?? `Could not sync ${apiSpec.label}`);
        }
      })();
    },
    [commitState, getToken, isSignedIn],
  );

  const handleForbiddenState = useCallback(
    async (token: string, reason: string) => {
      let allowedDepartments: CanonicalDepartmentSlug[] = [];
      const resolved = await apiFetch<{
        assignments?: Array<{
          eventSlug?: string;
          portalType?: string;
          deptSlug?: string | null;
        }>;
      }>("/api/v1/auth/resolve-portal", { token });
      if (resolved.data?.assignments) {
        allowedDepartments = resolved.data.assignments
          .filter((a) => !a.eventSlug || a.eventSlug === eventSlug)
          .map((a) =>
            a.deptSlug ?? (a.portalType === "gate_scanner" ? "gate-scanners" : null),
          )
          .filter((s): s is CanonicalDepartmentSlug => Boolean(s));
      }
      setState(
        createEmptyLiveState(eventSlug, {
          eventId: stateRef.current.eventId,
          eventTitle: stateRef.current.eventTitle,
          venueName: stateRef.current.venueName,
          assignedDepartments: allowedDepartments,
        }),
      );
      setSyncError(null);
      setAccessDenied({ reason, allowedDepartments });
    },
    [eventSlug],
  );

  const loadDepartmentWorkspace = useCallback(
    async (deptSlug: CanonicalDepartmentSlug) => {
      activeDeptRef.current = deptSlug;
      if (!isSignedIn) {
        setAccessDenied(null);
        return;
      }
      const token = await getToken().catch(() => null);
      if (!token) return;
      const res = await apiFetch<WorkspaceApiPayload>(
        `/api/v1/events/${eventSlug}/departments/${deptSlug}/workspace`,
        { token },
      );
      if (res.data) {
        setAccessDenied(null);
        setSyncError(null);
        commitState((prev) => mergeWorkspaceIntoState(prev, deptSlug, res.data!));
      } else if (res.statusCode === 403 || res.code === "NOT_INVITED") {
        await handleForbiddenState(
          token,
          res.error ?? "This Google account is not assigned to this department.",
        );
      } else if (res.error) {
        setSyncError(res.error);
      }
    },
    [commitState, eventSlug, getToken, handleForbiddenState, isSignedIn],
  );

  const refreshFromServer = useCallback(
    async (deptSlug?: CanonicalDepartmentSlug) => {
      setSyncError(null);
      try {
        const pubRes = await apiFetch<{
          id: string;
          slug: string;
          title: string;
          venueName?: string;
        }>(`/api/v1/events/${eventSlug}`);

        if (pubRes.data?.id) {
          commitState((prev) => ({
            ...prev,
            eventId: pubRes.data!.id,
            eventTitle: pubRes.data!.title || prev.eventTitle,
            venueName: pubRes.data!.venueName || prev.venueName,
          }));
        }

        if (isSignedIn) {
          const token = await getToken().catch(() => null);
          if (token) {
            await flushOfflineMutations(token);
            notifyQueueUpdated();

            const targetDept = deptSlug ?? activeDeptRef.current;
            if (targetDept) {
              await loadDepartmentWorkspace(targetDept);
              return;
            }

            const myWorkRes = await apiFetch<MyWorkSummary>(
              `/api/v1/events/${eventSlug}/my-work`,
              { token },
            );
            if (myWorkRes.statusCode === 403 || myWorkRes.code === "NOT_INVITED") {
              await handleForbiddenState(
                token,
                myWorkRes.error ??
                  "This Google account is not assigned to this event yet.",
              );
              return;
            }
            if (myWorkRes.data) {
              setAccessDenied(null);
              const summary = myWorkRes.data;
              commitState((prev) => {
                const base =
                  prev.dataSource === "live_api_synced" && prev.eventId === summary.eventId
                    ? prev
                    : createEmptyLiveState(summary.eventSlug, {
                        eventId: summary.eventId,
                        eventTitle: summary.eventTitle,
                        venueName: prev.venueName,
                      });
                return {
                  ...base,
                  eventId: summary.eventId,
                  eventTitle: summary.eventTitle,
                  role: summary.role,
                  dataSource: "live_api_synced",
                  assignedDepartments: summary.assignedDepartments,
                  shifts: summary.activeShift
                    ? [
                        {
                          shiftId: summary.activeShift.shiftId,
                          deptSlug: summary.activeShift.deptSlug,
                          deptName: summary.activeShift.deptName,
                          shiftLabel: "Active Shift",
                          crewName: "You",
                          zoneLabel: summary.activeShift.zoneLabel,
                          startsAt: summary.activeShift.startsAt,
                          endsAt: summary.activeShift.endsAt,
                          supervisorName: summary.activeShift.supervisorName,
                          supervisorPhone: summary.activeShift.supervisorPhone,
                          checkedInAt: summary.activeShift.checkedInAt,
                          checkedOutAt: null,
                        },
                      ]
                    : [],
                  announcements: summary.unacknowledgedAnnouncements.map((a) => ({
                    id: a.id,
                    deptSlug: a.deptSlug,
                    title: a.title,
                    body: a.body,
                    severity: a.severity,
                    requiresAck: true,
                    acknowledged: false,
                    createdAt: a.createdAt,
                  })),
                  tasks: summary.activeTasks.map((t) => ({
                    id: t.id,
                    deptSlug: t.deptSlug,
                    title: t.title,
                    priority: t.priority,
                    status: t.status,
                    zoneLabel: t.zoneLabel ?? "",
                    ownerName: "You",
                    ownerPhone: "",
                    dueAt: t.dueAt ?? "",
                  })),
                };
              });
            }
          }
        } else {
          setAccessDenied(null);
        }
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : "Could not reach backend API",
        );
      }
    },
    [commitState, eventSlug, getToken, handleForbiddenState, isSignedIn, loadDepartmentWorkspace],
  );

  useEffect(() => {
    let active = true;
    async function hydrate() {
      const cached = await readPortalSnapshot<PortalState>(snapshotKey);
      if (active && cached && cached.eventSlug === eventSlug) {
        setState(cached);
      }
      if (active) setHydrating(false);
      void refreshFromServer();
    }
    void hydrate();
    return () => {
      active = false;
    };
  }, [eventSlug, refreshFromServer, snapshotKey]);

  const actions = useMemo<PortalContextValue>(
    () => ({
      state,
      hydrating,
      syncError,
      accessDenied,
      setPreviewRole: (role) => commitState((prev) => ({ ...prev, role })),
      refreshFromServer,
      loadDepartmentWorkspace,
      resetLocalVault: () => {
        const fresh = createInitialPortalState(eventSlug);
        setState(fresh);
        void writePortalSnapshot(snapshotKey, fresh);
      },
      toggleShiftAttendance: (shiftId, method = "manual") => {
        const currentShift = stateRef.current.shifts.find((s) => s.shiftId === shiftId);
        const isCheckingOut = Boolean(currentShift?.checkedInAt && !currentShift.checkedOutAt);
        const stamp = new Date().toISOString();
        runOptimistic(
          (prev) => ({
            ...prev,
            shifts: prev.shifts.map((s) =>
              s.shiftId === shiftId
                ? isCheckingOut
                  ? { ...s, checkedOutAt: stamp }
                  : { ...s, checkedInAt: stamp, checkedOutAt: null }
                : s,
            ),
          }),
          currentShift && UUID_RE.test(shiftId)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/${currentShift.deptSlug}/shifts/${shiftId}/attendance`,
                method: "POST",
                body: { action: isCheckingOut ? "check_out" : "check_in", method },
                label: isCheckingOut ? "Shift Check-Out" : "Shift Check-In",
              }
            : undefined,
        );
      },
      createTask: (input) => {
        const id = nextId("task");
        runOptimistic(
          (prev) => ({
            ...prev,
            tasks: [
              {
                id,
                deptSlug: input.deptSlug,
                title: input.title,
                priority: input.priority,
                status: "todo",
                zoneLabel: input.zoneLabel,
                ownerName: input.ownerName,
                ownerPhone: input.ownerPhone ?? "+919800112233",
                dueAt: input.dueAt ?? "20:00 IST",
              },
              ...prev.tasks,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/${input.deptSlug}/tasks`,
            method: "POST",
            body: {
              title: input.title,
              priority: input.priority,
              zoneLabel: input.zoneLabel,
            },
            label: `Task: ${input.title}`,
          },
        );
        return id;
      },
      updateTaskStatus: (taskId, status) => {
        const found = stateRef.current.tasks.find((t) => t.id === taskId);
        runOptimistic(
          (prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
          }),
          found && UUID_RE.test(taskId)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/${found.deptSlug}/tasks/${taskId}`,
                method: "PATCH",
                body: { status },
                label: `Task Status -> ${status}`,
              }
            : undefined,
        );
      },
      sendChatMessage: (deptSlug, senderName, body) => {
        runOptimistic(
          (prev) => ({
            ...prev,
            messages: [
              ...prev.messages,
              {
                id: nextId("msg"),
                deptSlug,
                senderName,
                senderRole: prev.role,
                body,
                createdAt: nowIstTime(),
                convertedTaskId: null,
              },
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/${deptSlug}/messages`,
            method: "POST",
            body: { body },
            label: "Dept Chat Message",
          },
        );
      },
      convertMessageToTask: (msgId, deptSlug, ownerName) => {
        const msg = stateRef.current.messages.find((m) => m.id === msgId);
        if (!msg) return;
        const taskId = nextId("task");
        runOptimistic(
          (prev) => ({
            ...prev,
            tasks: [
              {
                id: taskId,
                deptSlug,
                title: msg.body.slice(0, 72),
                priority: "high",
                status: "todo",
                zoneLabel: "Field Report",
                ownerName,
                ownerPhone: "+919800112233",
                dueAt: "In 20 min",
              },
              ...prev.tasks,
            ],
            messages: prev.messages.map((m) =>
              m.id === msgId ? { ...m, convertedTaskId: taskId } : m,
            ),
          }),
          UUID_RE.test(msgId)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/${deptSlug}/messages/${msgId}/convert-to-task`,
                method: "POST",
                body: { title: msg.body.slice(0, 72), priority: "high", zoneLabel: "Field Report" },
                label: "Convert Chat to Task",
              }
            : undefined,
        );
      },
      acknowledgeAnnouncement: (announcementId) => {
        const ann = stateRef.current.announcements.find((a) => a.id === announcementId);
        runOptimistic(
          (prev) => ({
            ...prev,
            announcements: prev.announcements.map((a) =>
              a.id === announcementId ? { ...a, acknowledged: true } : a,
            ),
          }),
          ann && UUID_RE.test(announcementId)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/${ann.deptSlug}/announcements/${announcementId}/acknowledge`,
                method: "POST",
                body: {},
                label: "Ack Announcement",
              }
            : undefined,
        );
      },
      postAnnouncement: (input) => {
        runOptimistic(
          (prev) => ({
            ...prev,
            announcements: [
              {
                id: nextId("ann"),
                deptSlug: input.deptSlug,
                title: input.title,
                body: input.body,
                severity: input.severity,
                requiresAck: true,
                acknowledged: false,
                createdAt: nowIstTime(),
              },
              ...prev.announcements,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/${input.deptSlug}/announcements`,
            method: "POST",
            body: { title: input.title, body: input.body, severity: input.severity, requiresAck: true },
            label: "Dept Announcement",
          },
        );
      },
      submitHandover: (input) => {
        const pendingTasksCount = stateRef.current.tasks.filter(
          (t) => t.deptSlug === input.deptSlug && t.status !== "done",
        ).length;
        const openIssuesCount = stateRef.current.pings.filter(
          (p) => p.toDeptSlug === input.deptSlug && p.status !== "resolved",
        ).length;
        runOptimistic(
          (prev) => ({
            ...prev,
            handovers: [
              {
                id: nextId("ho"),
                deptSlug: input.deptSlug,
                outgoingShift: input.outgoingShift,
                incomingShift: input.incomingShift,
                outgoingLead: "Shift Lead",
                summary: input.summary,
                openIssuesCount,
                pendingTasksCount,
                acknowledged: false,
                acknowledgedBy: null,
                createdAt: nowIstTime(),
              },
              ...prev.handovers,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/${input.deptSlug}/handovers`,
            method: "POST",
            body: {
              outgoingShiftLabel: input.outgoingShift,
              incomingShiftLabel: input.incomingShift,
              summary: input.summary,
              openIssuesCount,
              pendingTasksCount,
            },
            label: "Shift Handover",
          },
        );
      },
      acknowledgeHandover: (handoverId) => {
        commitState((prev) => ({
          ...prev,
          handovers: prev.handovers.map((h) =>
            h.id === handoverId
              ? { ...h, acknowledged: true, acknowledgedBy: "Incoming Lead" }
              : h,
          ),
        }));
      },
      inviteRosterMember: (input) => {
        commitState((prev) => ({
          ...prev,
          roster: [
            ...prev.roster,
            {
              id: nextId("ros"),
              deptSlug: input.deptSlug,
              fullName: input.fullName,
              role: input.role,
              shiftLabel: input.shiftLabel,
              zoneLabel: input.zoneLabel,
              phone: input.phone,
              email: `${input.fullName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@tick8s.in`,
            },
          ],
        }));
      },
      sendCrossDeptPing: (input) => {
        runOptimistic(
          (prev) => ({
            ...prev,
            pings: [
              {
                id: nextId("ping"),
                ...input,
                status: "open",
                createdAt: nowIstTime(),
              },
              ...prev.pings,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/pings`,
            method: "POST",
            body: input,
            label: `Ping -> ${input.toDeptSlug}`,
          },
        );
      },
      updatePingStatus: (pingId, status) => {
        runOptimistic(
          (prev) => ({
            ...prev,
            pings: prev.pings.map((p) => (p.id === pingId ? { ...p, status } : p)),
          }),
          UUID_RE.test(pingId)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/pings/${pingId}`,
                method: "PATCH",
                body: { status },
                label: `Ping ${status}`,
              }
            : undefined,
        );
      },
      logMedicalIncident: (input) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            medicalIncidents: [
              {
                id: nextId("med-inc"),
                ...input,
                status: input.ambulanceDispatched ? "hospital_referred" : "active",
                openedAtMs: Date.now(),
                responderName: "Duty Paramedic",
              },
              ...prev.medicalIncidents,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/medical/medical/incidents`,
            method: "POST",
            body: {
              stationLabel: input.zone,
              severity: input.severity === "P1" ? "critical" : input.severity === "P2" ? "moderate" : "minor",
              quickTag: input.severity,
              notes: input.summary,
            },
            label: "Medical Incident",
          },
        ),
      updateMedicalIncidentStatus: (id, status) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            medicalIncidents: prev.medicalIncidents.map((i) =>
              i.id === id ? { ...i, status } : i,
            ),
          }),
          UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/medical/medical/incidents/${id}`,
                method: "PATCH",
                body: {
                  status:
                    status === "hospital_referred"
                      ? "hospital_transfer"
                      : status === "stabilized"
                        ? "discharged"
                        : "treating",
                },
                label: "Update Medical Incident",
              }
            : undefined,
        ),
      requestMedicalRestock: (stockId) => {
        const stock = stateRef.current.medicalStock.find((s) => s.id === stockId);
        runOptimistic(
          (prev) => ({
            ...prev,
            medicalStock: prev.medicalStock.map((s) =>
              s.id === stockId ? { ...s, restockRequested: true } : s,
            ),
            pings: stock
              ? [
                  {
                    id: nextId("ping"),
                    fromDeptSlug: "medical",
                    toDeptSlug: "logistics",
                    category: "Supply Restock",
                    priority: "urgent",
                    zoneLabel: stock.station,
                    title: `Restock needed: ${stock.itemName}`,
                    summary: `Current qty ${stock.qty} below threshold ${stock.minThreshold}.`,
                    status: "open",
                    createdAt: nowIstTime(),
                  },
                  ...prev.pings,
                ]
              : prev.pings,
          }),
          stock
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/medical/medical/stock/restock`,
                method: "POST",
                body: {
                  stationLabel: stock.station,
                  itemName: stock.itemName,
                  deltaQty: Math.max(10, stock.minThreshold),
                },
                label: `Restock ${stock.itemName}`,
              }
            : undefined,
        );
      },
      logSecurityIncident: (input) =>
        commitState((prev) => ({
          ...prev,
          securityIncidents: [
            {
              id: nextId("sec-inc"),
              code: `SEC-${String(prev.securityIncidents.length + 10)}`,
              ...input,
              status: "open",
              createdAt: nowIstTime(),
            },
            ...prev.securityIncidents,
          ],
        })),
      cycleSecurityIncident: (id) =>
        commitState((prev) => ({
          ...prev,
          securityIncidents: prev.securityIncidents.map((item) => {
            if (item.id !== id) return item;
            const next =
              item.status === "open"
                ? "dispatched"
                : item.status === "dispatched"
                  ? "resolved"
                  : "open";
            return { ...item, status: next };
          }),
        })),
      addSecuritySensitiveCase: (input) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            securitySensitiveCases: [
              {
                id: nextId("conf"),
                code: `CONF-0${prev.securitySensitiveCases.length + 1}`,
                ...input,
                restrictedTo: "Leader & Co-Leader Only",
                openedAt: nowIstTime(),
              },
              ...prev.securitySensitiveCases,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/security/security/sensitive-cases`,
            method: "POST",
            body: { caseType: "witness_statement", summary: `[${input.zone}] ${input.actionSummary}` },
            label: "Sensitive Case Log",
          },
        ),
      banAttendeeTicket: (ticketCode, reason) => {
        const cleanCode = ticketCode.trim().toUpperCase();
        runOptimistic(
          (prev) => ({
            ...prev,
            securityBans: [
              {
                id: nextId("ban"),
                ticketCode: cleanCode,
                reason,
                revokedByRole: prev.role,
                createdAt: nowIstTime(),
              },
              ...prev.securityBans,
            ],
            gateRevokedCodes: prev.gateRevokedCodes.includes(cleanCode)
              ? prev.gateRevokedCodes
              : [cleanCode, ...prev.gateRevokedCodes],
            gateExceptions: [
              {
                id: nextId("exc"),
                ticketCode: cleanCode,
                gateLabel: "All Gates (BLE Sync)",
                reason: `Security revocation: ${reason}`,
                status: "denied",
                resolvedBy: "Security Command",
              },
              ...prev.gateExceptions,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/security/security/bans`,
            method: "POST",
            body: { ticketCode: cleanCode, reason },
            label: `Revoke ${cleanCode}`,
          },
        );
      },
      adjustSecurityZone: (id, delta, nextStatus) => {
        const zone = stateRef.current.securityZones.find((z) => z.id === id);
        const nextCount = zone ? Math.max(0, zone.headcount + delta) : 0;
        const resolvedStatus = nextStatus ?? zone?.status ?? "normal";
        runOptimistic(
          (prev) => ({
            ...prev,
            securityZones: prev.securityZones.map((z) =>
              z.id === id
                ? {
                    ...z,
                    headcount: Math.max(0, z.headcount + delta),
                    status: nextStatus ?? z.status,
                  }
                : z,
            ),
          }),
          zone
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/security/security/zones`,
                method: "PATCH",
                body: {
                  zoneName: zone.zone,
                  deployedCount: nextCount,
                  requiredCount: zone.capacity,
                  status:
                    resolvedStatus === "evacuate"
                      ? "surge"
                      : resolvedStatus === "hold_entry"
                        ? "watch"
                        : "clear",
                },
                label: `Security Zone ${zone.zone}`,
              }
            : undefined,
        );
      },
      logTechIssue: (input) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            techAssets: [
              {
                id: nextId("tech"),
                ...input,
                batteryPct: 100,
                status: "offline",
              },
              ...prev.techAssets,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/tech/tech/assets`,
            method: "POST",
            body: {
              assetCode: input.serial,
              name: input.title,
              category: input.priority,
              zoneLabel: input.zone,
              status: "faulty",
            },
            label: `Tech Asset ${input.serial}`,
          },
        ),
      claimTechAsset: (id) => {
        const asset = stateRef.current.techAssets.find((a) => a.id === id);
        const nextStatus = asset?.status === "online" ? "issued" : "available";
        runOptimistic(
          (prev) => ({
            ...prev,
            techAssets: prev.techAssets.map((a) =>
              a.id === id
                ? {
                    ...a,
                    status: a.status === "online" ? "investigating" : "online",
                    ownerName: a.status === "online" ? "Assigned Technician" : null,
                  }
                : a,
            ),
          }),
          asset && UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/tech/tech/assets/${id}`,
                method: "PATCH",
                body: { status: nextStatus },
                label: `Claim Tech Asset ${asset.serial}`,
              }
            : undefined,
        );
      },
      toggleTechChecklist: (id) =>
        commitState((prev) => ({
          ...prev,
          techChecklist: prev.techChecklist.map((c) =>
            c.id === id ? { ...c, verified: !c.verified } : c,
          ),
        })),
      transferTechCustody: (id, holderName, zone) =>
        commitState((prev) => ({
          ...prev,
          techCustody: prev.techCustody.map((c) =>
            c.id === id ? { ...c, holderName, zone, status: "issued" } : c,
          ),
        })),
      createLogisticsDispatch: (input) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            logisticsDispatches: [
              {
                id: nextId("log"),
                code: `REQ-0${prev.logisticsDispatches.length + 22}`,
                ...input,
                status: "requested",
                runnerName: null,
              },
              ...prev.logisticsDispatches,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/logistics/logistics/ledger`,
            method: "POST",
            body: {
              skuCode: `REQ-${Date.now().toString().slice(-4)}`,
              itemName: input.itemSummary,
              warehouseLabel: input.fromZone,
              deltaAvailable: -1,
              deltaReserved: 1,
              reason: `Dispatch to ${input.toZone}`,
            },
            label: "Logistics Dispatch",
          },
        ),
      advanceLogisticsDispatch: (id, runnerName) =>
        commitState((prev) => ({
          ...prev,
          logisticsDispatches: prev.logisticsDispatches.map((d) => {
            if (d.id !== id) return d;
            if (d.status === "requested") {
              return {
                ...d,
                status: "dispatched",
                runnerName: runnerName ?? "Runner Vikas",
              };
            }
            return { ...d, status: "delivered" };
          }),
        })),
      reserveLogisticsStock: (id) =>
        commitState((prev) => ({
          ...prev,
          logisticsStock: prev.logisticsStock.map((s) =>
            s.id === id && s.qtyAvailable > 0
              ? {
                  ...s,
                  qtyAvailable: s.qtyAvailable - 1,
                  status: s.qtyAvailable - 1 <= 10 ? "low" : "ok",
                }
              : s,
          ),
        })),
      verifyFleetPod: (id, enteredOtp, photoPreview) => {
        const trip = stateRef.current.logisticsFleet.find((f) => f.id === id);
        if (!trip || enteredOtp.trim() !== trip.podOtpRequired) return false;
        runOptimistic(
          (prev) => ({
            ...prev,
            logisticsFleet: prev.logisticsFleet.map((f) =>
              f.id === id
                ? { ...f, podVerified: true, podPhotoPreview: photoPreview ?? f.podPhotoPreview }
                : f,
            ),
          }),
          UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/logistics/logistics/trips/${id}`,
                method: "PATCH",
                body: { status: "delivered_pod" },
                label: "Fleet Delivery Verification",
              }
            : undefined,
        );
        return true;
      },
      logSanitationRound: (id, photoPreview) => {
        const zone = stateRef.current.sanitationZones.find((z) => z.id === id);
        runOptimistic(
          (prev) => ({
            ...prev,
            sanitationZones: prev.sanitationZones.map((z) =>
              z.id === id
                ? {
                    ...z,
                    lastCleanAtMs: Date.now(),
                    biohazardAlert: false,
                    lastPhotoPreview: photoPreview ?? z.lastPhotoPreview,
                  }
                : z,
            ),
          }),
          zone
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/sanitation-post-event/sanitation/rounds`,
                method: "POST",
                body: {
                  zoneCode: zone.zone.slice(0, 24).toUpperCase().replace(/[^A-Z0-9]+/g, "-"),
                  zoneName: zone.zone,
                  binFillLevel: "normal",
                },
                label: `Sanitation Round (${zone.zone})`,
              }
            : undefined,
        );
      },
      dispatchSanitationHauler: (binId) =>
        commitState((prev) => ({
          ...prev,
          sanitationBins: prev.sanitationBins.map((b) =>
            b.id === binId ? { ...b, fillPct: 12, haulerDispatched: true } : b,
          ),
        })),
      toggleSanitationStrikeCheck: (key) => {
        const nextVal = !stateRef.current.sanitationStrike[key];
        runOptimistic(
          (prev) => ({
            ...prev,
            sanitationStrike: {
              ...prev.sanitationStrike,
              [key]: nextVal,
            },
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/sanitation-post-event/sanitation/handover`,
            method: "PATCH",
            body:
              key === "siteWalkPassed"
                ? { securityCrowdCleared: nextVal }
                : { stagePowerIsolated: nextVal },
            label: "Sanitation Strike Check",
          },
        );
      },
      markSanitationDepositExported: () =>
        runOptimistic(
          (prev) => ({
            ...prev,
            sanitationStrike: {
              ...prev.sanitationStrike,
              depositHandoverExportedAt: nowIstTime(),
            },
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/sanitation-post-event/sanitation/handover`,
            method: "PATCH",
            body: { landlordSignedOff: true },
            label: "Venue Handover Report",
          },
        ),
      advanceStageCue: (id) => {
        const cue = stateRef.current.stageCues.find((c) => c.id === id);
        const nextStatus =
          cue?.status === "standby" ? "called" : "executed";
        runOptimistic(
          (prev) => ({
            ...prev,
            stageCues: prev.stageCues.map((c) =>
              c.id === id ? { ...c, status: nextStatus } : c,
            ),
          }),
          cue && UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/stage/stage/cues/${id}`,
                method: "PATCH",
                body: { status: nextStatus },
                label: `Stage Cue ${cue.title}`,
              }
            : undefined,
        );
      },
      toggleStageHold: (active, reason) => {
        const firstCue = stateRef.current.stageCues[0];
        runOptimistic(
          (prev) => ({
            ...prev,
            stageHoldActive: active,
            stageHoldReason: active ? reason : "",
          }),
          firstCue && UUID_RE.test(firstCue.id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/stage/stage/cues/${firstCue.id}`,
                method: "PATCH",
                body: { isHoldActive: active, notes: active ? reason : "" },
                label: active ? "Stage Safety Hold" : "Resume Stage Show",
              }
            : undefined,
        );
      },
      moveStageChangeover: (id, column) =>
        commitState((prev) => ({
          ...prev,
          stageChangeover: prev.stageChangeover.map((c) =>
            c.id === id ? { ...c, column } : c,
          ),
        })),
      addStageChangeoverFault: (label, ownerName) =>
        commitState((prev) => ({
          ...prev,
          stageChangeover: [
            {
              id: nextId("co"),
              label,
              ownerName,
              zone: "Main Stage",
              column: "on_stage",
              criticalFault: true,
            },
            ...prev.stageChangeover,
          ],
        })),
      advanceArtistStatus: (id) => {
        const artist = stateRef.current.artists.find((a) => a.id === id);
        const order: Array<NonNullable<typeof artist>["arrivalStatus"]> = [
          "en_route",
          "hotel_ready",
          "greenroom",
          "on_stage",
          "completed",
        ];
        const idx = artist ? order.indexOf(artist.arrivalStatus) : 0;
        const nextStatus = order[Math.min(order.length - 1, idx + 1)] ?? "completed";
        const dbStatus =
          nextStatus === "on_stage" || nextStatus === "completed"
            ? "on_stage"
            : nextStatus === "greenroom" || nextStatus === "hotel_ready"
              ? "in_green_room"
              : "en_route";
        runOptimistic(
          (prev) => ({
            ...prev,
            artists: prev.artists.map((a) =>
              a.id === id ? { ...a, arrivalStatus: nextStatus } : a,
            ),
          }),
          artist && UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/artist-management/artists/${id}`,
                method: "PATCH",
                body: { status: dbStatus },
                label: `Artist Status (${artist.artistName})`,
              }
            : undefined,
        );
      },
      settleArtistMilestone: (artistId, milestoneId) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            artists: prev.artists.map((a) =>
              a.id === artistId
                ? {
                    ...a,
                    milestones: a.milestones.map((m) =>
                      m.id === milestoneId ? { ...m, status: "settled" } : m,
                    ),
                  }
                : a,
            ),
          }),
          UUID_RE.test(milestoneId)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/artist-management/artists/milestones/${milestoneId}`,
                method: "PATCH",
                body: { status: "paid" },
                label: "Artist Fee Settlement",
              }
            : undefined,
        ),
      advanceHospitalityArrival: (id) => {
        const guest = stateRef.current.hospitalityArrivals.find((g) => g.id === id);
        const seq: Array<"expected" | "landed" | "at_desk" | "checked_in"> = [
          "expected",
          "landed",
          "at_desk",
          "checked_in",
        ];
        const nextStatus =
          (guest ? seq[Math.min(seq.length - 1, seq.indexOf(guest.status) + 1)] : undefined) ??
          "checked_in";
        runOptimistic(
          (prev) => ({
            ...prev,
            hospitalityArrivals: prev.hospitalityArrivals.map((g) =>
              g.id === id ? { ...g, status: nextStatus } : g,
            ),
          }),
          guest && UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/hospitality/hospitality/arrivals/${id}`,
                method: "PATCH",
                body: { status: nextStatus },
                label: `Guest Arrival (${guest.guestName})`,
              }
            : undefined,
        );
      },
      revealHospitalityPhone: (id) =>
        commitState((prev) => ({
          ...prev,
          hospitalityArrivals: prev.hospitalityArrivals.map((g) =>
            g.id === id ? { ...g, phoneRevealedBy: `${prev.role} (${nowIstTime()})` } : g,
          ),
        })),
      assignHospitalityRoom: (roomId, guestName, allocationState) =>
        commitState((prev) => ({
          ...prev,
          hospitalityRooms: prev.hospitalityRooms.map((r) =>
            r.id === roomId
              ? { ...r, assignedGuest: guestName, allocationState }
              : r,
          ),
        })),
      logHospitalityRequest: (input) =>
        commitState((prev) => ({
          ...prev,
          hospitalityRequests: [
            { id: nextId("hr"), ...input, status: "open" },
            ...prev.hospitalityRequests,
          ],
        })),
      advanceHospitalityRequest: (id) =>
        commitState((prev) => ({
          ...prev,
          hospitalityRequests: prev.hospitalityRequests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: r.status === "open" ? "dispatched" : "fulfilled",
                }
              : r,
          ),
        })),
      moveCreativeBrief: (id, stage) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            creativeBriefs: prev.creativeBriefs.map((b) =>
              b.id === id ? { ...b, stage, updatedAt: nowIstTime() } : b,
            ),
          }),
          UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/design-creative/creative/deliverables/${id}`,
                method: "PATCH",
                body: { status: stage },
                label: `Design Stage -> ${stage}`,
              }
            : undefined,
        ),
      addCreativeBrief: (title, format) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            creativeBriefs: [
              {
                id: nextId("cb"),
                title,
                format,
                stage: "brief",
                ownerName: "Design Lead",
                updatedAt: nowIstTime(),
              },
              ...prev.creativeBriefs,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/design-creative/creative/deliverables`,
            method: "POST",
            body: { title, formatPreset: format, status: "brief" },
            label: `Creative Brief: ${title}`,
          },
        ),
      saveCreativeExportToVault: (asset) =>
        commitState((prev) => ({
          ...prev,
          creativeVault: [{ id: nextId("cv"), ...asset }, ...prev.creativeVault],
        })),
      captureSponsorProof: (id, previewDataUrl) =>
        runOptimistic(
          (prev) => {
            const item = prev.sponsorDeliverables.find((s) => s.id === id);
            return {
              ...prev,
              sponsorDeliverables: prev.sponsorDeliverables.map((s) =>
                s.id === id
                  ? {
                      ...s,
                      status: "verified",
                      proofCount: s.proofCount + 1,
                      proofPreviewUrl: previewDataUrl,
                    }
                  : s,
              ),
              mediaShots: item
                ? prev.mediaShots.map((sh) =>
                    sh.id === item.linkedVideoShotId
                      ? { ...sh, status: "uploaded" }
                      : sh,
                  )
                : prev.mediaShots,
            };
          },
          UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/sponsors/sponsors/deliverables/${id}`,
                method: "PATCH",
                body: { status: "delivered_pending_evidence" },
                label: "Sponsor Proof",
              }
            : undefined,
        ),
      markSponsorSettled: (id) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            sponsorDeliverables: prev.sponsorDeliverables.map((s) =>
              s.id === id ? { ...s, invoiceSettled: true } : s,
            ),
          }),
          UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/sponsors/sponsors/deliverables/${id}`,
                method: "PATCH",
                body: { status: "verified" },
                label: "Verify Sponsor Deliverable",
              }
            : undefined,
        ),
      addMediaAsset: (title, tag, previewDataUrl) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            mediaAssets: [
              {
                id: nextId("vid"),
                title,
                photographer: "Field Camera Crew",
                tag,
                consentObtained: tag !== "Needs Consent",
                takedownRequested: false,
                capturedAt: nowIstTime(),
                previewDataUrl,
              },
              ...prev.mediaAssets,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/videography-photography/media/assets`,
            method: "POST",
            body: {
              title,
              proxyUrl: previewDataUrl.slice(0, 2000),
              clearance:
                tag === "Press-Cleared"
                  ? "press_cleared"
                  : tag === "Sponsor-Cleared"
                    ? "sponsor_cleared"
                    : tag === "Needs Consent"
                      ? "needs_consent"
                      : "shortlisted",
              exifGpsStripped: true,
            },
            label: `Media Upload: ${title}`,
          },
        ),
      toggleMediaConsent: (id) => {
        const asset = stateRef.current.mediaAssets.find((a) => a.id === id);
        const nextConsent = asset ? !asset.consentObtained : true;
        runOptimistic(
          (prev) => ({
            ...prev,
            mediaAssets: prev.mediaAssets.map((a) =>
              a.id === id
                ? {
                    ...a,
                    consentObtained: !a.consentObtained,
                    tag: !a.consentObtained ? "Press-Cleared" : "Needs Consent",
                  }
                : a,
            ),
          }),
          asset && UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/videography-photography/media/assets/${id}`,
                method: "PATCH",
                body: { clearance: nextConsent ? "press_cleared" : "needs_consent" },
                label: "Media Consent Update",
              }
            : undefined,
        );
      },
      updateShotStatus: (id, status) =>
        commitState((prev) => ({
          ...prev,
          mediaShots: prev.mediaShots.map((s) =>
            s.id === id ? { ...s, status } : s,
          ),
        })),
      checkInPressMember: (id) => {
        const item = stateRef.current.pressAccreditations.find((p) => p.id === id);
        const nextChecked = item ? !item.checkedIn : true;
        runOptimistic(
          (prev) => ({
            ...prev,
            pressAccreditations: prev.pressAccreditations.map((p) =>
              p.id === id ? { ...p, checkedIn: !p.checkedIn } : p,
            ),
          }),
          item && UUID_RE.test(id)
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/media-pr/pr/accreditations/${id}`,
                method: "PATCH",
                body: { checkedIn: nextChecked },
                label: "Press Check-In",
              }
            : undefined,
        );
      },
      addPressAccreditation: (journalistName, outlet, escortZone) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            pressAccreditations: [
              {
                id: nextId("pr"),
                journalistName,
                outlet,
                badgeCode: `PRESS-${130 + prev.pressAccreditations.length}`,
                checkedIn: true,
                escortZone,
              },
              ...prev.pressAccreditations,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/media-pr/pr/accreditations`,
            method: "POST",
            body: { journalistName, outletName: outlet, interviewSlot: escortZone },
            label: `Add Press Pass (${journalistName})`,
          },
        ),
      advancePressPostStatus: (id) =>
        commitState((prev) => ({
          ...prev,
          pressPosts: prev.pressPosts.map((post) => {
            if (post.id !== id) return post;
            const seq: PressPostItem["status"][] = [
              "draft",
              "in_review",
              "approved",
              "scheduled",
              "published",
            ];
            const next =
              seq[Math.min(seq.length - 1, seq.indexOf(post.status) + 1)] ??
              "published";
            return { ...post, status: next };
          }),
        })),
      togglePrCrisisHold: (active, reason) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            prCrisisHold: active,
            prCrisisReason: active ? reason : "",
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/media-pr/pr/crisis-holds`,
            method: "POST",
            body: {
              title: reason || "PR Media Hold",
              statementDraft: reason || "Awaiting official organizer statement.",
              isCrisis: active,
            },
            label: active ? "Enable PR Hold" : "Lift PR Hold",
          },
        ),
      updateNocGstin: (gstin) =>
        commitState((prev) => ({ ...prev, nocGstinInput: gstin })),
      logNocInspectionFinding: (authority, finding, severity, dept) => {
        const taskId = nextId("task");
        runOptimistic(
          (prev) => ({
            ...prev,
            nocInspections: [
              {
                id: nextId("ins"),
                inspectorAuthority: authority,
                finding,
                severity,
                linkedTaskDept: dept,
                loggedAt: nowIstTime(),
              },
              ...prev.nocInspections,
            ],
            tasks: [
              {
                id: taskId,
                deptSlug: dept,
                title: `[NOC Finding] ${finding.slice(0, 64)}`,
                priority: severity === "major" ? "critical" : "high",
                status: "todo",
                zoneLabel: "Compliance Action",
                ownerName: "Department Lead",
                ownerPhone: "+919801445566",
                dueAt: "Immediate",
              },
              ...prev.tasks,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/legal-noc/legal/noc`,
            method: "POST",
            body: {
              authorityName: authority,
              permitType: `${dept} inspection`,
              status: severity === "major" ? "approved_with_conditions" : "submitted",
              conditionsNote: finding,
            },
            label: "NOC Inspection Log",
          },
        );
      },
      toggleLegalHold: (id) =>
        commitState((prev) => ({
          ...prev,
          nocLegalHolds: prev.nocLegalHolds.map((h) =>
            h.id === id ? { ...h, active: !h.active } : h,
          ),
        })),
      issueBoxOfficeSale: (tierId, qty, mode) => {
        const tier = stateRef.current.ticketingTiers.find((t) => t.id === tierId);
        if (!tier) return { ok: false, error: "Selected tier not found." };
        const amount = tier.priceInr * qty;
        if (
          mode === "cash" &&
          stateRef.current.ticketingCashFloatInr + amount >
            stateRef.current.ticketingCashFloatCapInr
        ) {
          return {
            ok: false,
            error: `Cash cap INR ${stateRef.current.ticketingCashFloatCapInr.toLocaleString("en-IN")} exceeded. Switch to Dynamic UPI QR.`,
          };
        }
        if (tier.sold + qty > tier.capacity) {
          return { ok: false, error: "Tier capacity reached." };
        }
        runOptimistic(
          (prev) => ({
            ...prev,
            ticketingTiers: prev.ticketingTiers.map((t) =>
              t.id === tierId ? { ...t, sold: t.sold + qty } : t,
            ),
            ticketingCashFloatInr:
              mode === "cash"
                ? prev.ticketingCashFloatInr + amount
                : prev.ticketingCashFloatInr,
            ticketingOrders: [
              {
                id: nextId("ord"),
                orderCode: `ORD-${Math.floor(8900 + Math.random() * 999)}`,
                buyerPhoneMasked: "Walk-Up Counter",
                tierName: tier.name,
                qty,
                amountInr: amount,
                mode,
                status: "paid",
              },
              ...prev.ticketingOrders,
            ],
          }),
          mode === "cash"
            ? {
                path: `/api/v1/events/${stateRef.current.eventId}/departments/ticketing/ticketing/cash-float`,
                method: "POST",
                body: { amountDeltaPaise: Math.round(amount * 100), resetFloat: false },
                label: `Cash Sale ${tier.name}`,
              }
            : undefined,
        );
        return { ok: true };
      },
      resolveTicketingDispute: (orderId) =>
        commitState((prev) => ({
          ...prev,
          ticketingOrders: prev.ticketingOrders.map((o) =>
            o.id === orderId ? { ...o, status: "paid" } : o,
          ),
        })),
      recordGateScan: (ticketCode, gateLabel, forceMode = "BLE_MESH") => {
        const cleanCode = ticketCode.trim().toUpperCase();
        const isRevoked = stateRef.current.gateRevokedCodes.includes(cleanCode);
        const alreadyAdmitted = stateRef.current.gateScans.some(
          (s) => s.ticketCode === cleanCode && s.outcome === "admitted",
        );
        const outcome: GateScanLogItem["outcome"] = isRevoked
          ? "revoked"
          : alreadyAdmitted
            ? "duplicate"
            : "admitted";
        const newScan: GateScanLogItem = {
          id: nextId("scan"),
          ticketCode: cleanCode,
          tierLabel: cleanCode.includes("VIP") ? "VIP Lounge" : "General Standing",
          gateLabel,
          outcome,
          scannedAt: nowIstTime(),
          mode: forceMode,
        };
        runOptimistic(
          (prev) => ({
            ...prev,
            gateScans: [newScan, ...prev.gateScans],
            gateExceptions:
              outcome !== "admitted"
                ? [
                    {
                      id: nextId("exc"),
                      ticketCode: cleanCode,
                      gateLabel,
                      reason:
                        outcome === "revoked"
                          ? "Ticket banned by Security Command"
                          : "Duplicate entry attempt detected",
                      status: "pending",
                    },
                    ...prev.gateExceptions,
                  ]
                : prev.gateExceptions,
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/gate-scanners/gates/lanes`,
            method: "PATCH",
            body: {
              gateName: gateLabel,
              laneCode: gateLabel.toUpperCase().replace(/[^A-Z0-9]+/g, "-").slice(0, 24) || "MAIN-1",
              status: "open",
              scansDelta: 1,
            },
            label: `Gate Scan (${gateLabel})`,
          },
        );
        return newScan;
      },
      resolveGateException: (id, decision) =>
        commitState((prev) => ({
          ...prev,
          gateExceptions: prev.gateExceptions.map((e) =>
            e.id === id
              ? { ...e, status: decision, resolvedBy: `${prev.role} (${nowIstTime()})` }
              : e,
          ),
        })),
      enrollGateDevice: (deviceLabel, gateLabel, operatorName) =>
        runOptimistic(
          (prev) => ({
            ...prev,
            gateDevices: [
              {
                id: nextId("dev"),
                deviceLabel,
                gateLabel,
                operatorName,
                batteryPct: 100,
                meshPeers: 3,
                totpSeedPreview: "NBSWY3DPEBLW64TMMQ",
                lastHeartbeat: "Just now",
              },
              ...prev.gateDevices,
            ],
          }),
          {
            path: `/api/v1/events/${stateRef.current.eventId}/departments/gate-scanners/gates/lanes`,
            method: "PATCH",
            body: {
              gateName: gateLabel,
              laneCode: deviceLabel.toUpperCase().replace(/[^A-Z0-9]+/g, "-").slice(0, 24) || "SCANNER-1",
              status: "open",
              scansDelta: 0,
              meshPeers: 3,
            },
            label: `Enroll Scanner (${deviceLabel})`,
          },
        ),
    }),
    [accessDenied, commitState, eventSlug, hydrating, loadDepartmentWorkspace, refreshFromServer, runOptimistic, snapshotKey, state, syncError],
  );

  return <PortalContext.Provider value={actions}>{children}</PortalContext.Provider>;
}

export function usePortalStore(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortalStore must be used inside PortalProvider");
  }
  return ctx;
}
