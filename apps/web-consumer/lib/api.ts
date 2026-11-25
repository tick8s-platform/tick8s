import type {
  DigitalPassDto,
  DiscoveryEventDto,
  OrderBreakdown,
  SplitStatusDto,
} from "@tick8s/types";
import {
  demoEvents,
  eventById,
  eventBySlug,
  type DiscoveryEvent,
} from "./demo-data";
import {
  loadLocalOrders,
  loadLocalProfile,
  performLocalErasure,
  saveLocalOrders,
  saveLocalProfile,
} from "./profile-store";
import type {
  ErasureCertificate,
  ProfileOrder,
  UserProfile,
} from "../components/profile/profile-types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function formatEventDateLabel(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const datePart = parsed
    .toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
    .toUpperCase();
  const timePart = parsed.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} · ${timePart}`;
}

function mapDtoToDiscoveryEvent(dto: DiscoveryEventDto): DiscoveryEvent {
  const fallback = demoEvents.find(
    (item) => item.slug === dto.slug || item.id === dto.id,
  );
  const tiers = dto.tiers.map((tier) => ({
    id: tier.id,
    name: tier.name,
    price: tier.priceInr,
    note:
      tier.description ||
      `${tier.remaining} passes available · Offline QR pass`,
    seats: `${tier.remaining} passes left`,
    passesLeft: tier.remaining,
    maxPerOrder: tier.maxPerOrder,
    squadMinQty: tier.squadMinQty,
    squadDiscountPct: tier.squadDiscountPct,
  }));

  return {
    id: dto.id,
    organizationId: dto.organizationId,
    slug: dto.slug,
    title: dto.title,
    district: dto.district,
    state: dto.state,
    venueName: dto.venueName,
    venue: dto.venueName,
    startsAt: dto.startsAt,
    endsAt: dto.endsAt,
    status: dto.status as DiscoveryEvent["status"],
    category: dto.category,
    priceInr: dto.minPriceInr || tiers[0]?.price || 199,
    dateLabel: formatEventDateLabel(dto.startsAt),
    accent: fallback?.accent ?? "mint",
    description: dto.description,
    performers:
      dto.performers.length > 0
        ? dto.performers
        : (fallback?.performers ?? []),
    heroImage:
      dto.heroUrl || fallback?.heroImage || "/assets/hero/genesis.png",
    cardImage:
      dto.posterUrl || fallback?.cardImage || "/assets/events/genesis.png",
    featured: dto.isFeatured,
    ...(dto.offerLabel ? { offerLabel: dto.offerLabel } : {}),
    tags: dto.tags,
    nocVerified: dto.nocVerified,
    tiers,
  };
}

export async function getEvents(params?: {
  q?: string;
  district?: string;
  category?: string;
  date?: "today" | "tomorrow" | "weekend";
  maxPrice?: number;
}): Promise<DiscoveryEvent[]> {
  try {
    const search = new URLSearchParams({ limit: "50" });
    if (params?.q) search.set("q", params.q);
    if (params?.district) search.set("district", params.district);
    if (params?.category) search.set("category", params.category);
    if (params?.date) search.set("date", params.date);
    if (params?.maxPrice !== undefined)
      search.set("maxPrice", String(params.maxPrice));

    const response = await fetch(`${API_URL}/api/v1/events?${search.toString()}`, {
      next: { revalidate: 30 },
    });
    if (!response.ok) throw new Error("Catalog unavailable");
    const payload = (await response.json()) as { data?: DiscoveryEventDto[] };
    if (!payload.data || payload.data.length === 0) {
      return params?.q || params?.category || params?.district ? [] : demoEvents;
    }
    return payload.data.map(mapDtoToDiscoveryEvent);
  } catch {
    return demoEvents;
  }
}

export async function getEvent(slugOrId: string): Promise<DiscoveryEvent> {
  try {
    const response = await fetch(`${API_URL}/api/v1/events/${encodeURIComponent(slugOrId)}`, {
      next: { revalidate: 30 },
    });
    if (!response.ok) throw new Error("Event unavailable");
    const payload = (await response.json()) as { data?: DiscoveryEventDto };
    if (!payload.data) throw new Error("Empty event");
    return mapDtoToDiscoveryEvent(payload.data);
  } catch {
    const byId = demoEvents.find((e) => e.id === slugOrId);
    return byId ?? eventBySlug(slugOrId) ?? eventById(slugOrId);
  }
}

export interface OrderInitiateResult {
  orderId: string;
  gatewayOrderId: string;
  holdKey: string;
  amountPaise: number;
  currency: "INR";
  expiresAt: string;
  expiresInSeconds: number;
  breakdown: OrderBreakdown;
}

export async function initiateOrder(
  body: {
    eventId: string;
    tierId: string;
    quantity: number;
    attendeeName: string;
    attendeePhone: string;
  },
  authToken: string,
): Promise<OrderInitiateResult> {
  const response = await fetch(`${API_URL}/api/v1/orders/initiate`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as {
    status?: string;
    data?: OrderInitiateResult;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Could not reserve passes");
  }
  return payload.data;
}

export async function fetchOrderStatus(
  orderId: string,
  authToken: string,
): Promise<{
  orderId: string;
  status: string;
  holdExpiresAt: string | null;
  amountPaise: number;
  ticketIds: string[];
}> {
  const response = await fetch(
    `${API_URL}/api/v1/orders/${encodeURIComponent(orderId)}/status`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
      cache: "no-store",
    },
  );
  const payload = (await response.json()) as {
    data?: {
      orderId: string;
      status: string;
      holdExpiresAt: string | null;
      amountPaise: number;
      ticketIds: string[];
    };
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Order status unavailable");
  }
  return payload.data;
}

export async function releaseOrderHold(
  orderId: string,
  authToken: string,
  details?: { tierId: string; quantity: number },
): Promise<void> {
  await fetch(`${API_URL}/api/v1/orders/${encodeURIComponent(orderId)}/release`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
      ...(details ? { "content-type": "application/json" } : {}),
    },
    ...(details ? { body: JSON.stringify(details) } : {}),
  }).catch(() => {});
}

export async function initiateSplitOrder(
  body: {
    eventId: string;
    tierId: string;
    quantity: number;
    attendeeName: string;
    attendeePhone: string;
    members: Array<{ name: string; phone?: string; amountPaise: number }>;
  },
  authToken: string,
): Promise<SplitStatusDto> {
  const response = await fetch(`${API_URL}/api/v1/orders/split/initiate`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as {
    data?: SplitStatusDto;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Could not create squad split");
  }
  return payload.data;
}

export async function fetchSplitStatus(token: string): Promise<SplitStatusDto> {
  const response = await fetch(
    `${API_URL}/api/v1/splits/${encodeURIComponent(token)}`,
    { cache: "no-store" },
  );
  const payload = (await response.json()) as {
    data?: SplitStatusDto;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Split session not found");
  }
  return payload.data;
}

export async function paySplitShare(
  token: string,
  shareId: string,
  body: { payerName?: string; payerPhone?: string; coverRemaining?: boolean },
): Promise<{
  gatewayOrderId: string;
  amountPaise: number;
  currency: "INR";
  shareIds: string[];
  expiresAt: string;
}> {
  const response = await fetch(
    `${API_URL}/api/v1/splits/${encodeURIComponent(token)}/shares/${encodeURIComponent(shareId)}/pay`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  const payload = (await response.json()) as {
    data?: {
      gatewayOrderId: string;
      amountPaise: number;
      currency: "INR";
      shareIds: string[];
      expiresAt: string;
    };
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Could not initiate share payment");
  }
  return payload.data;
}

export async function fetchDigitalPass(
  ticketId: string,
  authToken: string,
): Promise<DigitalPassDto> {
  const response = await fetch(
    `${API_URL}/api/v1/tickets/${encodeURIComponent(ticketId)}/pass`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
      cache: "no-store",
    },
  );
  const payload = (await response.json()) as {
    data?: DigitalPassDto;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Pass not found");
  }
  return payload.data;
}

export interface ProfileSyncResult {
  profile: UserProfile;
  orders: ProfileOrder[];
  source: "live" | "local";
}

export async function fetchProfileAndOrders(
  authToken?: string | null,
): Promise<ProfileSyncResult> {
  const localProfile = loadLocalProfile();
  const localOrders = loadLocalOrders();

  if (!authToken) {
    return {
      profile: localProfile,
      orders: localOrders,
      source: "local",
    };
  }

  try {
    const headers: HeadersInit = {
      Authorization: `Bearer ${authToken}`,
    };
    const [profileRes, ordersRes] = await Promise.all([
      fetch(`${API_URL}/api/v1/users/me/profile`, { headers, cache: "no-store" }),
      fetch(`${API_URL}/api/v1/users/me/orders`, { headers, cache: "no-store" }),
    ]);

    if (!profileRes.ok || !ordersRes.ok) {
      throw new Error("Profile API unavailable");
    }

    const profileJson = (await profileRes.json()) as {
      data?: {
        userId?: string;
        fullName?: string;
        phone?: string;
        email?: string;
        homeDistrict?: UserProfile["homeDistrict"];
        institutionName?: string;
        studentRollNo?: string;
        memberSince?: string;
        isStudentVerified?: boolean;
      };
    };
    const ordersJson = (await ordersRes.json()) as {
      data?: Array<{
        id: string;
        eventId: string;
        title: string;
        slug: string;
        venue: string;
        district: string;
        eventDate: string;
        createdAt: string;
        grossInr: number;
        discountInr: number;
        platformFeeInr: number;
        amountInr: number;
        paymentMode: string;
        status: string;
        ticketCount: number;
        ticketId: string;
        tierName: string;
      }>;
    };

    const mergedProfile: UserProfile = {
      ...localProfile,
      ...(profileJson.data?.userId ? { userId: profileJson.data.userId } : {}),
      ...(profileJson.data?.fullName
        ? { fullName: profileJson.data.fullName }
        : {}),
      ...(profileJson.data?.phone ? { phone: profileJson.data.phone } : {}),
      ...(profileJson.data?.email ? { email: profileJson.data.email } : {}),
      ...(profileJson.data?.homeDistrict
        ? { homeDistrict: profileJson.data.homeDistrict }
        : {}),
      ...(profileJson.data?.institutionName
        ? { institutionName: profileJson.data.institutionName }
        : {}),
      ...(profileJson.data?.studentRollNo
        ? { studentRollNo: profileJson.data.studentRollNo }
        : {}),
      ...(profileJson.data?.memberSince
        ? {
            memberSince: new Date(
              profileJson.data.memberSince,
            ).toLocaleDateString("en-IN", {
              month: "short",
              year: "numeric",
            }),
          }
        : {}),
      studentVerificationStatus: profileJson.data?.isStudentVerified
        ? "verified"
        : localProfile.studentVerificationStatus,
    };

    const apiOrders: ProfileOrder[] = (ordersJson.data ?? []).map((item) => {
      const gstInr = Math.max(
        0,
        item.amountInr - (item.grossInr - item.discountInr + item.platformFeeInr),
      );
      const matchedEvent = eventById(item.eventId);
      return {
        id: item.id,
        eventId: item.eventId,
        eventSlug: item.slug || matchedEvent.slug,
        title: item.title,
        venueName: item.venue,
        district: item.district,
        eventDate: item.eventDate,
        orderedAt: item.createdAt,
        tierName: item.tierName,
        quantity: Math.max(1, item.ticketCount),
        grossInr: item.grossInr,
        discountInr: item.discountInr,
        platformFeeInr: item.platformFeeInr,
        gstInr,
        amountInr: item.amountInr,
        paymentMode:
          item.paymentMode === "cash"
            ? "Promoter Cash POS"
            : "UPI · Razorpay Route",
        status:
          item.status === "refunded"
            ? "Refunded"
            : item.status === "pending"
              ? "Pending"
              : "Paid",
        ticketId: item.ticketId,
        serial: item.ticketId.slice(0, 6).toUpperCase(),
        scanStatus: item.status === "refunded" ? "refunded" : "valid",
        cardImage: matchedEvent.cardImage,
      };
    });

    saveLocalProfile(mergedProfile);
    saveLocalOrders(apiOrders);

    return {
      profile: mergedProfile,
      orders: apiOrders,
      source: "live",
    };
  } catch {
    return {
      profile: localProfile,
      orders: localOrders,
      source: "local",
    };
  }
}

export async function persistUserProfile(
  profile: UserProfile,
  authToken?: string | null,
): Promise<{ profile: UserProfile; syncedToApi: boolean }> {
  saveLocalProfile(profile);
  if (!authToken) {
    return { profile, syncedToApi: false };
  }

  try {
    const response = await fetch(`${API_URL}/api/v1/users/me/profile`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        fullName: profile.fullName,
        ...(profile.email ? { email: profile.email } : {}),
        ...(profile.institutionName
          ? { institutionName: profile.institutionName }
          : {}),
        ...(profile.studentRollNo
          ? { studentRollNo: profile.studentRollNo }
          : {}),
        homeDistrict: profile.homeDistrict,
      }),
    });
    if (!response.ok) throw new Error("Profile update failed");
    return { profile, syncedToApi: true };
  } catch {
    return { profile, syncedToApi: false };
  }
}

export async function executeDpdpErasure(
  orders: ProfileOrder[],
  authToken?: string | null,
): Promise<ErasureCertificate> {
  if (authToken) {
    const response = await fetch(`${API_URL}/api/v1/users/me`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!response.ok) {
      const errJson = (await response.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      throw new Error(
        errJson.error?.message ?? "Account erasure was blocked by server policy.",
      );
    }
    const result = (await response.json()) as {
      data?: {
        certificateHash?: string;
        erasedAt?: string;
        ticketsAnonymized?: number;
        financialRecordsPreserved?: number;
      };
    };
    const localCert = await performLocalErasure(orders);
    return {
      certificateHash: result.data?.certificateHash ?? localCert.certificateHash,
      erasedAt: result.data?.erasedAt ?? localCert.erasedAt,
      ticketsAnonymized:
        result.data?.ticketsAnonymized ?? localCert.ticketsAnonymized,
      financialRecordsPreserved:
        result.data?.financialRecordsPreserved ??
        localCert.financialRecordsPreserved,
    };
  }
  return performLocalErasure(orders);
}
