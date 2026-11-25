import { z } from "zod";
import {
  idSchema,
  moneySchema,
  timestampSchema,
  ticketSchema,
} from "./models.js";
import {
  initiateOrderSchema,
  issueCashTicketSchema,
  verifyHandshakeSchema,
  eventCreationSchema,
  taskStatusUpdateSchema,
  splitInitiateSchema,
  splitPayShareSchema,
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
  tiers: z.array(discoveryTierDtoSchema),
});
export const digitalPassDtoSchema = z.strictObject({
  ticketId: idSchema,
  serial: z.string().min(1),
  eventId: idSchema,
  eventTitle: z.string(),
  venueName: z.string(),
  district: z.string(),
  startsAt: timestampSchema,
  tierName: z.string(),
  attendeeName: z.string(),
  attendeePhone: z.string(),
  scanStatus: z.string(),
  scannedAt: timestampSchema.nullable(),
  totpSecret: z.string().regex(/^[a-f\d]{64}$/i),
  serverTimeMs: z.number().int().positive(),
});
export const splitShareDtoSchema = z.strictObject({
  id: idSchema,
  memberName: z.string(),
  memberPhoneMasked: z.string().nullable(),
  isLeader: z.boolean(),
  amountPaise: moneySchema,
  status: z.enum(["pending", "paid", "refunded"]),
  paidAt: timestampSchema.nullable(),
});
export const splitStatusDtoSchema = z.strictObject({
  splitId: idSchema,
  orderId: idSchema,
  roomCode: z.string(),
  splitToken: z.string(),
  eventId: idSchema,
  eventTitle: z.string(),
  eventSlug: z.string(),
  venueName: z.string(),
  district: z.string(),
  startsAt: timestampSchema,
  tierName: z.string(),
  quantity: z.number().int().min(2).max(10),
  totalAmountPaise: moneySchema,
  settledAmountPaise: moneySchema,
  status: z.enum(["pending", "settled", "expired"]),
  expiresAt: timestampSchema,
  shares: z.array(splitShareDtoSchema),
  ticketIds: z.array(idSchema),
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
export const apiContracts = {
  health: {
    method: "GET",
    path: "/api/v1/health",
    response: healthResponseSchema,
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
  initiateSplit: {
    method: "POST",
    path: "/api/v1/orders/split/initiate",
    body: splitInitiateSchema,
    response: z.strictObject({
      status: z.literal("SUCCESS"),
      data: splitStatusDtoSchema,
    }),
  },
  paySplitShare: {
    method: "POST",
    path: "/api/v1/splits/:token/shares/:shareId/pay",
    body: splitPayShareSchema,
    response: orderResponseSchema,
  },
} as const;
export type InitiateOrder = z.infer<typeof initiateOrderSchema>;
export type IssueCashTicket = z.infer<typeof issueCashTicketSchema>;
export type VerifyHandshake = z.infer<typeof verifyHandshakeSchema>;
export type EventCreation = z.infer<typeof eventCreationSchema>;
export type TaskStatusUpdate = z.infer<typeof taskStatusUpdateSchema>;
export type OrderResponse = z.infer<typeof orderResponseSchema>;
export type OrderBreakdown = z.infer<typeof orderBreakdownSchema>;
export type DiscoveryTierDto = z.infer<typeof discoveryTierDtoSchema>;
export type DiscoveryEventDto = z.infer<typeof discoveryEventDtoSchema>;
export type DigitalPassDto = z.infer<typeof digitalPassDtoSchema>;
export type SplitInitiateInput = z.infer<typeof splitInitiateSchema>;
export type SplitPayShareInput = z.infer<typeof splitPayShareSchema>;
export type SplitShareDto = z.infer<typeof splitShareDtoSchema>;
export type SplitStatusDto = z.infer<typeof splitStatusDtoSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
