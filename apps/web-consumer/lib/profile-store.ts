import {
  listOfflinePasses,
  passVault,
  saveOfflinePass,
  type OfflinePassRecord,
} from "./offline-db";
import type {
  ErasureCertificate,
  ProfileOrder,
  ProfilePass,
  UserProfile,
} from "../components/profile/profile-types";
import {
  demoOfflinePasses,
  demoOrders,
  demoSavedEventIds,
  demoUserProfile,
} from "./demo-data";

export const PROFILE_STORAGE_KEY = "tick8s_user_profile";
export const ORDERS_STORAGE_KEY = "tick8s_user_orders";
export const SAVED_EVENTS_STORAGE_KEY = "tick8s_saved_events";
export const CACHED_INVOICES_STORAGE_KEY = "tick8s_cached_invoices";

export const DEFAULT_USER_PROFILE: UserProfile = demoUserProfile;

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function loadLocalProfile(): UserProfile {
  const stored = safeReadJson<Partial<UserProfile> | null>(
    PROFILE_STORAGE_KEY,
    null,
  );
  if (!stored) return DEFAULT_USER_PROFILE;
  return {
    ...DEFAULT_USER_PROFILE,
    ...stored,
    notifications: {
      ...DEFAULT_USER_PROFILE.notifications,
      ...(stored.notifications ?? {}),
    },
    preferredCategories: Array.isArray(stored.preferredCategories)
      ? stored.preferredCategories
      : [],
  };
}

export function saveLocalProfile(profile: UserProfile): void {
  safeWriteJson(PROFILE_STORAGE_KEY, profile);
}

export function loadLocalOrders(): ProfileOrder[] {
  const stored = safeReadJson<ProfileOrder[] | null>(ORDERS_STORAGE_KEY, null);
  return Array.isArray(stored) ? stored : demoOrders;
}

export function saveLocalOrders(orders: ProfileOrder[]): void {
  safeWriteJson(ORDERS_STORAGE_KEY, orders);
}

export function loadSavedEventIds(): string[] {
  const stored = safeReadJson<string[] | null>(SAVED_EVENTS_STORAGE_KEY, null);
  return Array.isArray(stored) ? stored : demoSavedEventIds;
}

export function saveSavedEventIds(ids: string[]): void {
  safeWriteJson(SAVED_EVENTS_STORAGE_KEY, ids);
}

export function loadCachedInvoiceIds(): string[] {
  const stored = safeReadJson<string[] | null>(
    CACHED_INVOICES_STORAGE_KEY,
    null,
  );
  return Array.isArray(stored) ? stored : ["order-demo-001", "order-demo-003"];
}

export function markInvoiceCached(orderId: string): string[] {
  const existing = loadCachedInvoiceIds();
  if (existing.includes(orderId)) return existing;
  const next = [orderId, ...existing];
  safeWriteJson(CACHED_INVOICES_STORAGE_KEY, next);
  return next;
}

export function derivePassesFromOrders(orders: ProfileOrder[]): {
  activePasses: ProfilePass[];
  pastPasses: ProfilePass[];
} {
  const nowMs = Date.now();
  const activePasses: ProfilePass[] = [];
  const pastPasses: ProfilePass[] = [];

  for (const order of orders) {
    if (order.status !== "Paid" || order.scanStatus === "refunded" || !order.ticketId) continue;

    const eventEndMs = Date.parse(order.eventDate) + 6 * 60 * 60 * 1000;
    const isPast = order.scanStatus === "scanned" || eventEndMs < nowMs;
    const dateObj = new Date(order.eventDate);
    const dateLabel = Number.isNaN(dateObj.getTime())
      ? order.eventDate
      : `${dateObj.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })} · ${dateObj.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        })}`;

    const pass: ProfilePass = {
      ticketId: order.ticketId,
      serial: order.serial,
      orderId: order.id,
      eventId: order.eventId,
      eventSlug: order.eventSlug,
      eventTitle: order.title,
      venueName: order.venueName,
      district: order.district,
      startDateTime: order.eventDate,
      dateLabel,
      tierName: order.tierName,
      quantity: order.quantity,
      amountInr: order.amountInr,
      paymentMode: order.paymentMode,
      scanStatus: order.scanStatus === "scanned" ? "scanned" : "valid",
      ...(order.scannedAtLabel ? { scannedAtLabel: order.scannedAtLabel } : {}),
      ...(order.gateLabel ? { gateLabel: order.gateLabel } : {}),
      cardImage: order.cardImage,
      totpSecret:
        demoOfflinePasses.find((p) => p.ticketId === order.ticketId)
          ?.totpSecret ?? "",
    };

    if (isPast) {
      pastPasses.push(pass);
    } else {
      activePasses.push(pass);
    }
  }

  return { activePasses, pastPasses };
}

export async function syncPassRecordToOfflineVault(
  record: OfflinePassRecord,
): Promise<OfflinePassRecord> {
  await saveOfflinePass(record);
  return record;
}

export async function readAllOfflinePasses(): Promise<OfflinePassRecord[]> {
  const stored = await listOfflinePasses();
  return stored.length > 0 ? stored : demoOfflinePasses;
}

export async function clearAllOfflinePasses(): Promise<void> {
  try {
    await passVault.passes.clear();
  } catch {
    // Ignore IndexedDB unavailable in restricted environments
  }
}

/** Clears personal account caches on sign-out so a guest session never inherits user data. */
export async function clearUserLocalSessionData(): Promise<void> {
  if (typeof window !== "undefined") {
    const personalKeys = [
      PROFILE_STORAGE_KEY,
      ORDERS_STORAGE_KEY,
      SAVED_EVENTS_STORAGE_KEY,
      CACHED_INVOICES_STORAGE_KEY,
      "tick8s_saved_upi_methods",
      "tick8s_squad_contacts",
      "tick8s_checkout_autopay",
    ];
    for (const key of personalKeys) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore storage unavailable in restricted environments
      }
    }
  }
  await clearAllOfflinePasses();
}

export async function computeSha256Hex(payload: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  return "sha256-offline-device-checksum-unavailable";
}

export async function performLocalErasure(
  orders: ProfileOrder[],
): Promise<ErasureCertificate> {
  const nowIso = new Date().toISOString();
  const certificateHash = await computeSha256Hex(
    `${nowIso}:${orders.length}:DPDP_ACT_2023_RIGHT_TO_ERASURE`,
  );
  const anonymizedOrders = orders.map((order) => ({
    ...order,
    scanStatus: "refunded" as const,
  }));
  saveLocalOrders(anonymizedOrders);
  saveSavedEventIds([]);
  await clearAllOfflinePasses();

  const erasedProfile: UserProfile = {
    ...DEFAULT_USER_PROFILE,
    fullName: "DELETED_USER",
    phone: "",
    email: "",
    institutionName: "Redacted per DPDP Act 2023",
    studentRollNo: "",
    studentVerificationStatus: "unverified",
    preferredCategories: [],
    erasedAt: nowIso,
    erasureCertificateHash: certificateHash,
  };
  saveLocalProfile(erasedProfile);

  return {
    certificateHash,
    erasedAt: nowIso,
    ticketsAnonymized: orders.filter((o) => o.status !== "Refunded").length,
    financialRecordsPreserved: orders.length,
  };
}
