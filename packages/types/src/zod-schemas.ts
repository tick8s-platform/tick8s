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
const optionalPromoCodeField = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_-]{3,20}$/)
  .optional();
// Identity and price are determined by the authenticated server, never supplied by checkout.
export const initiateOrderSchema = SeatHoldRequest.extend({
  ...attendeeFields,
  referralCode: optionalPromoCodeField,
  promoCode: optionalPromoCodeField,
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

export const artistSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);

export const clientKeySchema = z
  .string()
  .trim()
  .min(8)
  .max(80)
  .regex(/^[A-Za-z0-9_-]+$/);

export const rateArtistSchema = z.strictObject({
  stars: z.number().int().min(1).max(5),
  clientKey: clientKeySchema,
});

export const followArtistSchema = z.strictObject({
  following: z.boolean(),
  clientKey: clientKeySchema,
});

export const initiateTransferSchema = z.strictObject({
  recipientName: z.string().trim().min(2).max(120),
  recipientPhone: phoneSchema,
});

export const transferTokenParamSchema = z.strictObject({
  token: z.string().trim().regex(/^[a-f0-9]{32,64}$/i),
});

export const cloudinarySignatureRequestSchema = z.strictObject({
  folder: z.enum(["events", "avatars", "artists"]).default("events"),
});

const ALLOWED_POSTER_HOSTS = new Set([
  "res.cloudinary.com",
  "img.clerk.com",
  "images.clerk.dev",
  "lh3.googleusercontent.com",
]);

function isAllowedPosterUrl(value: string): boolean {
  if (value.startsWith("/assets/")) return true;
  if (!value.startsWith("https://")) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && ALLOWED_POSTER_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export const quickCreateEventSchema = z
  .strictObject({
    organizationId: idSchema.optional(),
    title: z.string().trim().min(2).max(255),
    description: z.string().trim().max(20000).default(""),
    category: z.string().trim().min(1).max(80),
    district: z.string().trim().min(1).max(100),
    state: z.string().trim().min(1).max(100).default("Bihar"),
    venueName: z.string().trim().min(1).max(255),
    venueAddress: z.string().trim().max(1000).optional(),
    showFormat: z.enum(["single", "recurring"]).default("single"),
    doorsOpenAt: timestampSchema.optional(),
    startsAt: timestampSchema,
    endsAt: timestampSchema,
    ticketPriceInr: z.number().finite().min(0).max(100000),
    ticketCapacity: z.number().int().min(1).max(200000).default(100),
    organizerName: z.string().trim().min(1).max(255).optional(),
    posterUrl: z
      .string()
      .trim()
      .max(2048)
      .refine(
        isAllowedPosterUrl,
        "Poster URL must use an allowed HTTPS asset host or /assets/",
      )
      .nullable()
      .optional(),
  })
  .refine(
    (event) =>
      Date.parse(event.startsAt) < Date.parse(event.endsAt) &&
      (!event.doorsOpenAt ||
        Date.parse(event.doorsOpenAt) <= Date.parse(event.startsAt)),
    "Invalid event chronology",
  );

export const issueCompTicketSchema = z.strictObject({
  tierId: idSchema,
  attendeeName: z.string().trim().min(1).max(255),
  attendeePhone: phoneSchema,
  attendeeRollNo: z.string().trim().min(1).max(100).optional(),
  attendeeInstitution: z.string().trim().min(1).max(255).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const updateEventStatusSchema = z.strictObject({
  status: z.enum([
    "draft",
    "upcoming",
    "doors_open",
    "live",
    "completed",
    "cancelled",
    "archived",
  ]),
});

