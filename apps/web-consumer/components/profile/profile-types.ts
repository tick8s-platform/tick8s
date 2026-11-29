import type { DistrictName } from "../../lib/district-context";

export type StudentVerificationStatus = "verified" | "pending" | "unverified";

export type OrderStatus =
  | "Paid"
  | "Pending"
  | "Refunded"
  | "Expired"
  | "Failed";

export type PaymentModeLabel = "UPI · Razorpay Route" | "Promoter Cash POS";

export interface UserNotificationPrefs {
  whatsappPassDelivery: boolean;
  smsFallbackAlerts: boolean;
  holdExpiryReminders: boolean;
  districtDropAlerts: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  line: string;
  pinCode: string;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  homeDistrict: DistrictName;
  institutionName: string;
  studentRollNo: string;
  studentVerificationStatus: StudentVerificationStatus;
  memberSince: string;
  avatarUrl?: string;
  birthday?: string;
  identity?: "Woman" | "Man" | "";
  married?: "Yes" | "No" | "";
  savedAddresses?: SavedAddress[];
  preferredCategories: string[];
  notifications: UserNotificationPrefs;
  erasedAt?: string;
  erasureCertificateHash?: string;
}

export interface ProfilePass {
  ticketId: string;
  serial: string;
  orderId: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  venueName: string;
  district: string;
  startDateTime: string;
  dateLabel: string;
  tierName: string;
  quantity: number;
  amountInr: number;
  paymentMode: PaymentModeLabel;
  scanStatus: "valid" | "scanned";
  scannedAtLabel?: string;
  gateLabel?: string;
  cardImage: string;
  totpSecret: string;
}

export interface ProfileOrder {
  id: string;
  eventId: string;
  eventSlug: string;
  title: string;
  venueName: string;
  district: string;
  eventDate: string;
  orderedAt: string;
  tierName: string;
  quantity: number;
  grossInr: number;
  discountInr: number;
  platformFeeInr: number;
  gstInr: number;
  amountInr: number;
  paymentMode: PaymentModeLabel;
  status: OrderStatus;
  ticketId: string;
  serial: string;
  scanStatus: "valid" | "scanned" | "refunded";
  scannedAtLabel?: string;
  gateLabel?: string;
  cardImage: string;
}

export interface ErasureCertificate {
  certificateHash: string;
  erasedAt: string;
  ticketsAnonymized: number;
  financialRecordsPreserved: number;
}

export interface GstBreakdown {
  grossInr: number;
  discountInr: number;
  admissionNetInr: number;
  platformFeeInr: number;
  cgstInr: number;
  sgstInr: number;
  gstInr: number;
  totalInr: number;
}

export const SELLER_DETAILS = {
  legalName: "Tick8's Entertainment Services Pvt. Ltd.",
  address: "Ward 5, Sasaram, Rohtas, Bihar 821115",
  gstin: "10ABCDE1234F1Z5",
  sac: "9996",
  stateCode: "Bihar (10)",
} as const;

export function computeGstBreakdown(order: ProfileOrder): GstBreakdown {
  const admissionNetInr = Math.max(0, order.grossInr - order.discountInr);
  const cgstInr = Math.floor(order.gstInr / 2);
  const sgstInr = order.gstInr - cgstInr;
  return {
    grossInr: order.grossInr,
    discountInr: order.discountInr,
    admissionNetInr,
    platformFeeInr: order.platformFeeInr,
    cgstInr,
    sgstInr,
    gstInr: order.gstInr,
    totalInr: admissionNetInr + order.platformFeeInr + order.gstInr,
  };
}

export function buildCalendarIcs(pass: ProfilePass): string {
  const start = new Date(pass.startDateTime);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const formatIcsDate = (date: Date) =>
    date
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");

  const escapeText = (value: string) =>
    value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tick8s//Consumer Pass Wallet//EN",
    "BEGIN:VEVENT",
    `UID:${pass.ticketId}@tick8s.in`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${escapeText(pass.eventTitle)} (${escapeText(pass.tierName)})`,
    `LOCATION:${escapeText(`${pass.venueName}, ${pass.district}, Bihar`)}`,
    `DESCRIPTION:${escapeText(`Tick8s Pass #${pass.serial} · Order ${pass.orderId}. Works offline at 0 kbps via /tickets/${pass.ticketId}.`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
