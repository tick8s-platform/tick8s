import { z } from "zod";
import {
  entryModeSchema,
  idSchema,
  moneySchema,
  timestampSchema,
  ticketSchema,
  transferStatusSchema,
} from "./models.js";
import {
  initiateOrderSchema,
  issueCashTicketSchema,
  verifyHandshakeSchema,
  eventCreationSchema,
  taskStatusUpdateSchema,
  artistSlugSchema,
  rateArtistSchema,
  followArtistSchema,
  initiateTransferSchema,
  cloudinarySignatureRequestSchema,
  quickCreateEventSchema,
} from "./zod-schemas.js";

export const apiErrorSchema = z.strictObject({
  status: z.literal("ERROR"),
  error: z.strictObject({
    code: z.enum([
      "VALIDATION_ERROR",
      "UNAUTHORIZED",
      "FORBIDDEN",
      "NOT_FOUND",
      "INSUFFICIENT_SEAT_INVENTORY",
      "FLOAT_LIMIT_EXCEEDED",
      "IDEMPOTENCY_CONFLICT",
      "RATE_LIMITED",
      "INTERNAL_ERROR",
    ]),
    message: z.string().max(500),
    requestId: z.string().max(128),
  }),
});
export const orderBreakdownSchema = z.strictObject({
  grossPaise: moneySchema,
  discountPaise: moneySchema,
  platformFeePaise: moneySchema,
  gstPaise: moneySchema,
  totalPaise: moneySchema,
});
export const orderResponseSchema = z.strictObject({
  status: z.literal("SUCCESS"),
  data: z.strictObject({
    orderId: idSchema,
    gatewayOrderId: z.string().min(1),
    holdKey: z.string().min(1),
    amountPaise: moneySchema,
    currency: z.literal("INR"),
    expiresAt: timestampSchema,
    expiresInSeconds: z.number().int().nonnegative(),
    breakdown: orderBreakdownSchema,
  }),
});
export const discoveryTierDtoSchema = z.strictObject({
  id: idSchema,
  eventId: idSchema,
  name: z.string().min(1).max(100),
  description: z.string(),
  priceInr: z.number().nonnegative(),
  pricePaise: moneySchema,
  totalCapacity: z.number().int().positive(),
  seatsSold: z.number().int().nonnegative(),
  remaining: z.number().int().nonnegative(),
  maxPerOrder: z.number().int().min(1).max(10),
  squadMinQty: z.number().int().min(2).max(10),
  squadDiscountPct: z.number().min(0).max(50),
});
export const eventFaqEntrySchema = z.strictObject({
  question: z.string().min(1).max(240),
  answer: z.string().min(1).max(1200),
});
export const eventFacilityEntrySchema = z.strictObject({
  title: z.string().min(1).max(120),
  note: z.string().max(240).optional(),
});
export const eventHighlightEntrySchema = z.strictObject({
  label: z.string().min(1).max(120),
  detail: z.string().min(1).max(240),
});
export const eventScheduleStepEntrySchema = z.strictObject({
  label: z.string().min(1).max(120),
  time: z.string().min(1).max(60),
  detail: z.string().max(240),
});

