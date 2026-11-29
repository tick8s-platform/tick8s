import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import tls from "node:tls";
import { fileURLToPath } from "node:url";
import pg, { type PoolConfig } from "pg";

function resolveSupabaseCaBundle(hostname: string): string[] | undefined {
  const customPath = process.env.DATABASE_CA_CERT_PATH?.trim();
  const isSupabaseHost =
    hostname.endsWith(".supabase.com") ||
    hostname.endsWith(".supabase.co") ||
    hostname.includes("pooler.supabase");

  const candidates = customPath
    ? [customPath]
    : isSupabaseHost
      ? [
          resolve(
            dirname(fileURLToPath(import.meta.url)),
            "../certs/supabase-root-2021-ca.crt",
          ),
        ]
      : [];

  for (const certPath of candidates) {
    if (existsSync(certPath)) {
      return [...tls.rootCertificates, readFileSync(certPath, "utf8")];
    }
  }
  return undefined;
}

export function createPoolerConfig(
  connectionString = process.env.DATABASE_URL,
): PoolConfig {
  if (!connectionString) throw new Error("DATABASE_URL is required");
  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error("Invalid DATABASE_URL");
  }
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    url.port !== "6543"
  )
    throw new Error(
      "Database must use PostgreSQL transaction pooler port 6543",
    );
  if (!url.hostname || !url.username || !url.password || url.pathname === "/")
    throw new Error("Incomplete database configuration");
  if (url.searchParams.get("pgbouncer") !== "true")
    throw new Error("DATABASE_URL must enable pgbouncer=true");
  for (const key of url.searchParams.keys()) {
    if (!["pgbouncer", "sslmode", "connection_limit"].includes(key))
      throw new Error("Unsupported database URL option");
  }
  const sslmode = url.searchParams.get("sslmode");
  if (sslmode && !["require", "verify-full"].includes(sslmode))
    throw new Error("Database TLS cannot be disabled");

  const caBundle = resolveSupabaseCaBundle(url.hostname);

  // Pass parsed fields so URI options cannot override certificate verification or pool limits.
  return {
    host: url.hostname,
    port: 6543,
    database: decodeURIComponent(url.pathname.slice(1)),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000,
    statement_timeout: 8000,
    idle_in_transaction_session_timeout: 10000,
    ssl: caBundle
      ? { rejectUnauthorized: true, ca: caBundle }
      : { rejectUnauthorized: true },
    application_name: "tick8s",
  };
}

export function createDatabasePool(connectionString?: string): pg.Pool {
  return new pg.Pool(createPoolerConfig(connectionString));
}
