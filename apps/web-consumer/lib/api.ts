import type {
  ArtistDto,
  CloudinarySignatureDto,
  DigitalPassDto,
  DiscoveryEventDto,
  OrderBreakdown,
  OrderPassesDto,
  QuickCreateEventInput,
  QuickCreateEventResult,
  TransferClaimPreviewDto,
  TransferClaimResultDto,
  TransferInitiateResponseDto,
} from "@tick8s/types";
import {
  allArtists,
  artistBySlug,
  demoEvents,
  eventById,
  eventBySlug,
  type DistrictArtist,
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
    ...(dto.venueAddress ? { venueAddress: dto.venueAddress } : {}),
    ...(dto.doorsOpenAt ? { doorsOpenAt: dto.doorsOpenAt } : {}),
    ...(dto.faqs ? { faqs: dto.faqs } : {}),
    ...(dto.termsAndConditions ? { termsAndConditions: dto.termsAndConditions } : {}),
    ...(dto.gateRules ? { gateRules: dto.gateRules } : {}),
    ...(dto.facilities ? { facilities: dto.facilities } : {}),
    ...(dto.galleryUrls ? { galleryUrls: dto.galleryUrls } : {}),
    ...(dto.languages ? { languages: dto.languages } : {}),
    ...(dto.ageRestriction ? { ageRestriction: dto.ageRestriction } : {}),
    ...(dto.highlightNotes ? { highlightNotes: dto.highlightNotes } : {}),
    ...(dto.scheduleSteps ? { scheduleSteps: dto.scheduleSteps } : {}),
  };
}