export const discoveryEventDtoSchema = z.strictObject({
  id: idSchema,
  organizationId: idSchema,
  slug: z.string().min(1).max(100),
  title: z.string().min(1).max(255),
  description: z.string(),
  district: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  venueName: z.string().min(1).max(255),
  venueAddress: z.string(),
  doorsOpenAt: timestampSchema,
  startsAt: timestampSchema,
  endsAt: timestampSchema,
  status: z.string(),
  category: z.string(),
  posterUrl: z.string().nullable(),
  heroUrl: z.string().nullable(),
  offerLabel: z.string().nullable(),
  isFeatured: z.boolean(),
  performers: z.array(z.string()),
  tags: z.array(z.string()),
  minPriceInr: z.number().nonnegative(),
  nocVerified: z.boolean(),
  entryMode: entryModeSchema.optional(),
  tiers: z.array(discoveryTierDtoSchema),
  faqs: z.array(eventFaqEntrySchema).optional(),
  termsAndConditions: z.string().optional(),
  gateRules: z.array(z.string()).optional(),
  facilities: z.array(eventFacilityEntrySchema).optional(),
  galleryUrls: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  ageRestriction: z.string().optional(),
  highlightNotes: z.array(eventHighlightEntrySchema).optional(),
  scheduleSteps: z.array(eventScheduleStepEntrySchema).optional(),
});
export const pendingTransferSummarySchema = z.strictObject({
  transferId: idSchema,
  recipientName: z.string(),
  recipientPhoneMasked: z.string(),
  expiresAt: timestampSchema,
});
export const digitalPassDtoSchema = z.strictObject({
  ticketId: idSchema,
  orderId: idSchema,
  serial: z.string().min(1),
  eventId: idSchema,
  eventTitle: z.string(),
  venueName: z.string(),
  district: z.string(),
  doorsOpenAt: timestampSchema,
  startsAt: timestampSchema,
  entryMode: entryModeSchema,
  tierName: z.string(),
  attendeeName: z.string(),
  attendeePhone: z.string(),
  scanStatus: z.string(),
  scannedAt: timestampSchema.nullable(),
  totpSecret: z.string().regex(/^[a-f\d]{64}$/i),
  serverTimeMs: z.number().int().positive(),
  transferCount: z.number().int().nonnegative(),
  transferable: z.boolean(),
  pendingTransfer: pendingTransferSummarySchema.nullable(),
  siblingTicketIds: z.array(idSchema),
});
export const orderPassesDtoSchema = z.strictObject({
  orderId: idSchema,
  eventId: idSchema,
  eventTitle: z.string(),
  venueName: z.string(),
  district: z.string(),
  doorsOpenAt: timestampSchema,
  startsAt: timestampSchema,
  entryMode: entryModeSchema,
  passes: z.array(digitalPassDtoSchema),
});
export const transferInitiateResponseDtoSchema = z.strictObject({
  transferId: idSchema,
  ticketId: idSchema,
  claimToken: z.string().min(32).max(64),
  claimPath: z.string().min(1),
  recipientName: z.string(),
  recipientPhoneMasked: z.string(),
  expiresAt: timestampSchema,
});
export const transferClaimPreviewDtoSchema = z.strictObject({
  transferId: idSchema,
  ticketId: idSchema,
  serial: z.string(),
  eventId: idSchema,
  eventTitle: z.string(),
  venueName: z.string(),
  district: z.string(),
  startsAt: timestampSchema,
  tierName: z.string(),
  senderName: z.string(),
  recipientName: z.string(),
  recipientPhoneMasked: z.string(),
  status: transferStatusSchema,
  expiresAt: timestampSchema,
  isSelf: z.boolean(),
});
export const transferClaimResultDtoSchema = z.strictObject({
  ticketId: idSchema,
  serial: z.string(),
  eventId: idSchema,
  eventTitle: z.string(),
  claimedAt: timestampSchema,
});
export const cashTicketResponseSchema = z.strictObject({
  status: z.literal("SUCCESS"),
  data: z.strictObject({
    ticket: ticketSchema,
    currentFloatPaise: moneySchema,
    maxFloatPaise: moneySchema,
  }),
});
export const healthResponseSchema = z.strictObject({
  status: z.literal("ok"),
  timestamp: timestampSchema,
});

export const artistPastAppearanceDtoSchema = z.strictObject({
  id: z.string().min(1).max(120),
  title: z.string().min(1).max(255),
  dateLabel: z.string().min(1).max(80),
  venue: z.string().min(1).max(255),
  district: z.string().min(1).max(100),
  category: z.string().min(1).max(80),
  roleInLineup: z.string().min(1).max(120),
  posterUrl: z.string().min(1).max(500),
});

