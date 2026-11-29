import Dexie, { type EntityTable } from "dexie";
import type { DigitalPassDto, EntryMode, PendingTransferSummary } from "@tick8s/types";

export interface OfflinePassRecord {
  ticketId: string;
  orderId?: string;
  eventId: string;
  serial: string;
  eventTitle: string;
  venue: string;
  district?: string;
  doorsOpenAt?: string;
  tierName?: string;
  startsAt: string;
  entryMode?: EntryMode;
  attendeeName: string;
  attendeePhone: string;
  totpSecret: string;
  scanStatus?: string;
  transferCount?: number;
  transferable?: boolean;
  pendingTransfer?: PendingTransferSummary | null;
  siblingTicketIds?: string[];
  serverTimeOffsetMs?: number;
  savedAt: number;
}

class PassVault extends Dexie {
  passes!: EntityTable<OfflinePassRecord, "ticketId">;
  constructor() {
    super("tick8s-pass-vault");
    this.version(2).stores({ passes: "ticketId, eventId, savedAt" });
    this.version(3).stores({ passes: "ticketId, orderId, eventId, savedAt" });
  }
}

export const passVault = new PassVault();

export function mapDigitalPassToOfflineRecord(
  pass: DigitalPassDto,
): OfflinePassRecord {
  return {
    ticketId: pass.ticketId,
    orderId: pass.orderId,
    eventId: pass.eventId,
    serial: pass.serial,
    eventTitle: pass.eventTitle,
    venue: pass.venueName,
    district: pass.district,
    doorsOpenAt: pass.doorsOpenAt,
    tierName: pass.tierName,
    startsAt: pass.startsAt,
    entryMode: pass.entryMode,
    attendeeName: pass.attendeeName,
    attendeePhone: pass.attendeePhone,
    totpSecret: pass.totpSecret,
    scanStatus: pass.scanStatus,
    transferCount: pass.transferCount,
    transferable: pass.transferable,
    pendingTransfer: pass.pendingTransfer,
    siblingTicketIds: pass.siblingTicketIds,
    serverTimeOffsetMs: pass.serverTimeMs - Date.now(),
    savedAt: Date.now(),
  };
}

export async function saveOfflinePass(pass: OfflinePassRecord): Promise<void> {
  try {
    await passVault.passes.put(pass);
  } catch {
    // Ignore IndexedDB quota / private mode failures
  }
}

export async function saveOfflinePasses(
  passes: OfflinePassRecord[],
): Promise<void> {
  if (passes.length === 0) return;
  try {
    await passVault.passes.bulkPut(passes);
  } catch {
    // Ignore IndexedDB quota / private mode failures
  }
}

export async function readOfflinePass(
  ticketId: string,
): Promise<OfflinePassRecord | undefined> {
  try {
    return await passVault.passes.get(ticketId);
  } catch {
    return undefined;
  }
}

export async function readOfflinePassesByOrder(
  orderId: string,
): Promise<OfflinePassRecord[]> {
  try {
    const matches = await passVault.passes
      .where("orderId")
      .equals(orderId)
      .toArray();
    return matches.sort((a, b) => Number(a.serial) - Number(b.serial));
  } catch {
    return [];
  }
}

export async function removeOfflinePass(ticketId: string): Promise<void> {
  try {
    await passVault.passes.delete(ticketId);
  } catch {
    // Ignore IndexedDB quota / private mode failures
  }
}

export async function listOfflinePasses(): Promise<OfflinePassRecord[]> {
  try {
    return await passVault.passes.orderBy("savedAt").reverse().toArray();
  } catch {
    return [];
  }
}
