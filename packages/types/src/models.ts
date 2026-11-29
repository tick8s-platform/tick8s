import { z } from "zod";

export const idSchema = z.uuid();
export const phoneSchema = z.string().regex(/^\+[1-9]\d{7,14}$/);
export const moneySchema = z.number().int().min(0).max(999_999_999);
export const timestampSchema = z.iso.datetime({ offset: true });
export const UserRole = z.enum([
  "customer",
  "organizer",
  "promoter",
  "bouncer",
  "admin",
]);
export type UserRole = z.infer<typeof UserRole>;
export const TicketScanStatus = z.enum([
  "valid",
  "scanned",
  "revoked",
  "duplicate_attempt",
]);
export type TicketScanStatus = z.infer<typeof TicketScanStatus>;
export const eventStatusSchema = z.enum([
  "draft",
  "upcoming",
  "doors_open",
  "live",
  "completed",
  "cancelled",
  "archived",
]);
export const entryModeSchema = z.enum([
  "mticket_totp",
  "eticket_pdf",
  "hybrid",
]);
export type EntryMode = z.infer<typeof entryModeSchema>;
export const transferStatusSchema = z.enum([
  "pending",
  "claimed",
  "cancelled",
  "expired",
]);
export type TransferStatus = z.infer<typeof transferStatusSchema>;
export const taskStatusSchema = z.enum([
  "pending",
  "in_progress",
  "overdue",
  "blocked",
  "completed",
]);
export const orderStatusSchema = z.enum([
  "pending",
  "paid",
  "failed",
  "expired",
  "refunded",
]);
export const userSchema = z.strictObject({
  id: idSchema,
  clerkUserId: z.string().min(1).max(255),
  fullName: z.string().min(1).max(255),
  phone: phoneSchema,
  role: UserRole,
});
export const eventSchema = z.strictObject({
  id: idSchema,
  organizationId: idSchema,
  title: z.string().min(1).max(255),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(100),
  district: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  venueName: z.string().min(1).max(255),
  startsAt: timestampSchema,
  endsAt: timestampSchema,
  status: eventStatusSchema,
});
export const ticketTierSchema = z
  .strictObject({
    id: idSchema,
    eventId: idSchema,
    name: z.string().min(1).max(100),
    pricePaise: moneySchema,
    totalCapacity: z.number().int().positive(),
    seatsSold: z.number().int().nonnegative(),
    maxPerOrder: z.number().int().min(1).max(10),
  })
  .refine(
    (tier) => tier.seatsSold <= tier.totalCapacity,
    "Seats sold exceed capacity",
  );
export const orderSchema = z
  .strictObject({
    id: idSchema,
    eventId: idSchema,
    userId: idSchema,
    promoterId: idSchema.nullable(),
    grossPaise: moneySchema,
    discountPaise: moneySchema,
    feePaise: moneySchema,
    totalPaise: moneySchema,
    status: orderStatusSchema,
  })
  .refine(
    (order) =>
      order.discountPaise <= order.grossPaise &&
      order.totalPaise ===
        order.grossPaise - order.discountPaise + order.feePaise,
    "Invalid order totals",
  );
export const ticketSchema = z.strictObject({
  id: idSchema,
  eventId: idSchema,
  orderId: idSchema,
  tierId: idSchema,
  serial: z.string().regex(/^[1-9]\d{0,18}$/),
  attendeeName: z.string().min(1).max(255),
  scanStatus: TicketScanStatus,
});
export const taskSchema = z.strictObject({
  id: idSchema,
  eventId: idSchema,
  workstreamId: idSchema,
  title: z.string().min(1).max(255),
  status: taskStatusSchema,
  severity: z.enum(["low", "medium", "high", "critical"]),
  assigneeId: idSchema.nullable(),
});
export type User = z.infer<typeof userSchema>;
export type Event = z.infer<typeof eventSchema>;
export type TicketTier = z.infer<typeof ticketTierSchema>;
export type Order = z.infer<typeof orderSchema>;
export type Ticket = z.infer<typeof ticketSchema>;
export type Task = z.infer<typeof taskSchema>;