export const artistDtoSchema = z.strictObject({
  id: z.string().min(1).max(120),
  slug: artistSlugSchema,
  name: z.string().min(1).max(160),
  roleTitle: z.string().min(1).max(160),
  genre: z.string().min(1).max(120),
  initials: z.string().min(1).max(4),
  district: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  bio: z.string().max(2000),
  expertise: z.array(z.string().min(1).max(80)),
  languages: z.array(z.string().min(1).max(40)),
  setDuration: z.string().min(1).max(80),
  instagramHandle: z.string().max(100).nullable(),
  imageUrl: z.string().max(500).nullable(),
  tone: z.enum(["mint", "amber", "blue"]),
  featuredCarousel: z.boolean(),
  starAverage: z.number().min(0).max(5),
  starCount: z.number().int().nonnegative(),
  followerCount: z.number().int().nonnegative(),
  userStars: z.number().int().min(1).max(5).nullable(),
  isFollowing: z.boolean(),
  pastAppearances: z.array(artistPastAppearanceDtoSchema),
});

export const artistEngagementResponseSchema = z.strictObject({
  status: z.literal("SUCCESS"),
  data: z.strictObject({
    slug: artistSlugSchema,
    starAverage: z.number().min(0).max(5),
    starCount: z.number().int().nonnegative(),
    followerCount: z.number().int().nonnegative(),
    userStars: z.number().int().min(1).max(5).nullable(),
    isFollowing: z.boolean(),
  }),
});

export const apiContracts = {
  health: {
    method: "GET",
    path: "/api/v1/health",
    response: healthResponseSchema,
  },
  listArtists: {
    method: "GET",
    path: "/api/v1/artists",
    response: z.strictObject({
      status: z.literal("SUCCESS"),
      data: z.array(artistDtoSchema),
    }),
  },
  getArtist: {
    method: "GET",
    path: "/api/v1/artists/:slug",
    response: z.strictObject({
      status: z.literal("SUCCESS"),
      data: z.strictObject({
        artist: artistDtoSchema,
        events: z.array(discoveryEventDtoSchema),
      }),
    }),
  },
  rateArtist: {
    method: "POST",
    path: "/api/v1/artists/:slug/star",
    body: rateArtistSchema,
    response: artistEngagementResponseSchema,
  },
  followArtist: {
    method: "POST",
    path: "/api/v1/artists/:slug/follow",
    body: followArtistSchema,
    response: artistEngagementResponseSchema,
  },
  initiateOrder: {
    method: "POST",
    path: "/api/v1/orders/initiate",
    body: initiateOrderSchema,
    response: orderResponseSchema,
  },
  issueCashTicket: {
    method: "POST",
    path: "/api/v1/promoters/pos/issue-cash-ticket",
    body: issueCashTicketSchema,
    response: cashTicketResponseSchema,
  },
  initiateTicketTransfer: {
    method: "POST",
    path: "/api/v1/tickets/:ticketId/transfer",
    body: initiateTransferSchema,
    response: z.strictObject({
      status: z.literal("SUCCESS"),
      data: transferInitiateResponseDtoSchema,
    }),
  },
  cloudinarySignature: {
    method: "POST",
    path: "/api/v1/organizer/uploads/cloudinary-signature",
    body: cloudinarySignatureRequestSchema,
    response: z.strictObject({
      status: z.literal("SUCCESS"),
      data: z.strictObject({
        signature: z.string().min(1),
        timestamp: z.number().int().positive(),
        cloudName: z.string().min(1),
        apiKey: z.string().min(1),
        folder: z.string().min(1),
      }),
    }),
  },
  quickCreateEvent: {
    method: "POST",
    path: "/api/v1/organizer/events",
    body: quickCreateEventSchema,
    response: z.strictObject({
      status: z.literal("SUCCESS"),
      data: z.strictObject({
        eventId: idSchema,
        organizationId: idSchema,
        slug: z.string().min(1),
        tierId: idSchema,
        status: z.string().min(1),
      }),
    }),
  },
} as const;
export type CloudinarySignatureRequest = z.infer<
  typeof cloudinarySignatureRequestSchema
