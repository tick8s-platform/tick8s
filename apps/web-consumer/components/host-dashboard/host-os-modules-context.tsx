"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  PREBUILT_DEPARTMENTS,
  type EnabledModules,
  type EventSponsorDto,
  type EventVendorDto,
  type FinancePayoutDto,
  type GateScannerPinDto,
  type HostTaskDto,
  type PromoCodeDto,
  type WorkstreamDto,
} from "@tick8s/types";
import { useHostDashboard } from "./host-dashboard-context";
import { useClerkSession } from "@/lib/clerk-session-context";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

export interface RunOfShowCue {
  id: string;
  time: string;
  title: string;
  owner: string;
  department: string;
  status: "ready" | "in_progress" | "upcoming";
}

export interface TeamMemberRow {
  id: string;
  name: string;
  phoneOrEmail: string;
  role: "Owner" | "Production Lead" | "Gate Supervisor" | "Finance / Cashier";
  status: "Active" | "Invited";
}

export type DepartmentRole = "lead" | "co_lead" | "crew";

export interface DepartmentAssignment {
  leadId?: string | undefined;
  coLeadId?: string | undefined;
  memberIds: string[];
  shiftNote?: string | undefined;
}

interface HostOsModulesContextValue {
  departments: WorkstreamDto[];
  departmentAssignments: Record<string, DepartmentAssignment>;
  tasks: HostTaskDto[];
  runOfShow: RunOfShowCue[];
  sponsors: EventSponsorDto[];
  vendors: EventVendorDto[];
  promos: PromoCodeDto[];
  scannerPins: GateScannerPinDto[];
  payouts: FinancePayoutDto[];
  teamMembers: TeamMemberRow[];
  bankSettings: {
    legalEntityName: string;
    gstin: string;
    bankName: string;
    accountMask: string;
    ifscCode: string;
    upiVpa: string;
    payoutCycle: string;
    kycVerified: boolean;
  };
  addDepartment: (name: string, enabledModules?: EnabledModules) => Promise<void>;
  updateDepartmentModules: (workstreamId: string, enabledModules: EnabledModules) => Promise<void>;
  renameDepartment: (workstreamId: string, newName: string) => Promise<void>;
  deleteDepartment: (workstreamId: string) => Promise<void>;
  restoreDefaultDepartments: () => Promise<number>;
  moveTaskStatus: (taskId: string, status: HostTaskDto["status"]) => Promise<void>;
  addTask: (input: {
    title: string;
    workstream: string;
    severity: HostTaskDto["severity"];
    assigneeName?: string;
    dueLabel?: string;
  }) => Promise<void>;
  updateTask: (
    taskId: string,
    patch: Partial<Pick<HostTaskDto, "title" | "workstream" | "severity" | "status" | "assigneeName" | "dueLabel">>,
  ) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addCue: (cue: Omit<RunOfShowCue, "id">) => void;
  updateCue: (cueId: string, patch: Partial<Omit<RunOfShowCue, "id">>) => void;
  deleteCue: (cueId: string) => void;
  addSponsor: (input: Omit<EventSponsorDto, "id" | "eventId" | "vipPassesClaimed">) => Promise<void>;
  updateSponsor: (sponsorId: string, patch: Partial<Omit<EventSponsorDto, "id" | "eventId">>) => Promise<void>;
  updateSponsorStatus: (sponsorId: string, paymentStatus: EventSponsorDto["paymentStatus"]) => void;
  claimSponsorVipPass: (sponsorId: string) => Promise<void>;
  deleteSponsor: (sponsorId: string) => Promise<void>;
  addVendor: (input: Omit<EventVendorDto, "id" | "eventId">) => Promise<void>;
  updateVendor: (vendorId: string, patch: Partial<Omit<EventVendorDto, "id" | "eventId">>) => Promise<void>;
  updateVendorStatus: (vendorId: string, status: EventVendorDto["status"]) => void;
  deleteVendor: (vendorId: string) => Promise<void>;
  addPromo: (input: { code: string; discountType: "flat" | "percent"; discountValue: number; usageLimit: number }) => Promise<void>;
  updatePromo: (promoId: string, patch: Partial<Pick<PromoCodeDto, "isActive" | "usageLimit">>) => Promise<void>;
  deletePromo: (promoId: string) => Promise<void>;
  addScannerPin: (input: { volunteerName: string; gateName: string }) => Promise<GateScannerPinDto>;
  toggleScannerPin: (pinId: string) => Promise<void>;
  deleteScannerPin: (pinId: string) => Promise<void>;
  addTeamMember: (member: Omit<TeamMemberRow, "id" | "status">) => TeamMemberRow;
  updateTeamMemberRole: (memberId: string, role: TeamMemberRow["role"]) => void;
  removeTeamMember: (memberId: string) => void;
  assignDepartmentLead: (workstreamId: string, memberId: string | undefined) => void;
  assignDepartmentCoLead: (workstreamId: string, memberId: string | undefined) => void;
  assignDepartmentMemberWithRole: (
    workstreamId: string,
    memberId: string,
    deptRole: DepartmentRole,
    contactEmail?: string,
    portalTypeOverride?: "department" | "gate_scanner",
  ) => void;
  toggleDepartmentMember: (workstreamId: string, memberId: string) => void;
  updateDepartmentShift: (workstreamId: string, shiftNote: string) => void;
  copySquadFromEvent: (sourceEventId: string) => Promise<number>;
  getWorkspaceRosterPreview: (sourceWorkspaceId: string) => Promise<TeamMemberRow[]>;
  importTeamMembersFromWorkspace: (sourceWorkspaceId: string, memberIds: string[]) => Promise<number>;
  updateBankSettings: (
    next: Partial<HostOsModulesContextValue["bankSettings"]>,
  ) => Promise<void>;
}

const DEMO_TASKS: HostTaskDto[] = [
  {
    id: "tsk-1",
    eventId: "11111111-1111-4111-8111-111111111111",
    workstream: "Permissions",
    title: "Submit SDO & Local Police Sound NOC at Thana",
    status: "overdue",
    severity: "critical",
    assigneeName: "Aarav Soni",
    dueLabel: "Today · 16:00",
  },
  {
    id: "tsk-2",
    eventId: "11111111-1111-4111-8111-111111111111",
    workstream: "Production",
    title: "24kVA DG Generator Backup + Diesel Refuel On-Site",
    status: "in_progress",
    severity: "high",
    assigneeName: "Vikram Sound",
    dueLabel: "Tomorrow · 11:00",
  },
  {
    id: "tsk-3",
    eventId: "11111111-1111-4111-8111-111111111111",
    workstream: "Security",
    title: "Brief 8 Gate Staff + Issue 4-Digit Scanner PINs",
    status: "in_progress",
    severity: "high",
    assigneeName: "Rohit Verma",
    dueLabel: "19 Dec · 13:30",
  },
  {
    id: "tsk-4",
    eventId: "11111111-1111-4111-8111-111111111111",
    workstream: "Artists",
    title: "Confirm Airport Pickup & Hotel Green Room Rider",
    status: "pending",
    severity: "medium",
    assigneeName: "Neha Sinha",
    dueLabel: "19 Dec · 10:00",
  },
  {
    id: "tsk-5",
    eventId: "11111111-1111-4111-8111-111111111111",
    workstream: "Production",
    title: "Barricade Lane Setup for North & VIP Entry Gates",
    status: "pending",
    severity: "high",
    assigneeName: "Karan Infra",
    dueLabel: "19 Dec · 12:00",
  },
  {
    id: "tsk-6",
    eventId: "11111111-1111-4111-8111-111111111111",
    workstream: "Permissions",
    title: "Fire Brigade Extinguisher & Ambulance Standby",
    status: "completed",
    severity: "critical",
    assigneeName: "Aarav Soni",
    dueLabel: "Done",
  },
];

