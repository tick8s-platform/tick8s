import type {
  OrganizerAttendeeItemDto,
  OrganizerEventDetailsDto,
  OrganizerEventItemDto,
  OrganizerEventSummaryDto,
  OrganizerLiveStatsDto,
  OrganizerPromoterItemDto,
  OrganizerWorkspaceDto,
  UpdateEventDetailsInput,
} from "@tick8s/types";

import {
  DEFAULT_QUICK_CREATE_POSTER,
  QUICK_CREATE_GALLERY_IMAGES,
} from "@/components/quick-create/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface AttendeesPageResult {
  items: OrganizerAttendeeItemDto[];
  total: number;
  page: number;
  limit: number;
}

export interface IssueCompTicketInput {
  tierId: string;
  attendeeName: string;
  attendeePhone: string;
  notes?: string;
}

export interface IssuedCompTicketResult {
  ticketId: string;
  orderId: string;
  serialNumber: string;
  attendeeName: string;
  attendeePhone: string;
  tierName: string;
  status: string;
  issuedAt: string;
}

export interface NocPdfInput {
  title: string;
  venueName: string;
  venueAddress: string;
  startsAt: string;
  endsAt: string;
  district: string;
  state: string;
  category: string;
  expectedAttendees: number;
  securityDeployment: string;
  organizerName: string;
  authority: "police" | "sdo";
}