>;
export type QuickCreateEventInput = z.infer<typeof quickCreateEventSchema>;
export type QuickCreateEventResult = {
  eventId: string;
  organizationId: string;
  slug: string;
  tierId: string;
  status: string;
};
export type CloudinarySignatureDto = {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
};
export type InitiateOrder = z.infer<typeof initiateOrderSchema>;
export type IssueCashTicket = z.infer<typeof issueCashTicketSchema>;
export type VerifyHandshake = z.infer<typeof verifyHandshakeSchema>;
export type EventCreation = z.infer<typeof eventCreationSchema>;
export type TaskStatusUpdate = z.infer<typeof taskStatusUpdateSchema>;
export type OrderResponse = z.infer<typeof orderResponseSchema>;
export type OrderBreakdown = z.infer<typeof orderBreakdownSchema>;
export type DiscoveryTierDto = z.infer<typeof discoveryTierDtoSchema>;
export type DiscoveryEventDto = z.infer<typeof discoveryEventDtoSchema>;
export type PendingTransferSummary = z.infer<typeof pendingTransferSummarySchema>;
export type DigitalPassDto = z.infer<typeof digitalPassDtoSchema>;
export type OrderPassesDto = z.infer<typeof orderPassesDtoSchema>;
export type InitiateTransferInput = z.infer<typeof initiateTransferSchema>;
export type TransferInitiateResponseDto = z.infer<
  typeof transferInitiateResponseDtoSchema
>;
export type TransferClaimPreviewDto = z.infer<
  typeof transferClaimPreviewDtoSchema
>;
export type TransferClaimResultDto = z.infer<typeof transferClaimResultDtoSchema>;
export type ArtistPastAppearanceDto = z.infer<typeof artistPastAppearanceDtoSchema>;
export type ArtistDto = z.infer<typeof artistDtoSchema>;
export type RateArtistInput = z.infer<typeof rateArtistSchema>;
export type FollowArtistInput = z.infer<typeof followArtistSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;

export const organizerWorkspaceDtoSchema = z.strictObject({
  id: idSchema,
  clerkOrgId: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  logoUrl: z.string().nullable(),
  role: z.string().min(1),
  activeEventsCount: z.number().int().nonnegative(),
  totalTicketsSold: z.number().int().nonnegative(),
  grossRevenueInr: z.number().nonnegative(),
});

export const organizerEventTierDtoSchema = z.strictObject({
  id: idSchema,
  name: z.string().min(1),
  priceInr: z.number().nonnegative(),
  seatsSold: z.number().int().nonnegative(),
  totalCapacity: z.number().int().positive(),
});

export const organizerEventItemDtoSchema = z.strictObject({
  id: idSchema,
  organizationId: idSchema,
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().nullable(),
  status: z.string().min(1),
  category: z.string().min(1),
  startsAt: timestampSchema,
  endsAt: timestampSchema,
  doorsOpenAt: timestampSchema.nullable(),
  venueName: z.string().min(1),
  venueAddress: z.string().min(1),
  district: z.string().min(1),
  state: z.string().min(1),
  posterUrl: z.string().nullable(),
  heroUrl: z.string().nullable(),
  ticketsSold: z.number().int().nonnegative(),
  totalCapacity: z.number().int().positive(),
  grossRevenueInr: z.number().nonnegative(),
  tiers: z.array(organizerEventTierDtoSchema),
});

