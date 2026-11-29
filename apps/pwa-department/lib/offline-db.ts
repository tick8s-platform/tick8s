import Dexie, { type Table } from "dexie";

export interface OfflineMutation {
  id?: number;
  endpoint: string;
  method: "POST" | "PATCH";
  body: Record<string, unknown>;
  createdAt: number;
}

class DeptOfflineDatabase extends Dexie {
  pendingMutations!: Table<OfflineMutation, number>;

  constructor() {
    super("tick8s-dept-ops-offline");
    this.version(1).stores({
      pendingMutations: "++id, endpoint, createdAt",
    });
  }
}

export const offlineDb = new DeptOfflineDatabase();

export async function enqueueOfflineMutation(
  endpoint: string,
  method: "POST" | "PATCH",
  body: Record<string, unknown>,
): Promise<void> {
  await offlineDb.pendingMutations.add({
    endpoint,
    method,
    body,
    createdAt: Date.now(),
  });
}

export async function flushOfflineMutations(token: string, apiUrl: string): Promise<number> {
  const items = await offlineDb.pendingMutations.orderBy("createdAt").toArray();
  let flushed = 0;
  for (const item of items) {
    try {
      const res = await fetch(`${apiUrl}${item.endpoint}`, {
        method: item.method,
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(item.body),
      });
      if (res.ok && item.id !== undefined) {
        await offlineDb.pendingMutations.delete(item.id);
        flushed += 1;
      }
    } catch {
      break;
    }
  }
  return flushed;
}
