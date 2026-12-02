import Dexie, { type Table } from "dexie";

export interface OfflineQueuedMutation {
  id?: number | undefined;
  clientMutationId: string;
  endpoint: string;
  method: "POST" | "PATCH" | "DELETE";
  bodyJson: string;
  label?: string | undefined;
  createdAt: number;
  attempts: number;
  lastError?: string | null | undefined;
}

export interface OfflinePortalSnapshot {
  cacheKey: string;
  payloadJson: string;
  updatedAt: number;
}

export interface OfflineGateScanRecord {
  id: string;
  eventSlug: string;
  gateId: string;
  ticketCode: string;
  status: "admitted" | "duplicate" | "revoked" | "queued";
  scannedAt: number;
  synced: number; // 0 = pending, 1 = synced
}

class Tick8sDeptOfflineDb extends Dexie {
  queuedMutations!: Table<OfflineQueuedMutation, number>;
  portalSnapshots!: Table<OfflinePortalSnapshot, string>;
  pendingGateScans!: Table<OfflineGateScanRecord, string>;

  constructor() {
    super("tick8s_dept_portal_v1");
    this.version(1).stores({
      queuedMutations: "++id, clientMutationId, endpoint, createdAt",
      portalSnapshots: "cacheKey, updatedAt",
      pendingGateScans: "id, eventSlug, synced, scannedAt",
    });
    this.version(2).stores({
      queuedMutations: "++id, clientMutationId, endpoint, createdAt",
      portalSnapshots: "cacheKey, updatedAt",
      pendingGateScans: "id, eventSlug, synced, scannedAt",
    });
  }
}

export const deptDb = new Tick8sDeptOfflineDb();

export async function enqueueOfflineMutation(
  entry: Omit<OfflineQueuedMutation, "id" | "createdAt" | "attempts">,
): Promise<number> {
  if (typeof window === "undefined") return -1;
  return deptDb.queuedMutations.add({
    ...entry,
    createdAt: Date.now(),
    attempts: 0,
    lastError: null,
  });
}

export async function listPendingMutations(): Promise<OfflineQueuedMutation[]> {
  if (typeof window === "undefined") return [];
  return deptDb.queuedMutations.orderBy("createdAt").toArray();
}

export async function removeQueuedMutation(id: number): Promise<void> {
  if (typeof window === "undefined") return;
  await deptDb.queuedMutations.delete(id);
}

export async function getPendingMutationCount(): Promise<number> {
  if (typeof window === "undefined") return 0;
  return deptDb.queuedMutations.count();
}

export async function readPortalSnapshot<T>(cacheKey: string): Promise<T | null> {
  if (typeof window === "undefined") return null;
  try {
    const row = await deptDb.portalSnapshots.get(cacheKey);
    if (!row) return null;
    return JSON.parse(row.payloadJson) as T;
  } catch {
    return null;
  }
}

export async function writePortalSnapshot(
  cacheKey: string,
  payload: unknown,
): Promise<void> {
  if (typeof window === "undefined") return;
  await deptDb.portalSnapshots.put({
    cacheKey,
    payloadJson: JSON.stringify(payload),
    updatedAt: Date.now(),
  });
}