export const organizerEventSummaryDtoSchema = z.strictObject({
  eventId: idSchema,
  title: z.string().min(1),
  slug: z.string().min(1),
  status: z.string().min(1),
  startsAt: timestampSchema,
  endsAt: timestampSchema,
  doorsOpenAt: timestampSchema.nullable(),
  venueName: z.string().min(1),
  district: z.string().min(1),
  totalCapacity: z.number().int().positive(),
  ticketsSold: z.number().int().nonnegative(),
  scannedCount: z.number().int().nonnegative(),
  grossRevenueInr: z.number().nonnegative(),
  netPayoutInr: z.number().nonnegative(),
  cashFloatingInr: z.number().nonnegative(),
  cashInSafeInr: z.number().nonnegative(),
  activePromotersCount: z.number().int().nonnegative(),
  activeBouncersCount: z.number().int().nonnegative(),
  tiers: z.array(organizerEventTierDtoSchema),
  recentSales: z.array(
    z.strictObject({
      timestamp: timestampSchema,
      quantity: z.number().int().positive(),
      amountInr: z.number().nonnegative(),
      tierName: z.string().min(1),
      channel: z.enum(["online_upi", "promoter_cash", "comp_vip"]),
    }),
  ),
});

export const organizerLiveStatsDtoSchema = z.strictObject({
  eventId: idSchema,
  totalCapacity: z.number().int().positive(),
  currentInsideVenue: z.number().int().nonnegative(),
  ingressVelocityPerMinute: z.number().int().nonnegative(),
  gates: z.array(
    z.strictObject({
      gateId: z.string().min(1),
      gateName: z.string().min(1),
      totalScanned: z.number().int().nonnegative(),
      currentSpeedPerMin: z.number().int().nonnegative(),
      activeBouncersCount: z.number().int().nonnegative(),
      bleMeshHealthy: z.boolean(),
    }),
  ),
  recentIncidents: z.array(
    z.strictObject({
      id: z.string().min(1),
      timestamp: timestampSchema,
      type: z.enum([
        "VALID_ENTRY",
        "DUPLICATE_REJECTED",
        "INVALID_TOKEN",
        "MANUAL_OVERRIDE",
      ]),
      ticketSerialNumber: z.string().min(1),
      gateName: z.string().min(1),
      attendeeName: z.string().min(1),
    }),
  ),
});

export const organizerPromoterItemDtoSchema = z.strictObject({
  id: idSchema,
  userId: idSchema,
  name: z.string().min(1),
  phone: z.string(),
  email: z.string().email().nullable().optional(),
  referralCode: z.string().min(1),
  ticketsSold: z.number().int().nonnegative(),
  cashCollectedInr: z.number().nonnegative(),
  currentFloatInr: z.number().nonnegative(),
  maxDailyFloatInr: z.number().nonnegative(),
  commissionEarnedInr: z.number().nonnegative(),
  commissionRatePercent: z.number().nonnegative(),
  isActive: z.boolean(),
  lastActiveAt: timestampSchema.nullable(),
});

export const organizerAttendeeItemDtoSchema = z.strictObject({
  ticketId: idSchema,
  orderId: idSchema,
  serialNumber: z.string().min(1),
  attendeeName: z.string().min(1),
  attendeePhone: z.string().min(1),
  attendeeRollNo: z.string().nullable(),
  attendeeInstitution: z.string().nullable(),
  tierId: idSchema,
  tierName: z.string().min(1),
  tierPriceInr: z.number().nonnegative(),
  status: z.string().min(1),
  scannedAt: timestampSchema.nullable(),
  scannedGate: z.string().nullable(),
  issuedAt: timestampSchema,
  paymentMethod: z.string().min(1),
});

export type OrganizerWorkspaceDto = z.infer<typeof organizerWorkspaceDtoSchema>;
export type OrganizerEventTierDto = z.infer<typeof organizerEventTierDtoSchema>;
export type OrganizerEventItemDto = z.infer<typeof organizerEventItemDtoSchema>;
export type OrganizerEventSummaryDto = z.infer<
  typeof organizerEventSummaryDtoSchema
>;
export type OrganizerLiveStatsDto = z.infer<typeof organizerLiveStatsDtoSchema>;
export type OrganizerPromoterItemDto = z.infer<
  typeof organizerPromoterItemDtoSchema
>;
export type OrganizerAttendeeItemDto = z.infer<
  typeof organizerAttendeeItemDtoSchema
>;

