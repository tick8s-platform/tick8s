import { enqueueOfflineMutation } from "./offline-db";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

export async function apiRequest<T>(
  path: string,
  token: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: Record<string, unknown>;
    queueIfOffline?: boolean;
  } = {},
): Promise<T> {
  const method = options.method ?? "GET";
  if (
    options.queueIfOffline &&
    typeof navigator !== "undefined" &&
    !navigator.onLine &&
    (method === "POST" || method === "PATCH") &&
    options.body
  ) {
    await enqueueOfflineMutation(path, method, options.body);
    throw new Error("OFFLINE_QUEUED");
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(options.body ? { "content-type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });

  const json = (await res.json().catch(() => null)) as {
    status?: string;
    data?: T;
    error?: { code?: string; message?: string };
  } | null;

  if (!res.ok) {
    const err = new Error(json?.error?.message ?? `Request failed (${res.status})`);
    Object.assign(err, { status: res.status, code: json?.error?.code });
    throw err;
  }
  return (json?.data ?? json) as T;
}