async function fetchAuthJson<T>(
  path: string,
  authToken: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${authToken}`,
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as {
    status?: string;
    data?: T;
    error?: { message?: string };
  };

  if (!response.ok || payload.data === undefined) {
    throw new Error(
      payload.error?.message ?? `Organizer API request failed (${response.status})`,
    );
  }

  return payload.data;
}

export async function fetchOrganizerWorkspaces(
  authToken: string,
): Promise<OrganizerWorkspaceDto[]> {
  return fetchAuthJson<OrganizerWorkspaceDto[]>(
    "/api/v1/organizer/workspaces",
    authToken,
  );
}

export async function fetchOrganizerEvents(
  authToken: string,
  organizationId?: string,
): Promise<OrganizerEventItemDto[]> {
  const qs = organizationId
    ? `?organizationId=${encodeURIComponent(organizationId)}`
    : "";
  return fetchAuthJson<OrganizerEventItemDto[]>(
    `/api/v1/organizer/events${qs}`,
    authToken,
  );
}

export async function fetchOrganizerEventSummary(
  authToken: string,
  eventId: string,
): Promise<OrganizerEventSummaryDto> {
  return fetchAuthJson<OrganizerEventSummaryDto>(
    `/api/v1/organizer/events/${encodeURIComponent(eventId)}/summary`,
    authToken,
  );
}

export async function fetchOrganizerLiveStats(
  authToken: string,
  eventId: string,
): Promise<OrganizerLiveStatsDto> {
  return fetchAuthJson<OrganizerLiveStatsDto>(
    `/api/v1/organizer/events/${encodeURIComponent(eventId)}/live-stats`,
    authToken,
  );
}

export async function fetchOrganizerPromoters(
  authToken: string,
  eventId: string,
): Promise<OrganizerPromoterItemDto[]> {
  return fetchAuthJson<OrganizerPromoterItemDto[]>(
    `/api/v1/organizer/events/${encodeURIComponent(eventId)}/promoters`,
    authToken,
  );
}

export async function fetchOrganizerAttendees(
  authToken: string,
  eventId: string,
  params: {
    page?: number;
    limit?: number;
    search?: string;
    tierId?: string;
    status?: string;
  } = {},
): Promise<AttendeesPageResult> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.search) searchParams.set("search", params.search);
  if (params.tierId) searchParams.set("tierId", params.tierId);
  if (params.status) searchParams.set("status", params.status);
  const qs = searchParams.toString();
  return fetchAuthJson<AttendeesPageResult>(
    `/api/v1/organizer/events/${encodeURIComponent(eventId)}/attendees${qs ? `?${qs}` : ""}`,
    authToken,
  );
}

export async function issueOrganizerCompTicket(
  authToken: string,
  eventId: string,
  input: IssueCompTicketInput,
): Promise<IssuedCompTicketResult> {
  return fetchAuthJson<IssuedCompTicketResult>(
    `/api/v1/organizer/events/${encodeURIComponent(eventId)}/comp-ticket`,
    authToken,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function verifyOrganizerSettlementOtp(
  authToken: string,
  settlementId: string,
  otp: string,
): Promise<{ settlementId: string; reconciled: boolean }> {
  return fetchAuthJson<{ settlementId: string; reconciled: boolean }>(
    "/api/v1/organizer/settlement/verify-otp",
    authToken,
    {
      method: "POST",
      body: JSON.stringify({ settlementId, otp }),
    },
  );
}

export async function fetchOrganizerEventDetails(
  authToken: string,
  eventId: string,
): Promise<OrganizerEventDetailsDto> {
  return fetchAuthJson<OrganizerEventDetailsDto>(
    `/api/v1/organizer/events/${encodeURIComponent(eventId)}/details`,
    authToken,
  );
}

export async function updateOrganizerEventDetails(
  authToken: string,
  eventId: string,
  input: UpdateEventDetailsInput,
): Promise<OrganizerEventDetailsDto> {
  return fetchAuthJson<OrganizerEventDetailsDto>(
    `/api/v1/organizer/events/${encodeURIComponent(eventId)}/details`,
    authToken,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function downloadOrganizerNocPdf(
  authToken: string,
  input: NocPdfInput,
): Promise<Blob> {
  const response = await fetch(
    `${API_URL}/api/v1/organizer/compliance/generate-noc-pdf`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(input),
    },
  );
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(
      payload.error?.message ?? "Failed to generate Police / SDO NOC PDF",
    );
  }
  return response.blob();
}

// ---------------------------------------------------------------------------
// Interactive Prototype Demo Dataset (Genesis Fest '26 · Sasaram Ground Zero)
// ---------------------------------------------------------------------------

const DEMO_ORG_ID = "a0000000-0000-4000-8000-000000000001";
const DEMO_EVENT_1_ID = "11111111-1111-4111-8111-111111111111";
const DEMO_EVENT_2_ID = "11111111-1111-4111-8111-111111111112";
const DEMO_TIER_GA_ID = "22222222-2222-4222-8222-222222222201";
const DEMO_TIER_VIP_ID = "22222222-2222-4222-8222-222222222202";
const DEMO_TIER_STAGE_ID = "22222222-2222-4222-8222-222222222203";

export const DEMO_WORKSPACES: OrganizerWorkspaceDto[] = [
  {
    id: DEMO_ORG_ID,
    clerkOrgId: "org_demo_shershah",
    name: "Shershah Cultural Society",
    slug: "shershah-cultural-society",
    logoUrl: null,
    role: "owner",
    activeEventsCount: 2,
    totalTicketsSold: 3842,
    grossRevenueInr: 1921000,
  },
];

export const DEMO_EVENTS: OrganizerEventItemDto[] = [
  {
    id: DEMO_EVENT_1_ID,
    organizationId: DEMO_ORG_ID,
    slug: "genesis-fest-rohtas-after-dark",
    title: "Genesis Fest '26",
    description:
      "Flagship 2-day regional music, indie showcase & DJ arena at Sasaram Stadium Ground.",
    status: "live",
    category: "Music & Concerts",
    startsAt: "2026-12-19T17:00:00+05:30",
    endsAt: "2026-12-19T23:30:00+05:30",
    doorsOpenAt: "2026-12-19T16:00:00+05:30",
    venueName: "Sasaram Stadium Ground",
    venueAddress: "Grand Trunk Road, Fazalganj, Sasaram, Bihar 821115",
    district: "Sasaram",
    state: "Bihar",
    posterUrl: DEFAULT_QUICK_CREATE_POSTER,
    heroUrl: DEFAULT_QUICK_CREATE_POSTER,
    ticketsSold: 3842,
    totalCapacity: 5000,
    grossRevenueInr: 1921000,
    tiers: [
      {
        id: DEMO_TIER_GA_ID,
        name: "General Entry",
        priceInr: 399,
        seatsSold: 2940,
        totalCapacity: 3800,
      },
      {
        id: DEMO_TIER_VIP_ID,
        name: "VIP Lounge",
        priceInr: 899,
        seatsSold: 742,
        totalCapacity: 900,
      },
      {
        id: DEMO_TIER_STAGE_ID,
        name: "Fan Pit & Backstage",
        priceInr: 1499,
        seatsSold: 160,
        totalCapacity: 300,
      },
    ],
  },
  {
    id: DEMO_EVENT_2_ID,
    organizationId: DEMO_ORG_ID,
    slug: "rohtas-comedy-open-mic-vol-4",
    title: "Rohtas Comedy Night Vol. 4",
    description: "Stand-up showcase featuring Bihar & Varanasi touring comics.",
    status: "upcoming",
    category: "Comedy",
    startsAt: "2026-12-27T19:00:00+05:30",
    endsAt: "2026-12-27T21:45:00+05:30",
    doorsOpenAt: "2026-12-27T18:15:00+05:30",
    venueName: "Town Hall Auditorium",
    venueAddress: "Post Office Chowk, Sasaram, Bihar 821115",
    district: "Sasaram",
    state: "Bihar",
    posterUrl: QUICK_CREATE_GALLERY_IMAGES[0],
    heroUrl: QUICK_CREATE_GALLERY_IMAGES[1],
    ticketsSold: 318,
    totalCapacity: 450,
    grossRevenueInr: 95082,
    tiers: [
      {
        id: "22222222-2222-4222-8222-222222222204",
        name: "Auditorium Standard",
        priceInr: 299,
        seatsSold: 318,
        totalCapacity: 450,
      },
    ],
  },
];

export const DEMO_EVENT_SUMMARIES: Record<string, OrganizerEventSummaryDto> = {
  [DEMO_EVENT_1_ID]: {
    eventId: DEMO_EVENT_1_ID,
    title: "Genesis Fest '26",
    slug: "genesis-fest-rohtas-after-dark",
    status: "live",
    startsAt: "2026-12-19T17:00:00+05:30",
    endsAt: "2026-12-19T23:30:00+05:30",
    doorsOpenAt: "2026-12-19T16:00:00+05:30",
    venueName: "Sasaram Stadium Ground",
    district: "Sasaram",
    totalCapacity: 5000,
    ticketsSold: 3842,
    scannedCount: 1248,
    grossRevenueInr: 1921000,
    netPayoutInr: 1864330,
    cashFloatingInr: 94000,
    cashInSafeInr: 257000,
    activePromotersCount: 15,
    activeBouncersCount: 8,
    tiers: DEMO_EVENTS[0]!.tiers,
    recentSales: [
      {
        timestamp: "2026-12-19T16:48:00+05:30",
        quantity: 4,
        amountInr: 1596,
        tierName: "General Entry",
        channel: "online_upi",
      },
      {
        timestamp: "2026-12-19T16:42:00+05:30",
        quantity: 2,
        amountInr: 1798,
        tierName: "VIP Lounge",
        channel: "promoter_cash",
      },
      {
        timestamp: "2026-12-19T16:37:00+05:30",
        quantity: 1,
        amountInr: 0,
        tierName: "Fan Pit & Backstage",
        channel: "comp_vip",
      },
      {
        timestamp: "2026-12-19T16:25:00+05:30",
        quantity: 3,
        amountInr: 1197,
        tierName: "General Entry",
        channel: "online_upi",
      },
    ],
  },
  [DEMO_EVENT_2_ID]: {
    eventId: DEMO_EVENT_2_ID,
    title: "Rohtas Comedy Night Vol. 4",
    slug: "rohtas-comedy-open-mic-vol-4",
    status: "upcoming",
    startsAt: "2026-12-27T19:00:00+05:30",
    endsAt: "2026-12-27T21:45:00+05:30",
    doorsOpenAt: "2026-12-27T18:15:00+05:30",
    venueName: "Town Hall Auditorium",
    district: "Sasaram",
    totalCapacity: 450,
    ticketsSold: 318,
    scannedCount: 0,
    grossRevenueInr: 95082,
    netPayoutInr: 92277,
    cashFloatingInr: 12500,
    cashInSafeInr: 18000,
    activePromotersCount: 6,
    activeBouncersCount: 2,
    tiers: DEMO_EVENTS[1]!.tiers,
    recentSales: [
      {
        timestamp: "2026-12-19T15:20:00+05:30",
        quantity: 2,
        amountInr: 598,
        tierName: "Auditorium Standard",
        channel: "online_upi",
      },
    ],
  },
};

export const DEMO_LIVE_STATS: Record<string, OrganizerLiveStatsDto> = {
  [DEMO_EVENT_1_ID]: {
    eventId: DEMO_EVENT_1_ID,
    totalCapacity: 5000,
    currentInsideVenue: 1248,
    ingressVelocityPerMinute: 35,
    gates: [
      {
        gateId: "gate-main",
        gateName: "Main Gate (North)",
        totalScanned: 682,
        currentSpeedPerMin: 19,
        activeBouncersCount: 4,
        bleMeshHealthy: true,
      },
      {
        gateId: "gate-vip",
        gateName: "VIP Lounge Gate",
        totalScanned: 318,
        currentSpeedPerMin: 9,
        activeBouncersCount: 2,
        bleMeshHealthy: true,
      },
      {
        gateId: "gate-east",
        gateName: "Gate 2 (Campus East)",
        totalScanned: 248,
        currentSpeedPerMin: 7,
        activeBouncersCount: 2,
        bleMeshHealthy: true,
      },
    ],
    recentIncidents: [
      {
        id: "inc-101",
        timestamp: "2026-12-19T18:24:02+05:30",
        type: "VALID_ENTRY",
        ticketSerialNumber: "T8-4891",
        gateName: "VIP Lounge Gate",
        attendeeName: "Aman S.",
      },
      {
        id: "inc-102",
        timestamp: "2026-12-19T18:23:45+05:30",
        type: "VALID_ENTRY",
        ticketSerialNumber: "T8-4890",
        gateName: "Main Gate (North)",
        attendeeName: "Priya R.",
      },
      {
        id: "inc-103",
        timestamp: "2026-12-19T18:22:12+05:30",
        type: "DUPLICATE_REJECTED",
        ticketSerialNumber: "T8-3104",
        gateName: "Main Gate (North)",
        attendeeName: "Kabir M.",
      },
      {
        id: "inc-104",
        timestamp: "2026-12-19T18:20:55+05:30",
        type: "VALID_ENTRY",
        ticketSerialNumber: "T8-4886",
        gateName: "VIP Lounge Gate",
        attendeeName: "Sneha K.",
      },
      {
        id: "inc-105",
        timestamp: "2026-12-19T18:19:10+05:30",
        type: "VALID_ENTRY",
        ticketSerialNumber: "T8-4881",
        gateName: "Gate 2 (Campus East)",
        attendeeName: "Rahul T.",
      },
    ],
  },
  [DEMO_EVENT_2_ID]: {
    eventId: DEMO_EVENT_2_ID,
    totalCapacity: 450,
    currentInsideVenue: 0,
    ingressVelocityPerMinute: 0,
    gates: [
      {
        gateId: "gate-auditorium",
        gateName: "Auditorium Foyer",
        totalScanned: 0,
        currentSpeedPerMin: 0,
        activeBouncersCount: 2,
        bleMeshHealthy: true,
      },
    ],
    recentIncidents: [],
  },
};

export const DEMO_PROMOTERS: OrganizerPromoterItemDto[] = [
  {
    id: "55555555-5555-4555-8555-555555555501",
    userId: "66666666-6666-4666-8666-666666666601",
    name: "Aman Singh",
    phone: "+919835201410",
    referralCode: "AMAN26",
    ticketsSold: 284,
    cashCollectedInr: 142000,
    currentFloatInr: 0,
    maxDailyFloatInr: 10000,
    commissionEarnedInr: 7100,
    commissionRatePercent: 5,
    isActive: true,
    lastActiveAt: "2026-12-19T17:40:00+05:30",
  },
  {
    id: "55555555-5555-4555-8555-555555555502",
    userId: "66666666-6666-4666-8666-666666666602",
    name: "Priya Raj",
    phone: "+919835201422",
    referralCode: "PRIYA26",
    ticketsSold: 188,
    cashCollectedInr: 94000,
    currentFloatInr: 8600,
    maxDailyFloatInr: 10000,
    commissionEarnedInr: 4700,
    commissionRatePercent: 5,
    isActive: true,
    lastActiveAt: "2026-12-19T18:10:00+05:30",
  },
  {
    id: "55555555-5555-4555-8555-555555555503",
    userId: "66666666-6666-4666-8666-666666666603",
    name: "Kabir Mishra",
    phone: "+919835201438",
    referralCode: "KABIR26",
    ticketsSold: 230,
    cashCollectedInr: 115000,
    currentFloatInr: 0,
    maxDailyFloatInr: 10000,
    commissionEarnedInr: 5750,
    commissionRatePercent: 5,
    isActive: true,
    lastActiveAt: "2026-12-19T16:50:00+05:30",
  },
  {
    id: "55555555-5555-4555-8555-555555555504",
    userId: "66666666-6666-4666-8666-666666666604",
    name: "Riya Verma",
    phone: "+919835201491",
    referralCode: "RIYA26",
    ticketsSold: 112,
    cashCollectedInr: 48400,
    currentFloatInr: 9200,
    maxDailyFloatInr: 10000,
    commissionEarnedInr: 2420,
    commissionRatePercent: 5,
    isActive: true,
    lastActiveAt: "2026-12-19T18:18:00+05:30",
  },
];

export const DEMO_ATTENDEES: OrganizerAttendeeItemDto[] = [
  {
    ticketId: "77777777-7777-4777-8777-777777777701",
    orderId: "88888888-8888-4888-8888-888888888801",
    serialNumber: "T8-4891",
    attendeeName: "Aman Sharma",
    attendeePhone: "+919801122334",
    attendeeRollNo: "CSE-22-041",
    attendeeInstitution: "Shershah Engineering College",
    tierId: DEMO_TIER_VIP_ID,
    tierName: "VIP Lounge",
    tierPriceInr: 899,
    status: "scanned",
    scannedAt: "2026-12-19T18:24:02+05:30",
    scannedGate: "VIP Lounge Gate",
    issuedAt: "2026-12-14T11:20:00+05:30",
    paymentMethod: "online_upi",
  },
  {
    ticketId: "77777777-7777-4777-8777-777777777702",
    orderId: "88888888-8888-4888-8888-888888888802",
    serialNumber: "T8-4890",
    attendeeName: "Priya Ranjan",
    attendeePhone: "+919801122399",
    attendeeRollNo: "ECE-23-018",
    attendeeInstitution: "S.P. Jain College Sasaram",
    tierId: DEMO_TIER_GA_ID,
    tierName: "General Entry",
    tierPriceInr: 399,
    status: "scanned",
    scannedAt: "2026-12-19T18:23:45+05:30",
    scannedGate: "Main Gate (North)",
    issuedAt: "2026-12-15T16:05:00+05:30",
    paymentMethod: "promoter_cash",
  },
  {
    ticketId: "77777777-7777-4777-8777-777777777703",
    orderId: "88888888-8888-4888-8888-888888888803",
    serialNumber: "T8-4889",
    attendeeName: "Sneha Kumari",
    attendeePhone: "+919123456780",
    attendeeRollNo: null,
    attendeeInstitution: "Gopal Narayan Singh Univ",
    tierId: DEMO_TIER_VIP_ID,
    tierName: "VIP Lounge",
    tierPriceInr: 899,
    status: "scanned",
    scannedAt: "2026-12-19T18:20:55+05:30",
    scannedGate: "VIP Lounge Gate",
    issuedAt: "2026-12-16T09:30:00+05:30",
    paymentMethod: "online_upi",
  },
  {
    ticketId: "77777777-7777-4777-8777-777777777704",
    orderId: "88888888-8888-4888-8888-888888888804",
    serialNumber: "T8-4888",
    attendeeName: "Vikash Tiwari",
    attendeePhone: "+919934120088",
    attendeeRollNo: "ME-22-077",
    attendeeInstitution: "Shershah Engineering College",
    tierId: DEMO_TIER_STAGE_ID,
    tierName: "Fan Pit & Backstage",
    tierPriceInr: 1499,
    status: "valid",
    scannedAt: null,
    scannedGate: null,
    issuedAt: "2026-12-17T20:15:00+05:30",
    paymentMethod: "comp_vip",
  },
  {
    ticketId: "77777777-7777-4777-8777-777777777705",
    orderId: "88888888-8888-4888-8888-888888888805",
    serialNumber: "T8-4887",
    attendeeName: "Ananya Gupta",
    attendeePhone: "+919708123456",
    attendeeRollNo: null,
    attendeeInstitution: null,
    tierId: DEMO_TIER_GA_ID,
    tierName: "General Entry",
    tierPriceInr: 399,
    status: "valid",
    scannedAt: null,
    scannedGate: null,
    issuedAt: "2026-12-18T14:40:00+05:30",
    paymentMethod: "online_upi",
  },
];