const DEMO_RUN_OF_SHOW: RunOfShowCue[] = [
  {
    id: "ros-1",
    time: "13:00",
    title: "Main Stage Line Array Soundcheck & Visual Test",
    owner: "Vikram Sound",
    department: "Production",
    status: "ready",
  },
  {
    id: "ros-2",
    time: "15:15",
    title: "Security Briefing, Wristband Box & Gate Phone Sync",
    owner: "Rohit Verma",
    department: "Security",
    status: "in_progress",
  },
  {
    id: "ros-3",
    time: "16:00",
    title: "Doors Open · General, VIP & Gate Box Office Live",
    owner: "All Gate Leads",
    department: "Gates",
    status: "upcoming",
  },
  {
    id: "ros-4",
    time: "18:30",
    title: "Opening Indie Act + Sponsor Stage Shoutouts",
    owner: "Stage Manager",
    department: "Artists",
    status: "upcoming",
  },
  {
    id: "ros-5",
    time: "20:45",
    title: "Headliner Live Set (90 mins) + CO2 & Pyro Cues",
    owner: "Production Lead",
    department: "Artists",
    status: "upcoming",
  },
  {
    id: "ros-6",
    time: "23:15",
    title: "House Lights Up, Egress Sweep & Cash Vault Count",
    owner: "Aarav Soni",
    department: "Security",
    status: "upcoming",
  },
];

const DEMO_SPONSORS: EventSponsorDto[] = [
  {
    id: "sp-1",
    eventId: "11111111-1111-4111-8111-111111111111",
    brandName: "Red Bull India (Regional)",
    tier: "title",
    amountInr: 150000,
    paymentStatus: "received",
    vipPassesQuota: 20,
    vipPassesClaimed: 14,
    deliverables: "Main stage arch, chiller bars, DJ booth branding",
    contactName: "Siddharth Rao",
  },
  {
    id: "sp-2",
    eventId: "11111111-1111-4111-8111-111111111111",
    brandName: "Hero MotoCorp Sasaram",
    tier: "stage",
    amountInr: 75000,
    paymentStatus: "invoiced",
    vipPassesQuota: 12,
    vipPassesClaimed: 6,
    deliverables: "Photo booth zone + bike display near North Gate",
    contactName: "Manish Tiwari",
  },
  {
    id: "sp-3",
    eventId: "11111111-1111-4111-8111-111111111111",
    brandName: "Chai Sutta Bar Rohtas",
    tier: "stall",
    amountInr: 35000,
    paymentStatus: "received",
    vipPassesQuota: 6,
    vipPassesClaimed: 6,
    deliverables: "2× F&B stalls in Youth Food Court",
    contactName: "Pankaj Agarwal",
  },
  {
    id: "sp-4",
    eventId: "11111111-1111-4111-8111-111111111111",
    brandName: "JioSaavn Campus Partner",
    tier: "digital",
    amountInr: 40000,
    paymentStatus: "pitched",
    vipPassesQuota: 8,
    vipPassesClaimed: 0,
    deliverables: "Playlist QR standees + pre-show MC reel",
    contactName: "Meera Nair",
  },
];

const DEMO_VENDORS: EventVendorDto[] = [
  {
    id: "vnd-1",
    eventId: "11111111-1111-4111-8111-111111111111",
    vendorName: "Vikram Pro Audio & LED",
    category: "sound_lights",
    contactName: "Vikram Sharma",
    contactPhone: "+91 98354 11220",
    gstin: "10AABCV4421H1Z9",
    quotedInr: 185000,
    advancePaidInr: 95000,
    status: "booked",
  },
  {
    id: "vnd-2",
    eventId: "11111111-1111-4111-8111-111111111111",
    vendorName: "Karan Truss & Barricades",
    category: "stage_truss",
    contactName: "Karan Yadav",
    contactPhone: "+91 94310 88771",
    gstin: "10AAKPK9912M1Z2",
    quotedInr: 120000,
    advancePaidInr: 60000,
    status: "on_site",
  },
  {
    id: "vnd-3",
    eventId: "11111111-1111-4111-8111-111111111111",
    vendorName: "Magadh Shield Bouncers",
    category: "security",
    contactName: "Dinesh Thakur",
    contactPhone: "+91 99312 55440",
    gstin: null,
    quotedInr: 48000,
    advancePaidInr: 24000,
    status: "booked",
  },
  {
    id: "vnd-4",
    eventId: "11111111-1111-4111-8111-111111111111",
    vendorName: "LifeLine Trauma & Ambulance",
    category: "medical_fire",
    contactName: "Dr. R. Prasad",
    contactPhone: "+91 97080 31002",
    gstin: null,
    quotedInr: 22000,
    advancePaidInr: 22000,
    status: "settled",
  },
];

const DEMO_PAYOUTS: FinancePayoutDto[] = [
  {
    id: "pay-1",
    reference: "T8-SET-2612-01",
    settledAt: "14 Dec 2026",
    grossInr: 640000,
    platformFeeInr: 16000,
    gstInr: 2880,
    netTransferInr: 621120,
    status: "settled",
    utrNumber: "HDFCR5202612149012",
  },
  {
    id: "pay-2",
    reference: "T8-SET-2612-02",
    settledAt: "17 Dec 2026",
    grossInr: 720000,
    platformFeeInr: 18000,
    gstInr: 3240,
    netTransferInr: 698760,
    status: "settled",
    utrNumber: "HDFCR5202612174418",
  },
  {
    id: "pay-3",
    reference: "T8-SET-2612-03",
    settledAt: "21 Dec 2026 (Fri)",
    grossInr: 561000,
    platformFeeInr: 14025,
    gstInr: 2525,
    netTransferInr: 544450,
    status: "scheduled",
    utrNumber: null,
  },
];

const DEMO_DEPARTMENTS: WorkstreamDto[] = PREBUILT_DEPARTMENTS.map((dept) => ({
  id: `ws-${dept.slug}`,
  eventId: "11111111-1111-4111-8111-111111111111",
  name: dept.name,
  slug: dept.slug,
  isPrebuilt: true,
  icon: dept.icon,
  accentColor: dept.accentColor,
  enabledModules: dept.defaultModules as Record<string, boolean>,
}));

const DEMO_PROMOS: PromoCodeDto[] = [
  {
    id: "pc-1",
    eventId: "11111111-1111-4111-8111-111111111111",
    code: "EARLY50",
    discountType: "flat",
    discountValue: 50,
    usageLimit: 250,
    usedCount: 184,
    isActive: true,
  },
  {
    id: "pc-2",
    eventId: "11111111-1111-4111-8111-111111111111",
    code: "SHERSHAH10",
    discountType: "percent",
    discountValue: 10,
    usageLimit: 200,
    usedCount: 92,
    isActive: true,
  },
  {
    id: "pc-3",
    eventId: "11111111-1111-4111-8111-111111111111",
    code: "SQUAD4",
    discountType: "percent",
    discountValue: 10,
    usageLimit: 500,
    usedCount: 140,
    isActive: true,
  },
];

