import { z } from "zod";
import {
  idSchema,
  phoneSchema,
  moneySchema,
  timestampSchema,
  taskStatusSchema,
} from "./models.js";

export const SEAT_HOLD_SECONDS = 15 * 60;
export const TicketId = idSchema;
export const DynamicPassPayload = z.strictObject({
  ticketId: TicketId,
  step: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  token: z.string().regex(/^\d{6}$/),
});
export type DynamicPassPayload = z.infer<typeof DynamicPassPayload>;
export const SeatHoldRequest = z.strictObject({
  eventId: idSchema,
  tierId: idSchema,
  quantity: z.number().int().min(1).max(10),
});
export type SeatHoldRequest = z.infer<typeof SeatHoldRequest>;
const attendeeFields = {
  attendeeName: z.string().trim().min(1).max(255),
  attendeePhone: phoneSchema,
  attendeeRollNo: z.string().trim().min(1).max(100).optional(),
  attendeeInstitution: z.string().trim().min(1).max(255).optional(),
};
// Identity and price are determined by the authenticated server, never supplied by checkout.
export const initiateOrderSchema = SeatHoldRequest.extend({
  ...attendeeFields,
  referralCode: z
    .string()
    .regex(/^[A-Z0-9_-]{3,20}$/)
    .optional(),
});
export const issueCashTicketSchema = z.strictObject({
  eventId: idSchema,
  tierId: idSchema,
  ...attendeeFields,
  cashCollectedPaise: moneySchema.min(1),
});
export const verifyHandshakeSchema = z.strictObject({
  settlementId: idSchema,
  otp: z.string().regex(/^\d{6}$/),
});
export const eventCreationSchema = z
  .strictObject({
    title: z.string().trim().min(1).max(255),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100),
    description: z.string().max(20000),
    district: z.string().trim().min(1).max(100),
    state: z.string().trim().min(1).max(100),
    venueName: z.string().trim().min(1).max(255),
    venueAddress: z.string().trim().min(1).max(1000),
    doorsOpenAt: timestampSchema,
    startsAt: timestampSchema,
    endsAt: timestampSchema,
  })
  .refine(
    (event) =>
      Date.parse(event.doorsOpenAt) <= Date.parse(event.startsAt) &&
      Date.parse(event.startsAt) < Date.parse(event.endsAt),
    "Invalid event chronology",
  );
export const taskStatusUpdateSchema = z.strictObject({
  status: taskStatusSchema,
});
export const idempotencyHeadersSchema = z.strictObject({
  "idempotency-key": z
    .string()
    .min(16)
    .max(128)
    .regex(/^[A-Za-z0-9_-]+$/),
});
export const syncBatchSchema = z.strictObject({
  eventId: idSchema,
  scannerId: idSchema,
  scans: z
    .array(
      z.strictObject({
        ticketId: idSchema,
        scannedAt: timestampSchema,
        gateId: z.number().int().min(0).max(255),
        scanResult: z.enum(["valid", "duplicate_attempt", "revoked"]),
      }),
    )
    .min(1)
    .max(500),
});

export const splitMemberInputSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  phone: phoneSchema.optional(),
  amountPaise: moneySchema.min(100),
});

export const splitInitiateSchema = SeatHoldRequest.extend({
  quantity: z.number().int().min(2).max(10),
  ...attendeeFields,
  members: z.array(splitMemberInputSchema).min(2).max(10),
});

export const splitPayShareSchema = z.strictObject({
  payerName: z.string().trim().min(1).max(120).optional(),
  payerPhone: phoneSchema.optional(),
  coverRemaining: z.boolean().optional(),
});
