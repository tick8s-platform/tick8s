"use client";

import {
  deptDb,
  enqueueOfflineMutation,
  readPortalSnapshot,
  writePortalSnapshot,
} from "./offline-db";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/$/, "");

export interface ApiEnvelope<T> {
  status: string;
  data: T;
  error?: { code: string; message: string };
}

export async function apiFetch<T>(
  path: string,
  options: {
    token?: string | null;
    cacheKey?: string;
  } = {},
): Promise<{
  data: T | null;
  fromCache: boolean;
  error: string | null;
  statusCode?: number;
  code?: string;
}> {
  const url = `${API_BASE}${path}`;
  try {
    const res = await fetch(url, {
      headers: {
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => null)) as {
        error?: { code?: string; message?: string };
      } | null;
      const err = new Error(
        errBody?.error?.message ?? `Request failed (${res.status})`,
      ) as Error & { statusCode?: number; code?: string };
      err.statusCode = res.status;
      if (errBody?.error?.code) err.code = errBody.error.code;
      throw err;
    }
    const json = (await res.json()) as ApiEnvelope<T>;
    if (options.cacheKey) {
      await writePortalSnapshot(options.cacheKey, json.data);
    }
    return { data: json.data, fromCache: false, error: null, statusCode: 200 };
  } catch (err) {
    const statusCode =
      typeof err === "object" && err !== null && "statusCode" in err
        ? Number((err as { statusCode?: number }).statusCode)
        : 0;
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: string }).code ?? "")
        : undefined;
    // Never mask 401/403 authorization rejections with stale cached data
    if (options.cacheKey && statusCode !== 401 && statusCode !== 403) {
      const cached = await readPortalSnapshot<T>(options.cacheKey);
      if (cached) {
        return { data: cached, fromCache: true, error: null };
      }
    }
    return {
      data: null,
      fromCache: false,
      error: err instanceof Error ? err.message : "Network unavailable",
      ...(statusCode ? { statusCode } : {}),
      ...(code ? { code } : {}),
    };
  }
}

export async function apiMutate<T>(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  body: Record<string, unknown>,
  options: { token?: string | null; label?: string } = {},
): Promise<{ ok: boolean; queuedOffline: boolean; data?: T; error?: string }> {
  const clientMutationId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const payloadWithId = { ...body, clientMutationId };

  if (
    typeof navigator !== "undefined" &&
    (!navigator.onLine || !options.token)
  ) {
    await enqueueOfflineMutation({
      clientMutationId,
      endpoint: path,
      method,
      bodyJson: JSON.stringify(payloadWithId),
      ...(options.label ? { label: options.label } : {}),
    });
    return { ok: true, queuedOffline: true };
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: JSON.stringify(payloadWithId),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      return {
        ok: false,
        queuedOffline: false,
        error: errBody?.error?.message ?? `Request failed (${res.status})`,
      };
    }

    const json = (await res.json().catch(() => ({ data: undefined }))) as ApiEnvelope<T>;
    return { ok: true, queuedOffline: false, data: json.data };
  } catch {
    await enqueueOfflineMutation({
      clientMutationId,
      endpoint: path,
      method,
      bodyJson: JSON.stringify(payloadWithId),
      ...(options.label ? { label: options.label } : {}),
    });
    return { ok: true, queuedOffline: true };
  }
}

export async function flushOfflineMutations(token?: string | null): Promise<{
  flushed: number;
  remaining: number;
}> {
  if (
    typeof window === "undefined" ||
    !navigator.onLine ||
    !token
  ) {
    return { flushed: 0, remaining: await deptDb.queuedMutations.count() };
  }
  const queued = await deptDb.queuedMutations.orderBy("createdAt").toArray();
  let flushed = 0;

  for (const item of queued) {
    try {
      const res = await fetch(`${API_BASE}${item.endpoint}`, {
        method: item.method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: item.bodyJson,
      });
      if (res.ok && item.id !== undefined) {
        await deptDb.queuedMutations.delete(item.id);
        flushed += 1;
      } else if (item.id !== undefined) {
        await deptDb.queuedMutations.update(item.id, {
          attempts: item.attempts + 1,
          lastError: `HTTP ${res.status}`,
        });
      }
    } catch (err) {
      if (item.id !== undefined) {
        await deptDb.queuedMutations.update(item.id, {
          attempts: item.attempts + 1,
          lastError: err instanceof Error ? err.message : "Network error",
        });
      }
      break;
    }
  }

  return { flushed, remaining: await deptDb.queuedMutations.count() };
}