const DEMO_SCANNER_PINS: GateScannerPinDto[] = [
  {
    id: "pin-1",
    eventId: "11111111-1111-4111-8111-111111111111",
    volunteerName: "Rohit Verma (Lead)",
    gateName: "Main Gate (North)",
    pinLastFour: "4829",
    isActive: true,
    scansToday: 412,
  },
  {
    id: "pin-2",
    eventId: "11111111-1111-4111-8111-111111111111",
    volunteerName: "Anjali Singh",
    gateName: "VIP Lounge Gate",
    pinLastFour: "7194",
    isActive: true,
    scansToday: 318,
  },
  {
    id: "pin-3",
    eventId: "11111111-1111-4111-8111-111111111111",
    volunteerName: "Saurabh Kumar",
    gateName: "Gate 2 (Campus East)",
    pinLastFour: "3056",
    isActive: true,
    scansToday: 248,
  },
];

const DEMO_TEAM: TeamMemberRow[] = [
  {
    id: "tm-1",
    name: "Aarav Soni",
    phoneOrEmail: "+91 98350 40112",
    role: "Owner",
    status: "Active",
  },
  {
    id: "tm-2",
    name: "Neha Sinha",
    phoneOrEmail: "+91 99345 10293",
    role: "Production Lead",
    status: "Active",
  },
  {
    id: "tm-3",
    name: "Rohit Verma",
    phoneOrEmail: "+91 91234 99812",
    role: "Gate Supervisor",
    status: "Active",
  },
  {
    id: "tm-4",
    name: "Vivek Agarwal",
    phoneOrEmail: "accounts@shershahfest.in",
    role: "Finance / Cashier",
    status: "Active",
  },
];

const DEMO_DEPT_ASSIGNMENTS: Record<string, DepartmentAssignment> = {
  "ws-prod": {
    leadId: "tm-2",
    coLeadId: "tm-1",
    memberIds: ["tm-1", "tm-2"],
    shiftNote: "Main Stage · 14:00 – 23:30",
  },
  "ws-perm": {
    leadId: "tm-1",
    memberIds: ["tm-1", "tm-4"],
    shiftNote: "Pre-event & Thana Desk",
  },
  "ws-sec": {
    leadId: "tm-3",
    memberIds: ["tm-3"],
    shiftNote: "All Gates · 16:00 – 23:00",
  },
  "ws-art": {
    leadId: "tm-2",
    memberIds: ["tm-2"],
    shiftNote: "Green Room & Hospitality",
  },
  "ws-fin": {
    leadId: "tm-4",
    memberIds: ["tm-4"],
    shiftNote: "Box Office & Cash Desk",
  },
};

const HostOsModulesContext = createContext<HostOsModulesContextValue | null>(
  null,
);