function filterDemoEvents(params?: {
  q?: string;
  district?: string;
  category?: string;
  date?: "today" | "tomorrow" | "weekend";
  maxPrice?: number;
}): DiscoveryEvent[] {
  return demoEvents.filter((event) => {
    if (params?.q) {
      const q = params.q.trim().toLowerCase();
      const haystack = `${event.title} ${event.venue} ${event.district} ${event.category} ${event.performers.join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (
      params?.district &&
      params.district.toLowerCase() !== "all" &&
      event.district.toLowerCase() !== params.district.toLowerCase()
    ) {
      return false;
    }
    if (
      params?.category &&
      params.category.toLowerCase() !== "all" &&
      event.category.toLowerCase() !== params.category.toLowerCase()
    ) {
      return false;
    }
    if (
      params?.maxPrice !== undefined &&
      event.priceInr > params.maxPrice
    ) {
      return false;
    }
    return true;
  });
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
    const liveEvents = (payload.data ?? []).map(mapDtoToDiscoveryEvent);
    const seenIds = new Set(liveEvents.map((e) => e.id));
    const seenSlugs = new Set(liveEvents.map((e) => e.slug));
    const demoExtras = filterDemoEvents(params).filter(
      (e) => !seenIds.has(e.id) && !seenSlugs.has(e.slug),
    );
    return [...liveEvents, ...demoExtras];
  } catch {
    return filterDemoEvents(params);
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

function mapDtoToArtist(dto: ArtistDto): DistrictArtist {
  const fallback = artistBySlug(dto.slug);
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    roleTitle: dto.roleTitle,
    genre: dto.genre,
    initials: dto.initials,
    district: dto.district,
    state: dto.state,
    bio: dto.bio,
    expertise: dto.expertise,
    languages: dto.languages,
    setDuration: dto.setDuration,
    ...(dto.instagramHandle ? { instagramHandle: dto.instagramHandle } : {}),
    ...(dto.imageUrl ? { image: dto.imageUrl } : fallback?.image ? { image: fallback.image } : {}),
    tone: dto.tone,
    featuredCarousel: dto.featuredCarousel,
    starAverage: dto.starAverage,
    starCount: dto.starCount,
    followerCount: dto.followerCount,
    pastAppearances:
      dto.pastAppearances.length > 0
        ? dto.pastAppearances
        : (fallback?.pastAppearances ?? []),
  };
}

export async function getArtists(params?: {
  district?: string;
  featuredOnly?: boolean;
}): Promise<DistrictArtist[]> {
  try {
    const search = new URLSearchParams();
    if (params?.district) search.set("district", params.district);
    if (params?.featuredOnly) search.set("featured", "true");
    const qs = search.toString();
    const response = await fetch(
      `${API_URL}/api/v1/artists${qs ? `?${qs}` : ""}`,
      { next: { revalidate: 30 } },
    );
    if (!response.ok) throw new Error("Artists catalog unavailable");
    const payload = (await response.json()) as { data?: ArtistDto[] };
    const liveArtists = (payload.data ?? []).map(mapDtoToArtist);
    const seenSlugs = new Set(liveArtists.map((a) => a.slug));
    const demoArtists = allArtists.filter((artist) => {
      if (seenSlugs.has(artist.slug)) return false;
      if (params?.featuredOnly && !artist.featuredCarousel) return false;
      if (
        params?.district &&
        params.district.toLowerCase() !== "all" &&
        artist.district.toLowerCase() !== params.district.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
    return [...liveArtists, ...demoArtists];
  } catch {
    return allArtists.filter((artist) => {
      if (params?.featuredOnly && !artist.featuredCarousel) return false;
      if (
        params?.district &&
        params.district.toLowerCase() !== "all" &&
        artist.district.toLowerCase() !== params.district.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }
}

export async function getArtistDetail(
  slug: string,
  clientKey?: string,
): Promise<{
  artist: DistrictArtist;
  events: DiscoveryEvent[];
  userStars: number | null;
  isFollowing: boolean;
} | null> {
  try {
    const qs = clientKey ? `?clientKey=${encodeURIComponent(clientKey)}` : "";
    const response = await fetch(
      `${API_URL}/api/v1/artists/${encodeURIComponent(slug)}${qs}`,
      { cache: "no-store" },
    );
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Artist lookup failed");
    const payload = (await response.json()) as {
      data?: {
        artist: ArtistDto;
        events: DiscoveryEventDto[];
      };
    };
    if (!payload.data) throw new Error("Empty artist response");
    return {
      artist: mapDtoToArtist(payload.data.artist),
      events: payload.data.events.map(mapDtoToDiscoveryEvent),
      userStars: payload.data.artist.userStars,
      isFollowing: payload.data.artist.isFollowing,
    };
  } catch {
    const localArtist = artistBySlug(slug);
    if (!localArtist) return null;
    const allEvents = await getEvents();
    const lowerName = localArtist.name.toLowerCase();
    const matching = allEvents.filter((event) =>
      event.performers.some((p) => p.toLowerCase() === lowerName),
    );
    return {
      artist: localArtist,
      events: matching,
      userStars: null,
      isFollowing: false,
    };
  }
}

export interface ArtistEngagementUpdate {
  starAverage: number;
  starCount: number;
  followerCount: number;
  userStars: number | null;
  isFollowing: boolean;
  syncedToApi: boolean;
}

export async function submitArtistStars(
  slug: string,
  stars: number | null,
  clientKey: string,
  authToken?: string | null,
): Promise<ArtistEngagementUpdate | null> {
  try {
    const headers: HeadersInit = {
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    };
    const response =
      stars === null
        ? await fetch(
            `${API_URL}/api/v1/artists/${encodeURIComponent(slug)}/star?clientKey=${encodeURIComponent(clientKey)}`,
            { method: "DELETE", headers },
          )
        : await fetch(
            `${API_URL}/api/v1/artists/${encodeURIComponent(slug)}/star`,
            {
              method: "POST",
              headers: { ...headers, "content-type": "application/json" },
              body: JSON.stringify({ stars, clientKey }),
            },
          );
    if (!response.ok) throw new Error("Star update failed");
    const payload = (await response.json()) as {
      data?: Omit<ArtistEngagementUpdate, "syncedToApi">;
    };
    if (!payload.data) throw new Error("Missing engagement response");
    return { ...payload.data, syncedToApi: true };
  } catch {
    return null;
  }
}

export async function toggleArtistFollow(
  slug: string,
  following: boolean,
  clientKey: string,
  authToken?: string | null,
): Promise<ArtistEngagementUpdate | null> {
  try {
    const response = await fetch(
      `${API_URL}/api/v1/artists/${encodeURIComponent(slug)}/follow`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ following, clientKey }),
      },
    );
    if (!response.ok) throw new Error("Follow update failed");
    const payload = (await response.json()) as {
      data?: Omit<ArtistEngagementUpdate, "syncedToApi">;
    };
    if (!payload.data) throw new Error("Missing engagement response");
    return { ...payload.data, syncedToApi: true };
  } catch {
    return null;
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
    promoCode?: string | undefined;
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

export async function fetchOrderPasses(
  orderId: string,
  authToken: string,
): Promise<OrderPassesDto> {
  const response = await fetch(
    `${API_URL}/api/v1/orders/${encodeURIComponent(orderId)}/passes`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
      cache: "no-store",
    },
  );
  const payload = (await response.json()) as {
    data?: OrderPassesDto;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Order passes not found");
  }
  return payload.data;
}

export async function initiateTicketTransfer(
  ticketId: string,
  body: { recipientName: string; recipientPhone: string },
  authToken: string,
): Promise<TransferInitiateResponseDto> {
  const response = await fetch(
    `${API_URL}/api/v1/tickets/${encodeURIComponent(ticketId)}/transfer`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(body),
    },
  );
  const payload = (await response.json()) as {
    data?: TransferInitiateResponseDto;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Could not create transfer link");
  }
  return payload.data;
}

export async function cancelTicketTransfer(
  ticketId: string,
  authToken: string,
): Promise<boolean> {
  const response = await fetch(
    `${API_URL}/api/v1/tickets/${encodeURIComponent(ticketId)}/transfer`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    },
  );
  if (!response.ok) return false;
  const payload = (await response.json()) as { data?: { cancelled?: boolean } };
  return Boolean(payload.data?.cancelled);
}

export async function fetchTransferPreview(
  token: string,
  authToken?: string | null,
): Promise<TransferClaimPreviewDto> {
  const response = await fetch(
    `${API_URL}/api/v1/tickets/transfers/${encodeURIComponent(token)}`,
    {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      cache: "no-store",
    },
  );
  const payload = (await response.json()) as {
    data?: TransferClaimPreviewDto;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Transfer link not found");
  }
  return payload.data;
}

export async function claimTicketTransfer(
  token: string,
  authToken: string,
): Promise<TransferClaimResultDto> {
  const response = await fetch(
    `${API_URL}/api/v1/tickets/transfers/${encodeURIComponent(token)}/claim`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${authToken}` },
    },
  );
  const payload = (await response.json()) as {
    data?: TransferClaimResultDto;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Could not claim this M-ticket");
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
        gstInr?: number;
        amountInr: number;
        paymentMode: string;
        status: string;
        ticketCount: number;
        ticketId: string;
        ticketSerial?: string;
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
        : "unverified",
    };

    const apiOrders: ProfileOrder[] = (ordersJson.data ?? []).map((item) => {
      const hasServerGst = typeof item.gstInr === "number";
      const totalFeePaise = Math.round(item.platformFeeInr * 100);
      const baseFeePaise = hasServerGst
        ? Math.round(item.platformFeeInr * 100)
        : Math.round(totalFeePaise / 1.18);
      const gstInr = hasServerGst
        ? item.gstInr!
        : Math.max(0, totalFeePaise - baseFeePaise) / 100;
      const platformFeeInr = baseFeePaise / 100;
      const mappedStatus: ProfileOrder["status"] =
        item.status === "refunded"
          ? "Refunded"
          : item.status === "pending"
            ? "Pending"
            : item.status === "expired"
              ? "Expired"
              : item.status === "failed"
                ? "Failed"
                : "Paid";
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
        quantity: Math.max(0, item.ticketCount),
        grossInr: item.grossInr,
        discountInr: item.discountInr,
        platformFeeInr,
        gstInr,
        amountInr: item.amountInr,
        paymentMode:
          item.paymentMode === "cash"
            ? "Promoter Cash POS"
            : "UPI · Razorpay Route",
        status: mappedStatus,
        ticketId: item.ticketId,
        serial:
          item.ticketSerial && item.ticketSerial.trim().length > 0
            ? item.ticketSerial
            : item.ticketId.slice(0, 6).toUpperCase(),
        scanStatus: item.status === "refunded" ? "refunded" : "valid",
        cardImage: matchedEvent.cardImage,
      };
    });

    const resolvedOrders = apiOrders.length > 0 ? apiOrders : localOrders;
    saveLocalProfile(mergedProfile);
    if (apiOrders.length > 0) {
      saveLocalOrders(apiOrders);
    }

    return {
      profile: mergedProfile,
      orders: resolvedOrders,
      source: apiOrders.length > 0 ? "live" : "local",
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
        ...(profile.phone && /^\+[1-9][0-9]{7,14}$/.test(profile.phone.trim())
          ? { phoneNumber: profile.phone.trim() }
          : {}),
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

export async function uploadImageToCloudinary(
  blob: Blob,
  authToken: string,
  folder: "events" | "avatars" | "artists" = "events",
): Promise<string> {
  const sigRes = await fetch(
    `${API_URL}/api/v1/organizer/uploads/cloudinary-signature`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ folder }),
    },
  );

  if (!sigRes.ok) {
    const errJson = (await sigRes.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(
      errJson.error?.message ?? "Could not authorize Cloudinary image upload.",
    );
  }

  const sigPayload = (await sigRes.json()) as {
    data?: CloudinarySignatureDto & { allowedFormats?: string };
  };
  const sig = sigPayload.data;
  if (!sig) {
    throw new Error("Invalid Cloudinary upload signature response.");
  }

  const form = new FormData();
  form.append("file", blob, `tick8s-${folder}-${Date.now()}.webp`);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("folder", sig.folder);
  if (sig.allowedFormats) {
    form.append("allowed_formats", sig.allowedFormats);
  }

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(sig.cloudName)}/image/upload`,
    {
      method: "POST",
      body: form,
    },
  );

  const uploadJson = (await uploadRes.json().catch(() => ({}))) as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (!uploadRes.ok || !uploadJson.secure_url) {
    throw new Error(
      uploadJson.error?.message ?? "Cloudinary image upload failed.",
    );
  }

  return uploadJson.secure_url;
}

export async function createQuickEvent(
  input: QuickCreateEventInput,
  authToken: string,
): Promise<QuickCreateEventResult> {
  const response = await fetch(`${API_URL}/api/v1/organizer/events`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    data?: QuickCreateEventResult;
    error?: { message?: string };
  };
  if (!response.ok || !payload.data) {
    throw new Error(
      payload.error?.message ?? "Failed to publish event to Tick8's.",
    );
  }

  return payload.data;
}
