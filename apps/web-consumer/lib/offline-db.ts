import Dexie, { type EntityTable } from "dexie";

export interface OfflinePassRecord {
  ticketId: string;
  eventId: string;
  serial: string;
  eventTitle: string;
  venue: string;
  district?: string;
  tierName?: string;
  startsAt: string;
  attendeeName: string;
  attendeePhone: string;
  totpSecret: string;
  scanStatus?: string;
  serverTimeOffsetMs?: number;
  savedAt: number;
}

class PassVault extends Dexie {
  passes!: EntityTable<OfflinePassRecord, "ticketId">;
  constructor() {
    super("tick8s-pass-vault");
    this.version(2).stores({ passes: "ticketId, eventId, savedAt" });
  }
}

export const passVault = new PassVault();

export async function saveOfflinePass(pass: OfflinePassRecord): Promise<void> {
  try {
    await passVault.passes.put(pass);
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

export async function listOfflinePasses(): Promise<OfflinePassRecord[]> {
  try {
    return await passVault.passes.orderBy("savedAt").reverse().toArray();
  } catch {
    return [];
  }
}