export function HostOsModulesProvider({ children }: { children: ReactNode }) {
  const { activeEventId, activeWorkspaceId, dataSource } = useHostDashboard();
  const session = useClerkSession();

  const [departments, setDepartments] = useState<WorkstreamDto[]>(DEMO_DEPARTMENTS);
  const [departmentAssignments, setDepartmentAssignments] = useState<
    Record<string, DepartmentAssignment>
  >(DEMO_DEPT_ASSIGNMENTS);
  const [tasks, setTasks] = useState<HostTaskDto[]>(DEMO_TASKS);
  const [runOfShow, setRunOfShow] = useState<RunOfShowCue[]>(DEMO_RUN_OF_SHOW);
  const [sponsors, setSponsors] = useState<EventSponsorDto[]>(DEMO_SPONSORS);
  const [vendors, setVendors] = useState<EventVendorDto[]>(DEMO_VENDORS);
  const [promos, setPromos] = useState<PromoCodeDto[]>(DEMO_PROMOS);
  const [scannerPins, setScannerPins] = useState<GateScannerPinDto[]>(DEMO_SCANNER_PINS);
  const [payouts, setPayouts] = useState<FinancePayoutDto[]>(DEMO_PAYOUTS);
  const [teamMembers, setTeamMembers] = useState<TeamMemberRow[]>(DEMO_TEAM);
  const [bankSettings, setBankSettings] = useState({
    legalEntityName: "Shershah Cultural Society",
    gstin: "10AABCS8912K1Z4",
    bankName: "HDFC Bank · Sasaram Main",
    accountMask: "•••• •••• 4821",
    ifscCode: "HDFC0001842",
    upiVpa: "shershahfest@hdfcbank",
    payoutCycle: "Every Friday (T+2)",
    kycVerified: true,
  });

  const eventKey = activeEventId || "default";

  useEffect(() => {
    if (dataSource !== "demo") return;
    try {
      const load = <T,>(k: string, fallback: T, setter: (v: T) => void) => {
        const raw = window.localStorage.getItem(k);
        setter(raw ? (JSON.parse(raw) as T) : fallback);
      };
      const rawDepts = window.localStorage.getItem(`tick8s-demo-${eventKey}-departments`);
      const parsedDepts = rawDepts ? (JSON.parse(rawDepts) as WorkstreamDto[]) : null;
      const recoveryKey = `tick8s-demo-${eventKey}-depts-recovered-v1`;
      const alreadyRecovered = window.localStorage.getItem(recoveryKey) === "1";

      if (parsedDepts && parsedDepts.length > 0 && alreadyRecovered) {
        setDepartments(parsedDepts);
      } else {
        const base = parsedDepts ?? [];
        const missing = DEMO_DEPARTMENTS.filter(
          (def) => !base.some((cur) => cur.name.toLowerCase() === def.name.toLowerCase()),
        );
        const merged = [...base, ...missing];
        setDepartments(merged.length > 0 ? merged : DEMO_DEPARTMENTS);
        window.localStorage.setItem(
          `tick8s-demo-${eventKey}-departments`,
          JSON.stringify(merged.length > 0 ? merged : DEMO_DEPARTMENTS),
        );
        window.localStorage.setItem(recoveryKey, "1");
      }
      load(
        `tick8s-demo-${eventKey}-dept-assignments`,
        DEMO_DEPT_ASSIGNMENTS,
        setDepartmentAssignments,
      );
      load(`tick8s-demo-${eventKey}-tasks`, DEMO_TASKS, setTasks);
      load(`tick8s-demo-${eventKey}-ros`, DEMO_RUN_OF_SHOW, setRunOfShow);
      load(`tick8s-demo-${eventKey}-sponsors`, DEMO_SPONSORS, setSponsors);
      load(`tick8s-demo-${eventKey}-vendors`, DEMO_VENDORS, setVendors);
      load(`tick8s-demo-${eventKey}-promos`, DEMO_PROMOS, setPromos);
      load(`tick8s-demo-${eventKey}-pins`, DEMO_SCANNER_PINS, setScannerPins);
      const wsTeamKey = activeWorkspaceId
        ? `tick8s-demo-ws-${activeWorkspaceId}-team`
        : "tick8s-demo-team";
      const wsRaw = window.localStorage.getItem(wsTeamKey);
      if (wsRaw) {
        setTeamMembers(JSON.parse(wsRaw) as TeamMemberRow[]);
      } else {
        load("tick8s-demo-team", DEMO_TEAM, setTeamMembers);
      }
      load(
        "tick8s-demo-bank",
        {
          legalEntityName: "Shershah Cultural Society",
          gstin: "10AABCS8912K1Z4",
          bankName: "HDFC Bank · Sasaram Main",
          accountMask: "•••• •••• 4821",
          ifscCode: "HDFC0001842",
          upiVpa: "shershahfest@hdfcbank",
          payoutCycle: "Every Friday (T+2)",
          kycVerified: true,
        },
        setBankSettings,
      );
    } catch {
      // Ignore storage parse errors
    }
  }, [dataSource, eventKey, activeWorkspaceId]);

  const persistDemo = useCallback(
    (key: string, value: unknown, perEvent = true) => {
      if (dataSource !== "demo") return;
      try {
        const cleanKey = key.replace(/^tick8s-demo-/, "");
        const fullKey = perEvent ? `tick8s-demo-${eventKey}-${cleanKey}` : key;
        window.localStorage.setItem(fullKey, JSON.stringify(value));
      } catch {
        // Ignore quota errors
      }
    },
    [dataSource, eventKey],
  );

  useEffect(() => {
    let cancelled = false;
    async function loadLiveModules() {
      if (dataSource !== "live" || !activeEventId || !session.isSignedIn) {
        return;
      }
      try {
        const token = await session.getToken();
        if (!token || cancelled) return;
        const headers = { Authorization: `Bearer ${token}` };
        const base = `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}`;

        const [wRes, tRes, rRes, sRes, vRes, pRes, pinRes, fRes, bankRes, teamRes] = await Promise.all([
          fetch(`${base}/workstreams`, { headers }),
          fetch(`${base}/plan-tasks`, { headers }),
          fetch(`${base}/run-of-show`, { headers }),
          fetch(`${base}/sponsors`, { headers }),
          fetch(`${base}/vendors`, { headers }),
          fetch(`${base}/promos`, { headers }),
          fetch(`${base}/scanner-pins`, { headers }),
          fetch(`${base}/finances`, { headers }),
          activeWorkspaceId
            ? fetch(`${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(activeWorkspaceId)}/payout-settings`, { headers })
            : Promise.resolve(null),
          activeWorkspaceId
            ? fetch(`${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(activeWorkspaceId)}/members`, { headers })
            : Promise.resolve(null),
        ]);

        if (cancelled) return;
        if (wRes.ok) {
          const json = (await wRes.json()) as { data?: WorkstreamDto[] };
          if (json.data) setDepartments(json.data);
        }
        if (tRes.ok) {
          const json = (await tRes.json()) as { data?: HostTaskDto[] };
          if (json.data) setTasks(json.data);
        }
        if (rRes.ok) {
          const json = (await rRes.json()) as { data?: RunOfShowCue[] };
          if (Array.isArray(json.data)) setRunOfShow(json.data);
        }
        if (sRes.ok) {
          const json = (await sRes.json()) as { data?: EventSponsorDto[] };
          if (json.data) setSponsors(json.data);
        }
        if (vRes.ok) {
          const json = (await vRes.json()) as { data?: EventVendorDto[] };
          if (json.data) setVendors(json.data);
        }
        if (pRes.ok) {
          const json = (await pRes.json()) as { data?: PromoCodeDto[] };
          if (json.data) setPromos(json.data);
        }
        if (pinRes.ok) {
          const json = (await pinRes.json()) as { data?: GateScannerPinDto[] };
          if (json.data) setScannerPins(json.data);
        }
        if (fRes.ok) {
          const json = (await fRes.json()) as { data?: FinancePayoutDto[] };
          if (json.data) setPayouts(json.data);
        }
        if (bankRes && bankRes.ok) {
          const json = (await bankRes.json()) as {
            data?: {
              legalEntityName: string;
              gstin: string | null;
              bankName: string;
              accountMask: string;
              ifscCode: string;
              upiVpa: string | null;
              payoutCycle: string;
              kycVerified: boolean;
            } | null;
          };
          if (json.data) {
            setBankSettings({
              legalEntityName: json.data.legalEntityName,
              gstin: json.data.gstin ?? "",
              bankName: json.data.bankName,
              accountMask: json.data.accountMask,
              ifscCode: json.data.ifscCode,
              upiVpa: json.data.upiVpa ?? "",
              payoutCycle:
                json.data.payoutCycle === "weekly_friday"
                  ? "Every Friday (T+2)"
                  : json.data.payoutCycle === "instant"
                    ? "Post-Event Final Settlement"
                    : "Daily T+2 Rolling",
              kycVerified: json.data.kycVerified,
            });
          }
        }
        if (teamRes && teamRes.ok) {
          const json = (await teamRes.json()) as { data?: TeamMemberRow[] };
          if (Array.isArray(json.data) && json.data.length > 0) setTeamMembers(json.data);
        }
      } catch {
        // Fallback gracefully to active state when backend is unavailable
      }
    }
    void loadLiveModules();
    return () => {
      cancelled = true;
    };
  }, [dataSource, activeEventId, activeWorkspaceId, session]);

  const addDepartment = useCallback(
    async (name: string, enabledModules?: EnabledModules) => {
      const clean = name.trim();
      if (clean.length < 2) return;
      if (departments.some((d) => d.name.toLowerCase() === clean.toLowerCase())) return;
      const slug = clean
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const localId = `ws-${Date.now()}`;
      const modulesPayload = (enabledModules ?? { chat: true, tasks: true }) as Record<
        string,
        boolean
      >;
      const created: WorkstreamDto = {
        id: localId,
        eventId: activeEventId || "demo",
        name: clean,
        slug,
        isPrebuilt: false,
        enabledModules: modulesPayload,
      };
      setDepartments((prev) => {
        const next = [...prev, created];
        persistDemo("tick8s-demo-departments", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/workstreams`,
            {
              method: "POST",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                name: clean,
                slug,
                enabledModules: modulesPayload,
              }),
            },
          ).catch(() => null);
          if (res?.ok) {
            const json = (await res.json()) as { data?: WorkstreamDto };
            if (json.data) {
              setDepartments((prev) => prev.map((d) => (d.id === localId ? json.data! : d)));
            }
          }
        }
      }
    },
    [departments, activeEventId, dataSource, session, persistDemo],
  );

  const updateDepartmentModules = useCallback(
    async (workstreamId: string, enabledModules: EnabledModules) => {
      const modulesPayload = enabledModules as Record<string, boolean>;
      setDepartments((prev) => {
        const next = prev.map((d) =>
          d.id === workstreamId ? { ...d, enabledModules: modulesPayload } : d,
        );
        persistDemo("tick8s-demo-departments", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/workstreams/${encodeURIComponent(workstreamId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ enabledModules: modulesPayload }),
            },
          ).catch(() => null);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const renameDepartment = useCallback(
    async (workstreamId: string, newName: string) => {
      const clean = newName.trim();
      if (clean.length < 2) return;
      const target = departments.find((d) => d.id === workstreamId);
      const oldName = target?.name;
      setDepartments((prev) => {
        const next = prev.map((d) => (d.id === workstreamId ? { ...d, name: clean } : d));
        persistDemo("tick8s-demo-departments", next);
        return next;
      });
      if (oldName) {
        setTasks((prev) => {
          const next = prev.map((t) => (t.workstream === oldName ? { ...t, workstream: clean } : t));
          persistDemo("tick8s-demo-tasks", next);
          return next;
        });
      }
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/workstreams/${encodeURIComponent(workstreamId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ name: clean }),
            },
          ).catch(() => undefined);
        }
      }
    },
    [departments, activeEventId, dataSource, session, persistDemo],
  );

  const deleteDepartment = useCallback(
    async (workstreamId: string) => {
      setDepartments((prev) => {
        const next = prev.filter((d) => d.id !== workstreamId);
        persistDemo("tick8s-demo-departments", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/workstreams/${encodeURIComponent(workstreamId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const restoreDefaultDepartments = useCallback(async (): Promise<number> => {
    let addedCount = 0;
    const missing = DEMO_DEPARTMENTS.filter(
      (def) => !departments.some((cur) => cur.name.toLowerCase() === def.name.toLowerCase()),
    );
    addedCount = missing.length;
    if (addedCount > 0) {
      setDepartments((prev) => {
        const toAdd = DEMO_DEPARTMENTS.filter(
          (def) => !prev.some((cur) => cur.name.toLowerCase() === def.name.toLowerCase()),
        );
        const next = [...prev, ...toAdd];
        persistDemo("tick8s-demo-departments", next);
        return next;
      });
      setDepartmentAssignments((prev) => {
        const next = { ...DEMO_DEPT_ASSIGNMENTS, ...prev };
        persistDemo("tick8s-demo-dept-assignments", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          for (const def of missing) {
            await fetch(
              `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/workstreams`,
              {
                method: "POST",
                headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ name: def.name, enabledModules: def.enabledModules }),
              },
            ).catch(() => undefined);
          }
        }
      }
    }
    return addedCount;
  }, [departments, activeEventId, dataSource, session, persistDemo]);

  const moveTaskStatus = useCallback(
    async (taskId: string, status: HostTaskDto["status"]) => {
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === taskId ? { ...t, status } : t));
        persistDemo("tick8s-demo-tasks", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/plan-tasks/${encodeURIComponent(taskId)}`,
            {
              method: "PATCH",
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ status }),
            },
          ).catch(() => undefined);
        }
      }
    },
    [dataSource, activeEventId, session, persistDemo],
  );

  const addTask = useCallback(
    async (input: {
      title: string;
      workstream: string;
      severity: HostTaskDto["severity"];
      assigneeName?: string;
      dueLabel?: string;
    }) => {
      const localId = `tsk-${Date.now()}`;
      const newTask: HostTaskDto = {
        id: localId,
        eventId: activeEventId || "demo",
        workstream: input.workstream,
        title: input.title,
        status: "pending",
        severity: input.severity,
        assigneeName: input.assigneeName?.trim() || "Production Lead",
        dueLabel: input.dueLabel?.trim() || "This Week",
      };
      setTasks((prev) => {
        const next = [newTask, ...prev];
        persistDemo("tick8s-demo-tasks", next);
        return next;
      });
      if (!departments.some((d) => d.name === input.workstream)) {
        setDepartments((prev) => {
          const next = [...prev, { id: `ws-${Date.now()}`, eventId: activeEventId || "demo", name: input.workstream }];
          persistDemo("tick8s-demo-departments", next);
          return next;
        });
      }

      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/plan-tasks`,
            {
              method: "POST",
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(input),
            },
          ).catch(() => null);
          if (res?.ok) {
            const json = (await res.json()) as { data?: HostTaskDto };
            if (json.data) {
              setTasks((prev) =>
                prev.map((t) => (t.id === localId ? json.data! : t)),
              );
            }
          }
        }
      }
    },
    [activeEventId, dataSource, session, departments, persistDemo],
  );

  const updateTask = useCallback(
    async (
      taskId: string,
      patch: Partial<Pick<HostTaskDto, "title" | "workstream" | "severity" | "status" | "assigneeName" | "dueLabel">>,
    ) => {
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === taskId ? { ...t, ...patch } : t));
        persistDemo("tick8s-demo-tasks", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/plan-tasks/${encodeURIComponent(taskId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                ...(patch.title !== undefined ? { title: patch.title } : {}),
                ...(patch.workstream !== undefined ? { workstream: patch.workstream } : {}),
                ...(patch.severity !== undefined ? { severity: patch.severity } : {}),
                ...(patch.status !== undefined ? { status: patch.status } : {}),
              }),
            },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      setTasks((prev) => {
        const next = prev.filter((t) => t.id !== taskId);
        persistDemo("tick8s-demo-tasks", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/plan-tasks/${encodeURIComponent(taskId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const syncLiveRunOfShow = useCallback(
    async (cues: RunOfShowCue[]) => {
      if (dataSource !== "live" || !activeEventId || !session.isSignedIn) return;
      const token = await session.getToken();
      if (!token) return;
      await fetch(
        `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/run-of-show`,
        {
          method: "PUT",
          headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ cues }),
        },
      ).catch(() => undefined);
    },
    [dataSource, activeEventId, session],
  );

  const addCue = useCallback(
    (cue: Omit<RunOfShowCue, "id">) => {
      setRunOfShow((prev) => {
        const next = [...prev, { ...cue, id: `ros-${Date.now()}` }].sort((a, b) =>
          a.time.localeCompare(b.time),
        );
        persistDemo("tick8s-demo-ros", next);
        void syncLiveRunOfShow(next);
        return next;
      });
    },
    [persistDemo, syncLiveRunOfShow],
  );

  const updateCue = useCallback(
    (cueId: string, patch: Partial<Omit<RunOfShowCue, "id">>) => {
      setRunOfShow((prev) => {
        const next = prev
          .map((c) => (c.id === cueId ? { ...c, ...patch } : c))
          .sort((a, b) => a.time.localeCompare(b.time));
        persistDemo("tick8s-demo-ros", next);
        void syncLiveRunOfShow(next);
        return next;
      });
    },
    [persistDemo, syncLiveRunOfShow],
  );

  const deleteCue = useCallback(
    (cueId: string) => {
      setRunOfShow((prev) => {
        const next = prev.filter((c) => c.id !== cueId);
        persistDemo("tick8s-demo-ros", next);
        void syncLiveRunOfShow(next);
        return next;
      });
    },
    [persistDemo, syncLiveRunOfShow],
  );

  const addSponsor = useCallback(
    async (
      input: Omit<EventSponsorDto, "id" | "eventId" | "vipPassesClaimed">,
    ) => {
      const localId = `sp-${Date.now()}`;
      const nextItem: EventSponsorDto = {
        ...input,
        id: localId,
        eventId: activeEventId || "demo",
        vipPassesClaimed: 0,
      };
      setSponsors((prev) => {
        const next = [nextItem, ...prev];
        persistDemo("tick8s-demo-sponsors", next);
        return next;
      });

      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/sponsors`,
            {
              method: "POST",
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(input),
            },
          ).catch(() => null);
          if (res?.ok) {
            const json = (await res.json()) as { data?: EventSponsorDto };
            if (json.data) {
              setSponsors((prev) => prev.map((s) => (s.id === localId ? json.data! : s)));
            }
          }
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const updateSponsor = useCallback(
    async (sponsorId: string, patch: Partial<Omit<EventSponsorDto, "id" | "eventId">>) => {
      setSponsors((prev) => {
        const next = prev.map((s) => (s.id === sponsorId ? { ...s, ...patch } : s));
        persistDemo("tick8s-demo-sponsors", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/sponsors/${encodeURIComponent(sponsorId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(patch),
            },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const updateSponsorStatus = useCallback(
    (sponsorId: string, paymentStatus: EventSponsorDto["paymentStatus"]) => {
      void updateSponsor(sponsorId, { paymentStatus });
    },
    [updateSponsor],
  );

  const claimSponsorVipPass = useCallback(
    async (sponsorId: string) => {
      setSponsors((prev) => {
        const next = prev.map((s) =>
          s.id === sponsorId
            ? { ...s, vipPassesClaimed: s.vipPassesClaimed + 1 }
            : s,
        );
        persistDemo("tick8s-demo-sponsors", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/sponsors/${encodeURIComponent(sponsorId)}/claim-vip`,
            { method: "POST", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const deleteSponsor = useCallback(
    async (sponsorId: string) => {
      setSponsors((prev) => {
        const next = prev.filter((s) => s.id !== sponsorId);
        persistDemo("tick8s-demo-sponsors", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/sponsors/${encodeURIComponent(sponsorId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const addVendor = useCallback(
    async (input: Omit<EventVendorDto, "id" | "eventId">) => {
      const localId = `vnd-${Date.now()}`;
      const nextItem: EventVendorDto = {
        ...input,
        id: localId,
        eventId: activeEventId || "demo",
      };
      setVendors((prev) => {
        const next = [nextItem, ...prev];
        persistDemo("tick8s-demo-vendors", next);
        return next;
      });

      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/vendors`,
            {
              method: "POST",
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(input),
            },
          ).catch(() => null);
          if (res?.ok) {
            const json = (await res.json()) as { data?: EventVendorDto };
            if (json.data) {
              setVendors((prev) => prev.map((v) => (v.id === localId ? json.data! : v)));
            }
          }
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const updateVendor = useCallback(
    async (vendorId: string, patch: Partial<Omit<EventVendorDto, "id" | "eventId">>) => {
      setVendors((prev) => {
        const next = prev.map((v) => (v.id === vendorId ? { ...v, ...patch } : v));
        persistDemo("tick8s-demo-vendors", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/vendors/${encodeURIComponent(vendorId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(patch),
            },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const updateVendorStatus = useCallback(
    (vendorId: string, status: EventVendorDto["status"]) => {
      void updateVendor(vendorId, { status });
    },
    [updateVendor],
  );

  const deleteVendor = useCallback(
    async (vendorId: string) => {
      setVendors((prev) => {
        const next = prev.filter((v) => v.id !== vendorId);
        persistDemo("tick8s-demo-vendors", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/vendors/${encodeURIComponent(vendorId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const addPromo = useCallback(
    async (input: {
      code: string;
      discountType: "flat" | "percent";
      discountValue: number;
      usageLimit: number;
    }) => {
      const localId = `pc-${Date.now()}`;
      const nextItem: PromoCodeDto = {
        id: localId,
        eventId: activeEventId || "demo",
        code: input.code.toUpperCase(),
        discountType: input.discountType,
        discountValue: input.discountValue,
        usageLimit: input.usageLimit,
        usedCount: 0,
        isActive: true,
      };
      setPromos((prev) => {
        const next = [nextItem, ...prev];
        persistDemo("tick8s-demo-promos", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/promos`,
            {
              method: "POST",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(input),
            },
          ).catch(() => null);
          if (res?.ok) {
            const json = (await res.json()) as { data?: PromoCodeDto };
            if (json.data) {
              setPromos((prev) => prev.map((p) => (p.id === localId ? json.data! : p)));
            }
          }
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const updatePromo = useCallback(
    async (promoId: string, patch: Partial<Pick<PromoCodeDto, "isActive" | "usageLimit">>) => {
      setPromos((prev) => {
        const next = prev.map((p) => (p.id === promoId ? { ...p, ...patch } : p));
        persistDemo("tick8s-demo-promos", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/promos/${encodeURIComponent(promoId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(patch),
            },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const deletePromo = useCallback(
    async (promoId: string) => {
      setPromos((prev) => {
        const next = prev.filter((p) => p.id !== promoId);
        persistDemo("tick8s-demo-promos", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/promos/${encodeURIComponent(promoId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const addScannerPin = useCallback(
    async (input: { volunteerName: string; gateName: string }): Promise<GateScannerPinDto> => {
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const localId = `pin-${Date.now()}`;
      let created: GateScannerPinDto = {
        id: localId,
        eventId: activeEventId || "demo",
        volunteerName: input.volunteerName.trim(),
        gateName: input.gateName.trim(),
        pinLastFour: pin,
        isActive: true,
        scansToday: 0,
      };
      setScannerPins((prev) => {
        const next = [created, ...prev];
        persistDemo("tick8s-demo-pins", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/scanner-pins`,
            {
              method: "POST",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ ...input, pin }),
            },
          ).catch(() => null);
          if (res?.ok) {
            const json = (await res.json()) as { data?: GateScannerPinDto };
            if (json.data) {
              created = json.data;
              setScannerPins((prev) => prev.map((p) => (p.id === localId ? created : p)));
            }
          }
        }
      }
      return created;
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const toggleScannerPin = useCallback(
    async (pinId: string) => {
      const target = scannerPins.find((p) => p.id === pinId);
      const nextActive = !(target?.isActive ?? true);
      setScannerPins((prev) => {
        const next = prev.map((p) => (p.id === pinId ? { ...p, isActive: nextActive } : p));
        persistDemo("tick8s-demo-pins", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/scanner-pins/${encodeURIComponent(pinId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ isActive: nextActive }),
            },
          ).catch(() => undefined);
        }
      }
    },
    [scannerPins, activeEventId, dataSource, session, persistDemo],
  );

  const deleteScannerPin = useCallback(
    async (pinId: string) => {
      setScannerPins((prev) => {
        const next = prev.filter((p) => p.id !== pinId);
        persistDemo("tick8s-demo-pins", next);
        return next;
      });
      if (dataSource === "live" && activeEventId && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/scanner-pins/${encodeURIComponent(pinId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
    },
    [activeEventId, dataSource, session, persistDemo],
  );

  const addTeamMember = useCallback(
    (member: Omit<TeamMemberRow, "id" | "status">): TeamMemberRow => {
      const localId = `tm-${Date.now()}`;
      const createdRow: TeamMemberRow = {
        ...member,
        id: localId,
        status: "Invited",
      };
      setTeamMembers((prev) => {
        const next = [...prev, createdRow];
        persistDemo("tick8s-demo-team", next, false);
        if (activeWorkspaceId) {
          persistDemo(`tick8s-demo-ws-${activeWorkspaceId}-team`, next, false);
        }
        return next;
      });
      if (dataSource === "live" && activeWorkspaceId && session.isSignedIn) {
        void session.getToken().then((token) => {
          if (!token) return;
          return fetch(
            `${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(activeWorkspaceId)}/members`,
            {
              method: "POST",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(member),
            },
          )
            .then((r) => (r.ok ? r.json() : null))
            .then((json: { data?: TeamMemberRow } | null) => {
              if (json?.data) {
                setTeamMembers((prev) => prev.map((m) => (m.id === localId ? json.data! : m)));
              }
            })
            .catch(() => undefined);
        });
      }
      return createdRow;
    },
    [dataSource, activeWorkspaceId, session, persistDemo],
  );

  const updateTeamMemberRole = useCallback(
    (memberId: string, role: TeamMemberRow["role"]) => {
      setTeamMembers((prev) => {
        const next = prev.map((m) => (m.id === memberId ? { ...m, role } : m));
        persistDemo("tick8s-demo-team", next, false);
        if (activeWorkspaceId) {
          persistDemo(`tick8s-demo-ws-${activeWorkspaceId}-team`, next, false);
        }
        return next;
      });
      if (dataSource === "live" && activeWorkspaceId && session.isSignedIn) {
        void session.getToken().then((token) => {
          if (!token) return;
          return fetch(
            `${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(activeWorkspaceId)}/members/${encodeURIComponent(memberId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ role }),
            },
          ).catch(() => undefined);
        });
      }
    },
    [dataSource, activeWorkspaceId, session, persistDemo],
  );

  const removeTeamMember = useCallback(
    (memberId: string) => {
      setTeamMembers((prev) => {
        const next = prev.filter((m) => m.id !== memberId);
        persistDemo("tick8s-demo-team", next, false);
        if (activeWorkspaceId) {
          persistDemo(`tick8s-demo-ws-${activeWorkspaceId}-team`, next, false);
        }
        return next;
      });
      if (dataSource === "live" && activeWorkspaceId && session.isSignedIn) {
        void session.getToken().then((token) => {
          if (!token) return;
          return fetch(
            `${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(activeWorkspaceId)}/members/${encodeURIComponent(memberId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        });
      }
    },
    [dataSource, activeWorkspaceId, session, persistDemo],
  );

  const syncDepartmentInvite = useCallback(
    (workstreamId: string, memberId: string, deptRole: DepartmentRole, contactEmail?: string, portalTypeOverride?: "department" | "gate_scanner") => {
      if (dataSource !== "live" || !activeEventId || !session.isSignedIn) return;
      const rawContact =
        contactEmail ?? teamMembers.find((m) => m.id === memberId)?.phoneOrEmail ?? "";
      const email = rawContact.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
      const inviteRole =
        deptRole === "lead" ? "leader" : deptRole === "co_lead" ? "co_leader" : "crew";
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        workstreamId,
      );
      const portalType = portalTypeOverride ?? (isUuid ? "department" : "gate_scanner");
      void session.getToken().then((token) => {
        if (!token) return;
        return fetch(
          `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/team-invites`,
          {
            method: "POST",
            headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              email,
              portalType,
              workstreamId: portalType === "department" && isUuid ? workstreamId : null,
              role: inviteRole,
            }),
          },
        ).catch(() => undefined);
      });
    },
    [dataSource, activeEventId, session, teamMembers],
  );

  const assignDepartmentLead = useCallback(
    (workstreamId: string, memberId: string | undefined) => {
      setDepartmentAssignments((prev) => {
        const current = prev[workstreamId] ?? { memberIds: [] };
        const nextMembers =
          memberId && !current.memberIds.includes(memberId)
            ? [...current.memberIds, memberId]
            : current.memberIds;
        const nextCoLead =
          memberId && current.coLeadId === memberId ? undefined : current.coLeadId;
        const next = {
          ...prev,
          [workstreamId]: {
            ...current,
            leadId: memberId,
            coLeadId: nextCoLead,
            memberIds: nextMembers,
          },
        };
        persistDemo("tick8s-demo-dept-assignments", next);
        return next;
      });
      if (memberId) {
        syncDepartmentInvite(workstreamId, memberId, "lead");
      }
    },
    [persistDemo, syncDepartmentInvite],
  );

  const assignDepartmentCoLead = useCallback(
    (workstreamId: string, memberId: string | undefined) => {
      setDepartmentAssignments((prev) => {
        const current = prev[workstreamId] ?? { memberIds: [] };
        const nextMembers =
          memberId && !current.memberIds.includes(memberId)
            ? [...current.memberIds, memberId]
            : current.memberIds;
        const nextLead =
          memberId && current.leadId === memberId ? undefined : current.leadId;
        const next = {
          ...prev,
          [workstreamId]: {
            ...current,
            leadId: nextLead,
            coLeadId: memberId,
            memberIds: nextMembers,
          },
        };
        persistDemo("tick8s-demo-dept-assignments", next);
        return next;
      });
      if (memberId) {
        syncDepartmentInvite(workstreamId, memberId, "co_lead");
      }
    },
    [persistDemo, syncDepartmentInvite],
  );

  const assignDepartmentMemberWithRole = useCallback(
    (workstreamId: string, memberId: string, deptRole: DepartmentRole, contactEmail?: string, portalTypeOverride?: "department" | "gate_scanner") => {
      setDepartmentAssignments((prev) => {
        const current = prev[workstreamId] ?? { memberIds: [] };
        const nextMembers = current.memberIds.includes(memberId)
          ? current.memberIds
          : [...current.memberIds, memberId];
        let nextLead = current.leadId === memberId ? undefined : current.leadId;
        let nextCoLead = current.coLeadId === memberId ? undefined : current.coLeadId;
        if (deptRole === "lead") nextLead = memberId;
        if (deptRole === "co_lead") nextCoLead = memberId;
        const next = {
          ...prev,
          [workstreamId]: {
            ...current,
            leadId: nextLead,
            coLeadId: nextCoLead,
            memberIds: nextMembers,
          },
        };
        persistDemo("tick8s-demo-dept-assignments", next);
        return next;
      });
      syncDepartmentInvite(workstreamId, memberId, deptRole, contactEmail, portalTypeOverride);
    },
    [persistDemo, syncDepartmentInvite],
  );

  const revokeDepartmentInvite = useCallback(
    (workstreamId: string, memberId: string) => {
      if (dataSource !== "live" || !activeEventId || !session.isSignedIn) return;
      const rawContact = teamMembers.find((m) => m.id === memberId)?.phoneOrEmail ?? "";
      const email = rawContact.trim().toLowerCase();
      const isUuidMember = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(memberId);
      const isUuidWs = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(workstreamId);
      const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!isUuidMember && !hasValidEmail) return;
      void session.getToken().then((token) => {
        if (!token) return;
        return fetch(
          `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEventId)}/team-invites/revoke`,
          {
            method: "POST",
            headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              workstreamId: isUuidWs ? workstreamId : null,
              ...(hasValidEmail ? { email } : {}),
              ...(isUuidMember ? { userId: memberId } : {}),
            }),
          },
        ).catch(() => undefined);
      });
    },
    [dataSource, activeEventId, session, teamMembers],
  );

  const toggleDepartmentMember = useCallback(
    (workstreamId: string, memberId: string) => {
      const current = departmentAssignments[workstreamId] ?? { memberIds: [] };
      const exists = current.memberIds.includes(memberId);
      setDepartmentAssignments((prev) => {
        const cur = prev[workstreamId] ?? { memberIds: [] };
        const already = cur.memberIds.includes(memberId);
        const nextMembers = already
          ? cur.memberIds.filter((id) => id !== memberId)
          : [...cur.memberIds, memberId];
        const nextLead =
          already && cur.leadId === memberId ? undefined : cur.leadId;
        const nextCoLead =
          already && cur.coLeadId === memberId ? undefined : cur.coLeadId;
        const next = {
          ...prev,
          [workstreamId]: {
            ...cur,
            leadId: nextLead,
            coLeadId: nextCoLead,
            memberIds: nextMembers,
          },
        };
        persistDemo("tick8s-demo-dept-assignments", next);
        return next;
      });
      if (exists) {
        revokeDepartmentInvite(workstreamId, memberId);
      } else {
        syncDepartmentInvite(workstreamId, memberId, "crew");
      }
    },
    [departmentAssignments, persistDemo, revokeDepartmentInvite, syncDepartmentInvite],
  );

  const updateDepartmentShift = useCallback(
    (workstreamId: string, shiftNote: string) => {
      setDepartmentAssignments((prev) => {
        const current = prev[workstreamId] ?? { memberIds: [] };
        const next = {
          ...prev,
          [workstreamId]: { ...current, shiftNote },
        };
        persistDemo("tick8s-demo-dept-assignments", next);
        return next;
      });
    },
    [persistDemo],
  );

  const copySquadFromEvent = useCallback(
    async (sourceEventId: string): Promise<number> => {
      if (!sourceEventId || sourceEventId === activeEventId) return 0;
      if (dataSource === "demo") {
        try {
          const rawDepts = window.localStorage.getItem(
            `tick8s-demo-${sourceEventId}-departments`,
          );
          const srcDepts = rawDepts
            ? (JSON.parse(rawDepts) as WorkstreamDto[])
            : DEMO_DEPARTMENTS;
          const rawAssign = window.localStorage.getItem(
            `tick8s-demo-${sourceEventId}-dept-assignments`,
          );
          const srcAssign = rawAssign
            ? (JSON.parse(rawAssign) as Record<string, DepartmentAssignment>)
            : DEMO_DEPT_ASSIGNMENTS;

          let addedCount = 0;
          const idMap: Record<string, string> = {};
          const nextDepts = [...departments];
          for (const d of srcDepts) {
            const existing = nextDepts.find(
              (cur) => cur.name.toLowerCase() === d.name.toLowerCase(),
            );
            if (existing) {
              idMap[d.id] = existing.id;
            } else {
              const newId = `ws-${Date.now()}-${addedCount}`;
              nextDepts.push({
                id: newId,
                eventId: activeEventId || "demo",
                name: d.name,
              });
              idMap[d.id] = newId;
              addedCount += 1;
            }
          }
          setDepartments(nextDepts);
          persistDemo("tick8s-demo-departments", nextDepts);

          setDepartmentAssignments((prev) => {
            const merged = { ...prev };
            for (const [oldId, assign] of Object.entries(srcAssign)) {
              const targetId = idMap[oldId] ?? oldId;
              merged[targetId] = { ...assign };
            }
            persistDemo("tick8s-demo-dept-assignments", merged);
            return merged;
          });
          return addedCount > 0 ? addedCount : srcDepts.length;
        } catch {
          return 0;
        }
      }
      return 0;
    },
    [activeEventId, dataSource, departments, persistDemo],
  );

  const getWorkspaceRosterPreview = useCallback(
    async (sourceWorkspaceId: string): Promise<TeamMemberRow[]> => {
      if (!sourceWorkspaceId) return [];
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(sourceWorkspaceId)}/members`,
            { headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => null);
          if (res?.ok) {
            const json = (await res.json()) as { data?: TeamMemberRow[] };
            if (Array.isArray(json.data)) return json.data;
          }
        }
      }
      try {
        const saved = window.localStorage.getItem(
          `tick8s-demo-ws-${sourceWorkspaceId}-team`,
        );
        if (saved) return JSON.parse(saved) as TeamMemberRow[];
      } catch {
        // Ignore parse errors
      }
      return DEMO_TEAM;
    },
    [dataSource, session],
  );

  const importTeamMembersFromWorkspace = useCallback(
    async (sourceWorkspaceId: string, memberIds: string[]): Promise<number> => {
      if (!sourceWorkspaceId || memberIds.length === 0) return 0;
      const sourceRoster = await getWorkspaceRosterPreview(sourceWorkspaceId);
      const selected = sourceRoster.filter((m) => memberIds.includes(m.id));
      let imported = 0;
      const toCreate: TeamMemberRow[] = [];
      setTeamMembers((prev) => {
        const existingContacts = new Set(
          prev.map((m) => m.phoneOrEmail.trim().toLowerCase()),
        );
        const next = [...prev];
        for (const item of selected) {
          if (item.role === "Owner") continue;
          if (existingContacts.has(item.phoneOrEmail.trim().toLowerCase())) continue;
          const row: TeamMemberRow = {
            ...item,
            id: `tm-${Date.now()}-${imported}`,
            status: "Active",
          };
          next.push(row);
          toCreate.push(row);
          existingContacts.add(item.phoneOrEmail.trim().toLowerCase());
          imported += 1;
        }
        persistDemo("tick8s-demo-team", next, false);
        if (activeWorkspaceId) {
          persistDemo(`tick8s-demo-ws-${activeWorkspaceId}-team`, next, false);
        }
        return next;
      });
      if (dataSource === "live" && activeWorkspaceId && session.isSignedIn && toCreate.length > 0) {
        const token = await session.getToken();
        if (token) {
          await Promise.all(
            toCreate.map((member) =>
              fetch(
                `${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(activeWorkspaceId)}/members`,
                {
                  method: "POST",
                  headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
                  body: JSON.stringify({
                    name: member.name,
                    phoneOrEmail: member.phoneOrEmail,
                    role: member.role,
                  }),
                },
              ).catch(() => undefined),
            ),
          );
        }
      }
      return imported;
    },
    [getWorkspaceRosterPreview, persistDemo, activeWorkspaceId, dataSource, session],
  );

  const updateBankSettings = useCallback(
    async (next: Partial<HostOsModulesContextValue["bankSettings"]>) => {
      let mergedSnapshot: HostOsModulesContextValue["bankSettings"] | null = null;
      setBankSettings((prev) => {
        const merged = { ...prev, ...next };
        mergedSnapshot = merged;
        persistDemo("tick8s-demo-bank", merged, false);
        return merged;
      });
      if (dataSource === "live" && activeWorkspaceId && session.isSignedIn && mergedSnapshot) {
        const token = await session.getToken();
        const snapshot = mergedSnapshot as HostOsModulesContextValue["bankSettings"];
        if (token) {
          const cycleCode =
            snapshot.payoutCycle === "Every Friday (T+2)"
              ? "weekly_friday"
              : snapshot.payoutCycle === "Post-Event Final Settlement"
                ? "instant"
                : "t_plus_2";
          await fetch(
            `${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(activeWorkspaceId)}/payout-settings`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                legalEntityName: snapshot.legalEntityName,
                gstin: snapshot.gstin || null,
                bankName: snapshot.bankName,
                accountMask: snapshot.accountMask,
                ifscCode: snapshot.ifscCode,
                upiVpa: snapshot.upiVpa || null,
                payoutCycle: cycleCode,
              }),
            },
          ).catch(() => undefined);
        }
      }
    },
    [dataSource, activeWorkspaceId, session, persistDemo],
  );

  return (
    <HostOsModulesContext.Provider
      value={{
        departments,
        departmentAssignments,
        tasks,
        runOfShow,
        sponsors,
        vendors,
        promos,
        scannerPins,
        payouts,
        teamMembers,
        bankSettings,
        addDepartment,
        updateDepartmentModules,
        renameDepartment,
        deleteDepartment,
        restoreDefaultDepartments,
        moveTaskStatus,
        addTask,
        updateTask,
        deleteTask,
        addCue,
        updateCue,
        deleteCue,
        addSponsor,
        updateSponsor,
        updateSponsorStatus,
        claimSponsorVipPass,
        deleteSponsor,
        addVendor,
        updateVendor,
        updateVendorStatus,
        deleteVendor,
        addPromo,
        updatePromo,
        deletePromo,
        addScannerPin,
        toggleScannerPin,
        deleteScannerPin,
        addTeamMember,
        updateTeamMemberRole,
        removeTeamMember,
        assignDepartmentLead,
        assignDepartmentCoLead,
        assignDepartmentMemberWithRole,
        toggleDepartmentMember,
        updateDepartmentShift,
        copySquadFromEvent,
        getWorkspaceRosterPreview,
        importTeamMembersFromWorkspace,
        updateBankSettings,
      }}
    >
      {children}
    </HostOsModulesContext.Provider>
  );
}

export function useHostOsModules(): HostOsModulesContextValue {
  const ctx = useContext(HostOsModulesContext);
  if (!ctx) {
    throw new Error(
      "useHostOsModules must be used within HostOsModulesProvider",
    );
  }
  return ctx;
}