export const hostTaskDtoSchema = z.strictObject({
  id: z.string().min(1),
  eventId: z.string().min(1),
  workstream: z.string().min(1),
  title: z.string().min(1),
  status: z.enum(["pending", "in_progress", "overdue", "blocked", "completed"]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  assigneeName: z.string().min(1),
  dueLabel: z.string().min(1),
});

export const eventSponsorDtoSchema = z.strictObject({
  id: z.string().min(1),
  eventId: z.string().min(1),
  brandName: z.string().min(1),
  tier: z.enum(["title", "stage", "stall", "digital"]),
  amountInr: z.number().nonnegative(),
  paymentStatus: z.enum(["pitched", "invoiced", "received"]),
  vipPassesQuota: z.number().int().nonnegative(),
  vipPassesClaimed: z.number().int().nonnegative(),
  deliverables: z.string(),
  contactName: z.string().nullable(),
});

export const eventVendorDtoSchema = z.strictObject({
  id: z.string().min(1),
  eventId: z.string().min(1),
  vendorName: z.string().min(1),
  category: z.enum([
    "sound_lights",
    "stage_truss",
    "security",
    "bar_catering",
    "medical_fire",
    "other",
  ]),
  contactName: z.string().min(1),
  contactPhone: z.string().min(1),
  gstin: z.string().nullable(),
  quotedInr: z.number().nonnegative(),
  advancePaidInr: z.number().nonnegative(),
  status: z.enum(["shortlisted", "booked", "on_site", "settled"]),
});

export const financePayoutDtoSchema = z.strictObject({
  id: z.string().min(1),
  reference: z.string().min(1),
  settledAt: z.string().min(1),
  grossInr: z.number().nonnegative(),
  platformFeeInr: z.number().nonnegative(),
  gstInr: z.number().nonnegative(),
  netTransferInr: z.number().nonnegative(),
  status: z.enum(["settled", "scheduled", "processing"]),
  utrNumber: z.string().nullable(),
});

export type HostTaskDto = z.infer<typeof hostTaskDtoSchema>;
export type EventSponsorDto = z.infer<typeof eventSponsorDtoSchema>;
export type EventVendorDto = z.infer<typeof eventVendorDtoSchema>;
export type FinancePayoutDto = z.infer<typeof financePayoutDtoSchema>;

export const workstreamDtoSchema = z.strictObject({
  id: z.string().min(1),
  eventId: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
  isPrebuilt: z.boolean().optional(),
  icon: z.string().min(1).optional(),
  accentColor: z.string().min(1).optional(),
  enabledModules: z.record(z.string(), z.boolean()).optional(),
});

export const promoCodeDtoSchema = z.strictObject({
  id: z.string().min(1),
  eventId: z.string().min(1),
  code: z.string().min(1),
  discountType: z.enum(["flat", "percent"]),
  discountValue: z.number().positive(),
  usageLimit: z.number().int().positive(),
  usedCount: z.number().int().nonnegative(),
  isActive: z.boolean(),
});

export const gateScannerPinDtoSchema = z.strictObject({
  id: z.string().min(1),
  eventId: z.string().min(1),
  volunteerName: z.string().min(1),
  gateName: z.string().min(1),
  pinLastFour: z.string().length(4),
  isActive: z.boolean(),
  scansToday: z.number().int().nonnegative().default(0),
});

export const organizationPayoutSettingsDtoSchema = z.strictObject({
  organizationId: z.string().min(1),
  legalEntityName: z.string().min(1),
  gstin: z.string().nullable(),
  bankName: z.string(),
  accountMask: z.string(),
  ifscCode: z.string(),
  upiVpa: z.string().nullable(),
  payoutCycle: z.string().min(1),
  kycVerified: z.boolean(),
});

export type WorkstreamDto = z.infer<typeof workstreamDtoSchema>;
export type PromoCodeDto = z.infer<typeof promoCodeDtoSchema>;
export type GateScannerPinDto = z.infer<typeof gateScannerPinDtoSchema>;
export type OrganizationPayoutSettingsDto = z.infer<
  typeof organizationPayoutSettingsDtoSchema
>;

export const eventPerformerProfileSchema = z.strictObject({
  name: z.string().min(1).max(120),
  role: z.string().max(80).default("Live Performer"),
  bio: z.string().max(600).default(""),
  imageUrl: z.string().max(1000).nullable().default(null),
  isVerified: z.boolean().optional(),
});

export const organizerEventDetailsDtoSchema = z.strictObject({
  eventId: idSchema,
  slug: z.string().min(1),
  title: z.string().min(1).max(255),
  description: z.string(),
  category: z.string().min(1).max(80),
  status: z.string().min(1),
  district: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  venueName: z.string().min(1).max(255),
  venueAddress: z.string(),
  googleMapsUrl: z.string().max(1000).nullable().optional(),
  doorsOpenAt: timestampSchema.nullable(),
  startsAt: timestampSchema,
  endsAt: timestampSchema,
  posterUrl: z.string().nullable(),
  heroUrl: z.string().nullable(),
  offerLabel: z.string().nullable(),
  ageRestriction: z.string().max(80),
  languages: z.array(z.string().min(1).max(60)).max(10),
  performers: z.array(z.string().min(1).max(120)).max(30),
  performerProfiles: z.array(eventPerformerProfileSchema).max(30).optional(),
  tags: z.array(z.string().min(1).max(40)).max(20),
  faqs: z.array(eventFaqEntrySchema).max(25),
  termsAndConditions: z.string().max(8000),
  gateRules: z.array(z.string().min(1).max(300)).max(20),
  facilities: z.array(eventFacilityEntrySchema).max(20),
  galleryUrls: z.array(z.string().min(1).max(1000)).max(15),
  highlightNotes: z.array(eventHighlightEntrySchema).max(8),
  scheduleSteps: z.array(eventScheduleStepEntrySchema).max(20),
});

export const updateEventDetailsSchema = z.strictObject({
  title: z.string().min(2).max(255),
  description: z.string().max(5000),
  category: z.string().min(1).max(80),
  status: z.enum(["draft", "upcoming", "doors_open", "live"]),
  district: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  venueName: z.string().min(1).max(255),
  venueAddress: z.string().max(500),
  googleMapsUrl: z.string().max(1000).nullable().optional(),
  doorsOpenAt: z.string().min(1).nullable().optional(),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  posterUrl: z.string().max(1000).nullable(),
  heroUrl: z.string().max(1000).nullable(),
  offerLabel: z.string().max(120).nullable(),
  ageRestriction: z.string().min(1).max(80),
  languages: z.array(z.string().min(1).max(60)).max(10),
  performers: z.array(z.string().min(1).max(120)).max(30),
  performerProfiles: z.array(eventPerformerProfileSchema).max(30).optional(),
  tags: z.array(z.string().min(1).max(40)).max(20),
  faqs: z.array(eventFaqEntrySchema).max(25),
  termsAndConditions: z.string().max(8000),
  gateRules: z.array(z.string().min(1).max(300)).max(20),
  facilities: z.array(eventFacilityEntrySchema).max(20),
  galleryUrls: z.array(z.string().min(1).max(1000)).max(15),
  highlightNotes: z.array(eventHighlightEntrySchema).max(8),
  scheduleSteps: z.array(eventScheduleStepEntrySchema).max(20),
});

export type EventPerformerProfile = z.infer<typeof eventPerformerProfileSchema>;

export type EventFaqEntry = z.infer<typeof eventFaqEntrySchema>;
export type EventFacilityEntry = z.infer<typeof eventFacilityEntrySchema>;
export type EventHighlightEntry = z.infer<typeof eventHighlightEntrySchema>;
export type EventScheduleStepEntry = z.infer<typeof eventScheduleStepEntrySchema>;
export type OrganizerEventDetailsDto = z.infer<
  typeof organizerEventDetailsDtoSchema
>;
export type UpdateEventDetailsInput = z.infer<typeof updateEventDetailsSchema>;

