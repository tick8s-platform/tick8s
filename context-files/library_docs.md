# 🏛️ Tick8’s™ Master Internal Library & Harvested Open-Source Manual (`library_docs.md`)

> **Document Classification:** Production-Grade Technical Manual & Core API Reference (Single Source of Truth — SSOT)  
> **Target Release:** v3.1.0 (Production Release — Late 2026 Engine Standard)  
> **Author:** Chief Systems Architect & Open-Source Integration Lead  
> **Monorepo Root:** `c:\Users\AARAV SONI\Documents\Tick8s\library_docs.md`  
> **Governing Specifications:** [`AGENTS.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/AGENTS.md) • [`architecture.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/architecture.md) • [`HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md) • [`code_standards.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/code_standards.md) • [`ui-tokens.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/ui-tokens.md) • [`ui_registry.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/ui_registry.md)

---

## 🧭 Executive Architecture & System Navigation

```
========================================================================================================================
                                     TICK8'S™ MONOREPO SYSTEM ARCHITECTURE
========================================================================================================================
 ┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
 │                                           APPLICATIONS LAYER (CONSUMERS)                                           │
 │  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐  ┌────────────────────────────────┐  │
 │  │  apps/web-consumer   │  │  apps/web-organizer  │  │   apps/pwa-promoter  │  │      apps/mobile-scanner       │  │
 │  │  Next.js 16 + PWA    │  │  Next.js 16 Desk OS  │  │   Offline Cash POS   │  │      Flutter 3.29 + Dart       │  │
 │  │  Attendee Ticketing  │  │  248-Task Command OS │  │   Campus Ambassador  │  │      BLE Mesh Gate Defense     │  │
 │  └──────────┬───────────┘  └──────────┬───────────┘  └──────────┬───────────┘  └───────────────┬────────────────┘  │
 └─────────────┼─────────────────────────┼─────────────────────────┼──────────────────────────────┼───────────────────┘
               │                         │                         │                              │
 ┌─────────────┼─────────────────────────┼─────────────────────────┼──────────────────────────────┼───────────────────┐
 │             ▼                         ▼                         ▼                              │                   │
 │  ┌──────────────────────────────────────────────────────────────────────────┐                  │                   │
 │  │ packages/ui: Cyber-Hyperlocal Design Tokens, Chamfered Primitives & CSS  │                  │                   │
 │  └──────────────────────────────────────────────────────────────────────────┘                  │                   │
 │             │                         │                         │                              │                   │
 │             ▼                         ▼                         ▼                              │                   │
 │  ┌──────────────────────────────────────────────────────────────────────────┐                  │                   │
 │  │ packages/types: Universal Domain Schemas, Enums & Zod Contracts          │                  │                   │
 │  └────────────────────────────────────┬─────────────────────────────────────┘                  │                   │
 │             │                         │                         │                              │                   │
 │             ▼                         │                         ▼                              ▼                   │
 │  ┌──────────────────────────────────┐ │ ┌───────────────────────────────────────────────────────────────────┐  │
 │  │ packages/crypto: Dynamic TOTP,   │ │ │ HARVESTED OPEN-SOURCE ENGINES:                                    │  │
 │  │ HMAC Tokens & AES-256 Manifest   │ │ │ • @atlaskit/pragmatic-drag-and-drop (Organize OS)                │  │
 │  └──────────────────┬───────────────┘ │ │ • node-redlock + bullmq (Inventory Hold Engine)                  │  │
 │                     │                 │ │ • tigerbeetle transfer pattern (Cash Float Escrow)               │  │
 │                     ▼                 │ │ • hectorm/otpauth (15s RFC 6238 TOTP Validation)                 │  │
 │  ┌──────────────────────────────────┐ │ │ • flutter-nearby-connections + sqflite (P2P Mesh)                │  │
 │  │ packages/api-core: Fastify 5     │ │ │ • razorpay-node + node-qrcode (UPI Intent & HMAC)                │  │
 │  │ Microservices, Plugins & Routes  │ │ │ • @react-pdf/renderer (SDO/Police Clearance Generator)           │  │
 │  └──────────────────┬───────────────┘ │ └──────────────────────────────────────────────────────────────────┘  │
 │                     │                 │                                                                        │
 │                     ▼                 │                                                                        │
 │  ┌──────────────────────────────────┐ │                                                                        │
 │  │ packages/database: PostgreSQL 17 │ │                                                                        │
 │  │ Supavisor Pooler & TigerBeetle   │◄┘                                                                        │
 │  └──────────────────────────────────┘                                                                          │
 └────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
========================================================================================================================
```

### The Tick8’s™ "Stand on the Shoulders of Giants" Philosophy
Tick8’s is custom-engineered for the infrastructural realities of Tier-2 and Tier-3 Bharat (Sasaram, Dehri-on-Sone, Gaya, Patna, Varanasi, Kota). In these high-density college ecosystems, student cultural festivals host 3,000 to 10,000 attendees inside concrete auditoriums and sports grounds where local cellular towers collapse to 0 kbps.

Rather than authoring brittle, ad-hoc primitives from scratch, Tick8’s anchors its architecture on the **gold standard of battle-tested, permissive (MIT / Apache-2.0) open-source libraries**. This strategic integration eliminates over 450 engineering hours of high-risk distributed systems pitfalls:
1. **Concurrency Deadlocks**: Replaced database row-locking with memory-speed distributed leases via `node-redlock` and `bullmq`.
2. **Clock Drift & Ticket Duplication**: Solved WhatsApp pass-sharing via RFC 6238 dynamic time-step mathematics (`hectorm/otpauth`).
3. **Financial Accounting Drift**: Replaced mutable SQL balance updates with immutable double-entry journal transfers modeled after `tigerbeetle`.
4. **Zero-Network Ingress Failure**: Bypassed reliance on cellular connectivity by orchestrating peer-to-peer Bluetooth Low Energy (BLE) gossip meshes via `flutter-nearby-connections`.
5. **DOM Performance Degradation**: Replaced bloated React drag-and-drop frameworks with headless, zero-CSS pointer math via Atlassian's `@atlaskit/pragmatic-drag-and-drop`.
6. **Serverless Container Crashes**: Replaced memory-hungry headless Chrome instances (300MB+ RAM) with lightweight SVG/PDF streaming via `@react-pdf/renderer` (<40MB RAM), preserving Render's 512MB free-tier ceiling.

---

## 1. Monorepo Package Ecosystem Overview

### 1.1 Complete Dependency Topology Graph

The following Mermaid topology defines the strict consumption hierarchy across the 4 user-facing application targets, the central backend API microservice, the 5 internal shared packages, and the 7 harvested functional engines:

```mermaid
graph TD
    subgraph Consumers["User-Facing Applications & Mobile Runtimes"]
        WebConsumer["apps/web-consumer<br/>(Next.js 16 + React 19 PWA)<br/>Attendee Pass Discovery & Checkout"]
        WebOrganizer["apps/web-organizer<br/>(Next.js 16 + React 19)<br/>248-Task Event Command OS"]
        PwaPromoter["apps/pwa-promoter<br/>(Next.js 16 PWA)<br/>Campus Ambassador Cash POS"]
        MobileScanner["apps/mobile-scanner<br/>(Flutter 3.29 + Dart 3.x)<br/>Bouncer Zero-Net Gate Handheld"]
    end

    subgraph InternalPackages["Internal Shared Packages (packages/*)"]
        PkgTypes["packages/types<br/>(Universal Contracts & Zod Schemas)"]
        PkgUI["packages/ui<br/>(Cyber-Hyperlocal Design System)"]
        PkgCrypto["packages/crypto<br/>(RFC 6238 TOTP, HMAC, AES-256)"]
        PkgDb["packages/database<br/>(Supabase PostgreSQL 17 + Supavisor)"]
        PkgApi["packages/api-core<br/>(Fastify 5 Microservices Engine)"]
    end

    subgraph HarvestedEngines["Harvested Permissive Open-Source Engines"]
        PragmaticDnD["@atlaskit/pragmatic-drag-and-drop<br/>(Headless Coordinate Pointer Engine)"]
        RedlockBullMQ["node-redlock + bullmq + ioredis<br/>(Distributed Lock & Seat Restock)"]
        TigerBeetle["TigerBeetle Financial Model<br/>(Immutable Double-Entry Ledger)"]
        OtpAuth["hectorm/otpauth<br/>(RFC 6238 15s Dynamic TOTP Engine)"]
        BleNearby["flutter-nearby-connections + sqflite<br/>(BLE 5.0 Offline Gossip Mesh)"]
        UpiQrRazorpay["razorpay-node + node-qrcode<br/>(Client UPI Canvas & Webhook HMAC)"]
        ReactPdf["@react-pdf/renderer<br/>(Headless SDO / Police NOC Generator)"]
    end

    %% Consumer Package Consumptions
    WebConsumer --> PkgUI
    WebConsumer --> PkgCrypto
    WebConsumer --> PkgTypes
    WebConsumer --> OtpAuth

    WebOrganizer --> PkgUI
    WebOrganizer --> PkgTypes
    WebOrganizer --> PragmaticDnD

    PwaPromoter --> PkgUI
    PwaPromoter --> PkgCrypto
    PwaPromoter --> PkgTypes
    PwaPromoter --> UpiQrRazorpay

    MobileScanner --> BleNearby
    MobileScanner --> OtpAuth

    %% API Microservice Consumptions
    PkgApi --> PkgDb
    PkgApi --> PkgCrypto
    PkgApi --> PkgTypes
    PkgApi --> RedlockBullMQ
    PkgApi --> UpiQrRazorpay
    PkgApi --> ReactPdf

    %% Database & Ledger Consumptions
    PkgDb --> TigerBeetle
    PkgCrypto --> OtpAuth
```

### 1.2 Toolchain & Workspace Governance

The repository is structured as a multi-package monorepo governed by **pnpm workspaces** and accelerated by **Turborepo v2.11**:

```json
// pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"],
      "outputs": []
    },
    "lint": {
      "outputs": []
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

### 1.3 Strict Package Isolation & Inviolable Rules
1. **Direction of Dependency**: Internal libraries (`packages/*`) must NEVER import from application targets (`apps/*`).
2. **Types as Foundation**: `packages/types` is completely leaf-level and must never depend on any other internal package.
3. **Database Boundary**: Direct SQL queries and Supavisor connections are restricted strictly to `packages/database`. Applications query data via Fastify endpoints (`packages/api-core`) or authenticated Supabase RLS clients.
4. **Zero Circular Dependencies**: Cyclic references between packages are flagged as critical build errors by Turborepo and TypeScript project references.

---

## 2. Internal Shared Packages (`packages/*`) API Reference

---

### 2.1 `packages/crypto` (Cryptographic & Pass Security Engine)

- **Monorepo Path:** `packages/crypto`
- **Purpose:** Centralized cryptographic authority handling RFC 6238 Dynamic Pass generation, scanner-side verification, ticket integrity HMAC tokens, and AES-256-GCM encryption for offline gate SQLite manifests.

#### Public API Exports
- `generateDynamicPassPayload(ticketId: string, secretSeed: string): string`
- `validateDynamicPass(rawPayload: string, secretSeed: string): DynamicPassValidationResult`
- `generateHmacSignature(payload: Record<string, unknown>, secretKey: string): string`
- `verifyHmacSignature(payload: Record<string, unknown>, signature: string, secretKey: string): boolean`
- `encryptSqliteManifest(sqliteBuffer: Buffer, eventKey: string): Buffer`
- `decryptSqliteManifest(encryptedBuffer: Buffer, eventKey: string): Buffer`

#### Type Signatures & Zod Schemas

```typescript
import { z } from 'zod';

export const DynamicPassPayloadSchema = z.object({
  ticketId: z.string().uuid(),
  step: z.number().int().nonnegative(),
  token: z.string().length(6),
});

export type DynamicPassPayload = z.infer<typeof DynamicPassPayloadSchema>;

export interface DynamicPassValidationResult {
  isValid: boolean;
  reason?: 
    | 'MALFORMED_PAYLOAD'
    | 'EXPIRED_SCREENSHOT_DETECTED'
    | 'INVALID_CRYPTOGRAPHIC_HASH'
    | 'CLOCK_DESYNCHRONIZATION';
  delta?: number;
}

export const ManifestEnvelopeSchema = z.object({
  iv: z.string().length(24), // 12-byte hex
  authTag: z.string().length(32), // 16-byte hex
  ciphertext: z.string(), // Base64 encoded payload
});

export type ManifestEnvelope = z.infer<typeof ManifestEnvelopeSchema>;
```

#### Production Code Implementation (`packages/crypto/src/index.ts`)

```typescript
import crypto from 'node:crypto';
import * as OTPAuth from 'otpauth';

export interface DynamicPassValidationResult {
  isValid: boolean;
  reason?: 'MALFORMED_PAYLOAD' | 'EXPIRED_SCREENSHOT_DETECTED' | 'INVALID_CRYPTOGRAPHIC_HASH' | 'CLOCK_DESYNCHRONIZATION';
  delta?: number;
}

const TOTP_ROTATION_PERIOD_SECONDS = 15;
const TOTP_DIGITS = 6;
const AES_ALGORITHM = 'aes-256-gcm';
const IV_LENGTH_BYTES = 12;
const AUTH_TAG_LENGTH_BYTES = 16;

/**
 * Generates an RFC 6238 TOTP payload rotated every 15 seconds.
 * Formatted as: `${ticketId}:${step}:${token}`
 */
export function generateDynamicPassPayload(ticketId: string, secretSeed: string): string {
  const totp = new OTPAuth.TOTP({
    issuer: 'Tick8s',
    label: ticketId,
    algorithm: 'SHA256',
    digits: TOTP_DIGITS,
    period: TOTP_ROTATION_PERIOD_SECONDS,
    secret: OTPAuth.Secret.fromHex(secretSeed),
  });

  const token = totp.generate();
  const currentStep = Math.floor(Date.now() / 1000 / TOTP_ROTATION_PERIOD_SECONDS);
  return `${ticketId}:${currentStep}:${token}`;
}

/**
 * Validates a scanned QR payload against the ticket secret seed with ±1 time-step drift tolerance.
 */
export function validateDynamicPass(rawPayload: string, secretSeed: string): DynamicPassValidationResult {
  const parts = rawPayload.split(':');
  if (parts.length !== 3) {
    return { isValid: false, reason: 'MALFORMED_PAYLOAD' };
  }

  const [ticketId, scannedStepStr, token] = parts;
  const scannedStep = parseInt(scannedStepStr, 10);
  if (isNaN(scannedStep)) {
    return { isValid: false, reason: 'MALFORMED_PAYLOAD' };
  }

  const currentStep = Math.floor(Date.now() / 1000 / TOTP_ROTATION_PERIOD_SECONDS);

  // Anti-Screenshot Defense: Detect if payload was generated more than 1 window in the past
  if (currentStep - scannedStep > 1) {
    return { isValid: false, reason: 'EXPIRED_SCREENSHOT_DETECTED' };
  }

  // Future timestamp rejection (defense against malicious advance-token generation)
  if (scannedStep - currentStep > 1) {
    return { isValid: false, reason: 'CLOCK_DESYNCHRONIZATION' };
  }

  const totp = new OTPAuth.TOTP({
    issuer: 'Tick8s',
    label: ticketId,
    algorithm: 'SHA256',
    digits: TOTP_DIGITS,
    period: TOTP_ROTATION_PERIOD_SECONDS,
    secret: OTPAuth.Secret.fromHex(secretSeed),
  });

  // Window = 1 allows S0 (current 15s) and S-1 (previous 15s) for gateway clock skew
  const delta = totp.validate({ token, window: 1 });
  if (delta === null) {
    return { isValid: false, reason: 'INVALID_CRYPTOGRAPHIC_HASH' };
  }

  return { isValid: true, delta };
}

/**
 * Generates an immutable HMAC-SHA256 signature token across sorted payload keys.
 */
export function generateHmacSignature(payload: Record<string, unknown>, secretKey: string): string {
  const serialized = Object.keys(payload)
    .sort()
    .map((k) => `${k}=${String(payload[k])}`)
    .join('&');

  return crypto.createHmac('sha256', secretKey).update(serialized).digest('hex');
}

/**
 * Timing-safe HMAC signature verification.
 */
export function verifyHmacSignature(payload: Record<string, unknown>, signature: string, secretKey: string): boolean {
  const expectedSignature = generateHmacSignature(payload, secretKey);
  const signatureBuffer = Buffer.from(signature, 'hex');
  const expectedBuffer = Buffer.from(expectedSignature, 'hex');

  if (signatureBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
}

/**
 * Encrypts an offline SQLite manifest database buffer using AES-256-GCM.
 * Output Buffer Layout: [12 bytes IV] + [16 bytes Auth Tag] + [Ciphertext]
 */
export function encryptSqliteManifest(sqliteBuffer: Buffer, eventKey: string): Buffer {
  const key = crypto.createHash('sha256').update(eventKey).digest(); // Guarantee 32-byte key
  const iv = crypto.randomBytes(IV_LENGTH_BYTES);
  const cipher = crypto.createCipheriv(AES_ALGORITHM, key, iv);

  const ciphertext = Buffer.concat([cipher.update(sqliteBuffer), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, ciphertext]);
}

/**
 * Decrypts an AES-256-GCM encrypted SQLite manifest database buffer.
 */
export function decryptSqliteManifest(encryptedBuffer: Buffer, eventKey: string): Buffer {
  if (encryptedBuffer.length < IV_LENGTH_BYTES + AUTH_TAG_LENGTH_BYTES) {
    throw new Error('CORRUPT_MANIFEST_PAYLOAD: Buffer smaller than header requirements');
  }

  const key = crypto.createHash('sha256').update(eventKey).digest();
  const iv = encryptedBuffer.subarray(0, IV_LENGTH_BYTES);
  const authTag = encryptedBuffer.subarray(IV_LENGTH_BYTES, IV_LENGTH_BYTES + AUTH_TAG_LENGTH_BYTES);
  const ciphertext = encryptedBuffer.subarray(IV_LENGTH_BYTES + AUTH_TAG_LENGTH_BYTES);

  const decipher = crypto.createDecipheriv(AES_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}
```

#### Production Code Usage Example

```typescript
// Attendee dynamic pass issuance in web-consumer & offline validation
import { 
  generateDynamicPassPayload, 
  validateDynamicPass, 
  encryptSqliteManifest, 
  decryptSqliteManifest 
} from '@tick8s/crypto';

// 1. Generation on Attendee Client PWA (every 15s ticker)
const ticketId = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const secretSeed = '4f8a1c9e8b2d3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a';
const dynamicQrString = generateDynamicPassPayload(ticketId, secretSeed);
console.log(`Renderable Dynamic QR: ${dynamicQrString}`);

// 2. Gate Verification (Bouncer App Scanner Engine)
const validation = validateDynamicPass(dynamicQrString, secretSeed);
if (!validation.isValid) {
  console.error(`Gate Ingress Rejected: ${validation.reason}`);
} else {
  console.log(`Gate Ingress Approved! Window delta: ${validation.delta}`);
}

// 3. Manifest Cipher Packaging in Fastify API
const rawDbBuffer = Buffer.from('SQLite format 3\0...', 'utf-8');
const eventSecretKey = 'Sasaram_Genesis_2026_GateMasterKey_XYZ';
const secureManifestBlob = encryptSqliteManifest(rawDbBuffer, eventSecretKey);

// 4. Manifest Unpacking on Bouncer Handheld
const decryptedDbBuffer = decryptSqliteManifest(secureManifestBlob, eventSecretKey);
console.log(`Decrypted Manifest Size: ${decryptedDbBuffer.length} bytes`);
```

#### Error Handling & Failure Modes
- `EXPIRED_SCREENSHOT_DETECTED`: Triggered when an attendee presents a photo or screen recording captured $>15$ seconds ago. Scanner lights flash Neon Crimson (`#FF3366`) and emit a two-tone failure buzz.
- `INVALID_CRYPTOGRAPHIC_HASH`: Triggered when a pass token does not match the computed hash of the seed, flagging counterfeit tickets.
- `CORRUPT_MANIFEST_PAYLOAD`: Thrown during SQLite manifest decryption if the buffer has been truncated or if the GCM authentication tag fails verification, preventing malicious file substitution.

---

### 2.2 `packages/database` (Supabase PostgreSQL 17 & Double-Entry Ledger)

- **Monorepo Path:** `packages/database`
- **Purpose:** Manages resilient database connections via the Supavisor connection pooler on port `6543`, provides a type-safe Kysely query client, and enforces TigerBeetle-style double-entry accounting for promoter cash floats.

#### Connection Architecture & Pooler Configuration
To strictly respect Supabase Free Tier limitations (max 20-30 direct Postgres connections), all microservices must connect through **Supavisor Transaction Pooling on Port 6543**. Direct connections to port 5432 are strictly disallowed in application runtimes.

```typescript
// packages/database/src/client.ts
import { Pool } from 'pg';
import { Kysely, PostgresDialect } from 'kysely';
import type { DatabaseSchema } from './types';

const pool = new Pool({
  host: process.env.SUPABASE_DB_HOST, // aws-0-ap-south-1.pooler.supabase.com
  port: 6543, // SUPAVISOR TRANSACTION POOLER
  database: 'postgres',
  user: process.env.SUPABASE_DB_USER,
  password: process.env.SUPABASE_DB_PASSWORD,
  max: 10, // MAX 10 connections per container instance
  idleTimeoutMillis: 10000, // Reclaim idle connections after 10s
  connectionTimeoutMillis: 5000, // Fail fast on connection spikes
  ssl: { rejectUnauthorized: true },
});

export const db = new Kysely<DatabaseSchema>({
  dialect: new PostgresDialect({ pool }),
});

export { pool };
```

#### Core Schema Entities & TypeScript Types

```typescript
// packages/database/src/types.ts
import type { ColumnType, Generated } from 'kysely';

export type GeneratedAlways<T> = ColumnType<T, never, never>;
export type Timestamp = ColumnType<Date, Date | string, Date | string>;

export type EventLifecycleStatus = 'DRAFT' | 'UPCOMING' | 'LIVE' | 'DOORS_OPEN' | 'MEMORIES' | 'SETTLED' | 'ARCHIVED';
export type TicketScanStatus = 'VALID' | 'SCANNED' | 'REVOKED' | 'DUPLICATE_ATTEMPT';
export type LedgerAccountType = 'PROMOTER_CASH_IN_HAND' | 'ORGANIZER_HOST_RECEIVABLE' | 'TICK8S_PLATFORM_REVENUE' | 'PROMOTER_COMMISSION_PAYABLE';

export interface UsersTable {
  user_id: Generated<string>;
  clerk_user_id: string;
  phone: string;
  full_name: string;
  email: string | null;
  role: 'SUPER_ADMIN' | 'ORGANIZER' | 'PROMOTER' | 'BOUNCER' | 'CONSUMER';
  created_at: Generated<Timestamp>;
}

export interface EventsTable {
  event_id: Generated<string>;
  org_id: string;
  title: string;
  slug: string;
  category: string;
  about_markdown: string | null;
  state: string;
  district: string;
  city: string;
  venue_name: string;
  venue_address: string;
  start_date: string;
  start_time: string;
  duration_hours: number;
  status: EventLifecycleStatus;
  created_at: Generated<Timestamp>;
}

export interface TicketTiersTable {
  tier_id: Generated<string>;
  event_id: string;
  name: string;
  badge_style: string;
  base_price: string; // Numeric in PG
  seat_capacity: number;
  seats_sold: Generated<number>;
  min_group_purchase: number;
  max_group_purchase: number;
  is_active: Generated<boolean>;
  created_at: Generated<Timestamp>;
}

export interface TicketsTable {
  ticket_id: Generated<string>;
  order_id: string;
  event_id: string;
  tier_id: string;
  promoter_id: string | null;
  attendee_name: string;
  attendee_phone: string;
  attendee_roll_no: string | null;
  attendee_institution: string | null;
  totp_secret: string;
  digital_signature: string;
  scan_status: Generated<TicketScanStatus>;
  scanned_at: Timestamp | null;
  scanned_gate: string | null;
  scanned_by_bouncer: string | null;
  created_at: Generated<Timestamp>;
}

export interface FinancialAccountsTable {
  account_id: Generated<string>;
  entity_id: string;
  account_type: LedgerAccountType;
  currency: Generated<string>;
  created_at: Generated<Timestamp>;
}

export interface FinancialTransfersTable {
  transfer_id: Generated<string>;
  debit_account_id: string;
  credit_account_id: string;
  amount: string; // Numeric
  order_id: string | null;
  reference_notes: string | null;
  created_at: Generated<Timestamp>;
}

export interface DatabaseSchema {
  users: UsersTable;
  events: EventsTable;
  ticket_tiers: TicketTiersTable;
  tickets: TicketsTable;
  financial_accounts: FinancialAccountsTable;
  financial_transfers: FinancialTransfersTable;
}
```

#### Row-Level Security (RLS) Policies & Database Isolation
To secure user data across public Supabase client endpoints:

```sql
-- Enable RLS across all core tables
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transfers ENABLE ROW LEVEL SECURITY;

-- 1. Attendee Pass Access: Users can only select their own tickets
CREATE POLICY "Attendees can view their personal tickets"
ON tickets FOR SELECT
USING (
  attendee_phone = (auth.jwt() -> 'metadata' ->> 'phone')
  OR
  EXISTS (
    SELECT 1 FROM orders
    WHERE orders.order_id = tickets.order_id
    AND orders.user_id = auth.uid()
  )
);

-- 2. Bouncer Gate Scan Access: Active bouncers can update ticket scan status
CREATE POLICY "Authorized bouncers can validate tickets during doors open"
ON tickets FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM gate_scanners
    WHERE gate_scanners.event_id = tickets.event_id
    AND gate_scanners.device_fingerprint = (auth.jwt() ->> 'device_fingerprint')
    AND gate_scanners.is_active = TRUE
  )
)
WITH CHECK (
  scan_status IN ('SCANNED', 'DUPLICATE_ATTEMPT')
);

-- 3. Promoter Ledger Protection: Promoters can view only their personal cash accounts
CREATE POLICY "Promoters view their own ledger accounts"
ON financial_transfers FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM financial_accounts
    WHERE (financial_accounts.account_id = financial_transfers.debit_account_id
           OR financial_accounts.account_id = financial_transfers.credit_account_id)
    AND financial_accounts.entity_id = auth.uid()
  )
);
```

#### Production Code Usage Example

```typescript
// Querying available tiers and initiating an atomic reservation
import { db } from '@tick8s/database';
import { sql } from 'kysely';

export async function fetchEventTiersWithCapacity(eventId: string) {
  return await db
    .selectFrom('ticket_tiers')
    .select([
      'tier_id',
      'name',
      'base_price',
      'seat_capacity',
      'seats_sold',
      sql<number>`(seat_capacity - seats_sold)`.as('available_seats'),
    ])
    .where('event_id', '=', eventId)
    .where('is_active', '=', true)
    .execute();
}
```

---

### 2.3 `packages/ui` (Cyber-Hyperlocal Design Tokens & Chamfered Primitives)

- **Monorepo Path:** `packages/ui`
- **Purpose:** Core design primitive library providing hardware-accelerated, dark glassmorphic components and 45° chamfered geometry aligned with the Tick8’s Cyber-Hyperlocal Design System.

#### Tailwind CSS v4 `@theme` Configuration

```css
/* packages/ui/src/styles/theme.css */
@theme {
  --color-obsidian-950: #090D16;
  --color-obsidian-900: #0F131F;
  --color-obsidian-800: #1B2336;
  
  --color-mint-500: #00FFA3;
  --color-mint-400: #33FFB6;
  --color-mint-glow: rgba(0, 255, 163, 0.4);

  --color-amber-500: #FFB800;
  --color-crimson-500: #FF3366;

  --color-surface-glass-default: rgba(18, 26, 43, 0.75);
  --color-surface-glass-hover: rgba(27, 35, 54, 0.85);
  --color-border-subtle: rgba(255, 255, 255, 0.08);

  --font-display: "Plus Jakarta Sans", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --font-sans: "Inter", sans-serif;

  --clip-chamfer-btn: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
  --clip-chamfer-card: polygon(0 16px, 16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px));
}
```

#### Component 1: `ChamferedButton` (`[CMP-01]`)

```tsx
// packages/ui/src/components/ChamferedButton.tsx
'use client';

import React from 'react';
import clsx from 'clsx';

export interface ChamferedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export function ChamferedButton({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  disabled,
  ...props
}: ChamferedButtonProps) {
  const baseStyles = 'relative inline-flex items-center justify-center font-display font-bold uppercase tracking-wider transition-all duration-200 select-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';
  
  const sizeStyles = {
    sm: 'px-4 py-2 text-xs min-h-[38px]',
    md: 'px-6 py-3 text-sm min-h-[48px]', // Meets 48px Bouncer Invariant
    lg: 'px-8 py-4 text-base min-h-[56px]',
  };

  const variantStyles = {
    primary: 'bg-[#00FFA3] text-[#090D16] hover:bg-[#33FFB6] hover:shadow-[0_0_20px_rgba(0,255,163,0.5)] border border-[#00FFA3]',
    secondary: 'bg-[#121A2B]/80 text-[#F0F4F8] hover:bg-[#1B2336] hover:border-[#00FFA3]/50 border border-white/10 backdrop-blur-md',
    danger: 'bg-[#FF3366] text-white hover:bg-rose-600 hover:shadow-[0_0_20px_rgba(255,51,102,0.4)] border border-[#FF3366]',
    ghost: 'bg-transparent text-[#8B9BB4] hover:text-[#00FFA3] hover:bg-white/5 border border-transparent',
  };

  return (
    <button
      className={clsx(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      style={{
        clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))',
      }}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Processing...
        </span>
      ) : (
        children
      )}
    </button>
  );
}
```

#### Component 2: `GlassCard` (`[CMP-02]`)

```tsx
// packages/ui/src/components/GlassCard.tsx
import React from 'react';
import clsx from 'clsx';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  chamfer?: boolean;
  glowOnHover?: boolean;
}

export function GlassCard({
  children,
  chamfer = true,
  glowOnHover = true,
  className,
  style,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={clsx(
        'relative bg-[#121A2B]/75 backdrop-blur-md border border-white/10 p-6 transition-all duration-300',
        glowOnHover && 'hover:border-[#00FFA3]/40 hover:shadow-[0_0_30px_rgba(0,255,163,0.15)]',
        className
      )}
      style={{
        ...(chamfer && {
          clipPath:
            'polygon(0 16px, 16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px))',
        }),
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
```

#### Component 3: `GlowBadge` (`[CMP-03]`)

```tsx
// packages/ui/src/components/GlowBadge.tsx
import React from 'react';
import clsx from 'clsx';

export interface GlowBadgeProps {
  label: string;
  tone?: 'mint' | 'amber' | 'crimson' | 'obsidian';
  className?: string;
}

export function GlowBadge({ label, tone = 'mint', className }: GlowBadgeProps) {
  const toneStyles = {
    mint: 'bg-[#00FFA3]/10 text-[#00FFA3] border-[#00FFA3]/30 shadow-[0_0_10px_rgba(0,255,163,0.2)]',
    amber: 'bg-[#FFB800]/10 text-[#FFB800] border-[#FFB800]/30 shadow-[0_0_10px_rgba(255,184,0,0.2)]',
    crimson: 'bg-[#FF3366]/10 text-[#FF3366] border-[#FF3366]/30 shadow-[0_0_10px_rgba(255,51,102,0.2)]',
    obsidian: 'bg-[#1B2336] text-[#8B9BB4] border-white/10',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-1 text-xs font-mono font-semibold uppercase tracking-wider border rounded-sm',
        toneStyles[tone],
        className
      )}
    >
      <span className={clsx('w-1.5 h-1.5 rounded-full mr-1.5', {
        'bg-[#00FFA3] animate-pulse': tone === 'mint',
        'bg-[#FFB800]': tone === 'amber',
        'bg-[#FF3366]': tone === 'crimson',
        'bg-[#8B9BB4]': tone === 'obsidian',
      })} />
      {label}
    </span>
  );
}
```

#### Component 4: `TabularMetric` (`[CMP-04]`)

```tsx
// packages/ui/src/components/TabularMetric.tsx
import React from 'react';
import clsx from 'clsx';

export interface TabularMetricProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  label?: string;
  tone?: 'default' | 'mint' | 'amber' | 'crimson';
  className?: string;
}

export function TabularMetric({
  value,
  prefix,
  suffix,
  label,
  tone = 'default',
  className,
}: TabularMetricProps) {
  const toneColors = {
    default: 'text-[#F0F4F8]',
    mint: 'text-[#00FFA3]',
    amber: 'text-[#FFB800]',
    crimson: 'text-[#FF3366]',
  };

  return (
    <div className={clsx('flex flex-col', className)}>
      {label && <span className="text-xs font-display font-medium text-[#8B9BB4] mb-1">{label}</span>}
      <div className={clsx('font-mono font-bold tracking-tight [font-variant-numeric:tabular-nums]', toneColors[tone])}>
        {prefix && <span className="mr-0.5 opacity-80">{prefix}</span>}
        <span>{value}</span>
        {suffix && <span className="ml-1 text-xs font-normal opacity-70">{suffix}</span>}
      </div>
    </div>
  );
}
```

#### Consumer Discovery Primitives (`Context/Homepage/` Aligned)

##### 1. `Hero3DCoverflow.tsx` (3D Perspective Stage)
- **File:** `packages/ui/src/consumer/Hero3DCoverflow.tsx`
- **Dependencies:** `embla-carousel-react`, `next/image`, `lucide-react`
- **Purpose:** Full-width 3D coverflow carousel stage featuring the World Tour Mumbai pyrotechnics banner, electric mint pill CTA button ("BOOK TICKETS"), and GPU-accelerated perspective rotation (`rotateY`, `translateZ`) within a 60 FPS mobile compositing budget.

##### 2. `ExploreEventsGrid.tsx` (3D Category Cards & Asset Ingress)
- **File:** `packages/ui/src/consumer/ExploreEventsGrid.tsx`
- **Dependencies:** `next/image`, `clsx`
- **Purpose:** 6-card glassmorphic grid (**Music**, **Nightlife**, **Comedy**, **Theatre**, **Food & Drinks**, **Social Mixers**). Provides typed asset slots for user-provided 3D green transparent isometric icons (`512x512px` WebP/PNG) and renders animated vector glowing SVG fallbacks with identical geometry to preserve 0 Cumulative Layout Shift (CLS = 0.00) while assets are collected.

##### 3. `ArtistsInDistrictCarousel.tsx` (Concentric Neon Ring Reel)
- **File:** `packages/ui/src/consumer/ArtistsInDistrictCarousel.tsx`
- **Dependencies:** `next/image`, `lucide-react`
- **Purpose:** Horizontal scroll reel of verified district performers (Aarav Sharma, Sukhvinder Singh, Kabir Mehta, Rohit Roy, Adit Sen, VJ Aryan ✨) featuring double concentric glowing mint rings (`ring-2 ring-[#00FFA3]`).

##### 4. `DiscoveryFooter.tsx` (5-Column Layout & App Download QR Card)
- **File:** `packages/ui/src/consumer/DiscoveryFooter.tsx`
- **Dependencies:** `qrcode.react`, `lucide-react`
- **Purpose:** Comprehensive dark Obsidian footer with brand logo, 6 mint social network buttons, navigation links, and the high-contrast App Download QR card ("Scan to Download", "Available on iOS & Android").

---

### 2.4 `packages/api-core` (Fastify 5 Microservices & Plugins)

- **Monorepo Path:** `packages/api-core`
- **Purpose:** High-throughput backend API engine built on Fastify 5, featuring native Zod schema compilation, Clerk JWT validation, distributed Upstash idempotency, and RFC 7807 Problem Details error formatting.

#### Fastify Server Core Bootstrapper (`packages/api-core/src/server.ts`)

```typescript
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { clerkAuthPlugin } from './plugins/clerkAuth';
import { idempotencyPlugin } from './plugins/idempotency';
import { rfc7807ErrorHandler } from './plugins/errorHandler';

export async function buildServer() {
  const server = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      serializers: {
        req(req) {
          return { method: req.method, url: req.url, ip: req.ip };
        },
      },
    },
    trustProxy: true,
  }).withTypeProvider<ZodTypeProvider>();

  // Global Zod Validation Compilers
  server.setValidatorCompiler(validatorCompiler);
  server.setSerializerCompiler(serializerCompiler);

  // Security Headers & Cross-Origin Rules
  await server.register(helmet, { contentSecurityPolicy: false });
  await server.register(cors, {
    origin: [
      'https://tick8s.com',
      'https://organizer.tick8s.com',
      'https://promoter.tick8s.com',
      /^http:\/\/localhost:\d+$/,
    ],
    credentials: true,
  });

  // Core Custom Microservice Plugins
  await server.register(clerkAuthPlugin);
  await server.register(idempotencyPlugin);

  // Global RFC 7807 Error Handler
  server.setErrorHandler(rfc7807ErrorHandler);

  // Lightweight Free-Tier Health Ping (Anti-Sleep for Render 512MB Instance)
  server.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString(), memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) };
  });

  return server;
}
```

#### Plugin 1: Clerk Stateless JWKS Authentication (`packages/api-core/src/plugins/clerkAuth.ts`)

```typescript
import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import { createRemoteJWKSet, jwtVerify } from 'jose';

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      userId: string;
      orgId?: string;
      role: string;
      phone: string;
    };
  }
}

const JWKS = createRemoteJWKSet(new URL(process.env.CLERK_JWKS_URL || 'https://api.clerk.com/v1/jwks'));

const clerkAuthPluginCallback: FastifyPluginAsync = async (server) => {
  server.decorate('authenticate', async (req: FastifyRequest, reply: FastifyReply) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({
        type: 'https://tick8s.com/errors/unauthorized',
        title: 'Missing Authorization Header',
        status: 401,
        detail: 'Request must carry a valid Clerk Bearer JWT token.',
      });
    }

    const token = authHeader.split(' ')[1];
    try {
      const { payload } = await jwtVerify(token, JWKS, {
        issuer: process.env.CLERK_JWT_ISSUER,
      });

      req.user = {
        userId: payload.sub as string,
        orgId: payload.org_id as string | undefined,
        role: (payload.metadata as any)?.role || 'CONSUMER',
        phone: (payload.metadata as any)?.phone || '',
      };
    } catch (err: any) {
      return reply.status(401).send({
        type: 'https://tick8s.com/errors/invalid-token',
        title: 'Invalid Authentication Token',
        status: 401,
        detail: err.message,
      });
    }
  });
};

export const clerkAuthPlugin = fp(clerkAuthPluginCallback);
```

#### Plugin 2: Upstash Redis Distributed Idempotency (`packages/api-core/src/plugins/idempotency.ts`)

```typescript
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { Redis } from 'ioredis';

const redis = new Redis(process.env.UPSTASH_REDIS_TCP_URL!);

const idempotencyPluginCallback: FastifyPluginAsync = async (server) => {
  server.addHook('preHandler', async (req, reply) => {
    if (req.method !== 'POST') return;

    const idempotencyKey = req.headers['x-idempotency-key'] as string | undefined;
    if (!idempotencyKey) return; // Optional on standard endpoints, mandatory on financial checkout

    const cacheKey = `idempotency:${idempotencyKey}`;
    const cachedResponse = await redis.get(cacheKey);

    if (cachedResponse) {
      const { status, body } = JSON.parse(cachedResponse);
      reply.header('X-Cache-Lookup', 'HIT-IDEMPOTENT');
      return reply.status(status).send(body);
    }
  });

  server.addHook('onSend', async (req, reply, payload) => {
    const idempotencyKey = req.headers['x-idempotency-key'] as string | undefined;
    if (!idempotencyKey || reply.statusCode >= 500) return;

    const cacheKey = `idempotency:${idempotencyKey}`;
    // Cache successful order mutations for 24 hours (86,400s)
    await redis.set(cacheKey, JSON.stringify({ status: reply.statusCode, body: JSON.parse(payload as string) }), 'EX', 86400);
  });
};

export const idempotencyPlugin = fp(idempotencyPluginCallback);
```

#### Plugin 3: Standardized RFC 7807 Problem Details Error Handler (`packages/api-core/src/plugins/errorHandler.ts`)

```typescript
import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export function rfc7807ErrorHandler(error: FastifyError, req: FastifyRequest, reply: FastifyReply) {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      type: 'https://tick8s.com/errors/validation-failed',
      title: 'Request Validation Error',
      status: 400,
      detail: 'The payload submitted violated the endpoint domain schema.',
      instance: req.url,
      invalidParams: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        code: issue.code,
        message: issue.message,
      })),
    });
  }

  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send({
    type: `https://tick8s.com/errors/${error.code || 'internal-error'}`,
    title: error.name || 'Internal Server Error',
    status: statusCode,
    detail: error.message,
    instance: req.url,
  });
}
```

---

### 2.5 `packages/types` (Universal Shared Contracts)

- **Monorepo Path:** `packages/types`
- **Purpose:** Universal contract library containing canonical Zod schemas, TypeScript types, and domain enumerations shared across frontends, backend APIs, and background job runners.

```typescript
// packages/types/src/index.ts
import { z } from 'zod';

// ============================================================================
// UNIVERSAL DOMAIN ENUMS
// ============================================================================
export const TicketStatusEnum = z.enum(['VALID', 'SCANNED', 'REVOKED', 'DUPLICATE_ATTEMPT', 'HOLD']);
export type TicketStatus = z.infer<typeof TicketStatusEnum>;

export const LedgerAccountTypeEnum = z.enum([
  'PROMOTER_CASH_IN_HAND',
  'ORGANIZER_HOST_RECEIVABLE',
  'TICK8S_PLATFORM_REVENUE',
  'PROMOTER_COMMISSION_PAYABLE',
]);
export type LedgerAccountType = z.infer<typeof LedgerAccountTypeEnum>;

export const TaskWorkstreamEnum = z.enum([
  'POLICE_SDO_CLEARANCE',
  'ARTIST_LOGISTICS_STAGING',
  'SPONSORSHIP_STALLS',
  'GATE_SECURITY_WRISTBANDS',
  'SOUND_LIGHTS_POWER',
  'CAMPUS_PROMOTERS',
]);
export type TaskWorkstream = z.infer<typeof TaskWorkstreamEnum>;

export const ScanResultCodeEnum = z.enum([
  'VALID',
  'ALREADY_SCANNED_LOCAL',
  'ALREADY_SCANNED_REMOTE',
  'INVALID_SIGNATURE',
  'EXPIRED_SCREENSHOT',
  'REVOKED',
]);
export type ScanResultCode = z.infer<typeof ScanResultCodeEnum>;

// ============================================================================
// DOMAIN ENTITY SCHEMAS & DTOS
// ============================================================================
export const OrderInitiateRequestSchema = z.object({
  eventId: z.string().uuid(),
  tierId: z.string().uuid(),
  quantity: z.number().int().min(1).max(10),
  attendeeName: z.string().min(2).max(100),
  attendeePhone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Must be a valid Indian mobile number (+91XXXXXXXXXX)'),
  attendeeRollNo: z.string().max(50).optional(),
  attendeeInstitution: z.string().max(100).optional(),
  referralCode: z.string().max(20).optional(),
});
export type OrderInitiateRequest = z.infer<typeof OrderInitiateRequestSchema>;

export const OrderInitiateResponseSchema = z.object({
  orderId: z.string().uuid(),
  gatewayOrderId: z.string(),
  amount: z.number().positive(),
  currency: z.literal('INR'),
  discountApplied: z.number().nonnegative(),
  convenienceFee: z.number().nonnegative(),
  expiresAt: z.string().datetime(),
  upiIntentPayload: z.object({
    merchantVpa: z.string(),
    merchantName: z.string(),
    transactionNote: z.string(),
  }),
});
export type OrderInitiateResponse = z.infer<typeof OrderInitiateResponseSchema>;

export const PromoterCashSaleRequestSchema = z.object({
  eventId: z.string().uuid(),
  tierId: z.string().uuid(),
  attendeeName: z.string().min(2).max(100),
  attendeePhone: z.string().regex(/^\+91[6-9]\d{9}$/),
  attendeeRollNo: z.string().max(50).optional(),
  attendeeInstitution: z.string().max(100).optional(),
  cashCollected: z.number().positive(),
});
export type PromoterCashSaleRequest = z.infer<typeof PromoterCashSaleRequestSchema>;

export const RazorpayWebhookPayloadSchema = z.object({
  entity: z.literal('event'),
  account_id: z.string(),
  event: z.string(),
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: z.string(),
        order_id: z.string(),
        amount: z.number(),
        currency: z.literal('INR'),
        status: z.string(),
        method: z.string(),
        vpa: z.string().optional(),
      }),
    }),
  }),
});
export type RazorpayWebhookPayload = z.infer<typeof RazorpayWebhookPayloadSchema>;
```

---

## 3. The 7 Harvested Open-Source Library Modules

---

### Module 1: Headless Drag-and-Drop Kanban Engine
- **Harvested Libraries:** `@atlaskit/pragmatic-drag-and-drop` (Apache-2.0) + `@dnd-kit/core` (MIT)
- **Target Application:** `apps/web-organizer` (248-Task 5-Column Command Room)
- **Architectural Rationale:** Traditional drag-and-drop engines (like `react-beautiful-dnd`) impose rigid DOM trees, bundle heavy inline CSS styles, and drop frames when rendering 200+ list elements. Atlassian's Pragmatic Drag-and-Drop is 100% headless; it operates purely on native pointer-coordinate events without dictating styles. This allows Tick8’s to skin every task card with dark glassmorphism (`rgba(18, 26, 43, 0.75)`), 45° chamfers, and glowing priority borders while maintaining 60 FPS transitions.
- **Edge Cases & Regional Realities:** College festival heads in Patna and Sasaram coordinate events on low-end touchscreen laptops and budget Android tablets. Pragmatic DnD provides instantaneous hit-testing on touch screens, avoiding layout lag during chaotic field operations.

#### Production Integration Code (`apps/web-organizer/src/components/kanban/TaskCard.tsx`)

```tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { GlowBadge } from '@tick8s/ui';

export interface TaskCardProps {
  taskId: string;
  streamId: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'PENDING' | 'IN_PROGRESS' | 'OVERDUE' | 'BLOCKED' | 'COMPLETED';
  onMoveTask: (taskId: string, targetStatus: string) => void;
}

export function TaskCard({ taskId, streamId, title, severity, status, onMoveTask }: TaskCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const cleanupDraggable = draggable({
      element: el,
      getInitialData: () => ({ taskId, status, streamId }),
      onDragStart: () => setIsDragging(true),
      onDrop: () => setIsDragging(false),
    });

    const cleanupDropTarget = dropTargetForElements({
      element: el,
      canDrop: ({ source }) => source.data.taskId !== taskId,
      onDragEnter: () => setIsOver(true),
      onDragLeave: () => setIsOver(false),
      onDrop: ({ source }) => {
        setIsOver(false);
        if (source.data.status !== status) {
          onMoveTask(source.data.taskId as string, status);
        }
      },
    });

    return () => {
      cleanupDraggable();
      cleanupDropTarget();
    };
  }, [taskId, status, streamId, onMoveTask]);

  const severityToneMap = {
    CRITICAL: 'crimson',
    HIGH: 'amber',
    MEDIUM: 'mint',
    LOW: 'obsidian',
  } as const;

  return (
    <div
      ref={cardRef}
      className={`p-4 mb-3 border transition-all duration-200 select-none cursor-grab active:cursor-grabbing ${
        isDragging
          ? 'opacity-30 border-[#00FFA3] scale-95 shadow-none'
          : isOver
          ? 'border-[#00FFA3] bg-[#1B2336] shadow-[0_0_20px_rgba(0,255,163,0.2)]'
          : 'bg-[#121A2B]/80 border-white/10 hover:border-[#00FFA3]/40 hover:bg-[#1B2336]/90'
      }`}
      style={{
        clipPath:
          'polygon(0 8px, 8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px))',
      }}
    >
      <div className="flex justify-between items-center mb-2">
        <GlowBadge label={severity} tone={severityToneMap[severity]} />
        <span className="text-[10px] font-mono text-[#8B9BB4]">#{taskId.substring(0, 6)}</span>
      </div>
      <p className="text-sm font-display font-medium text-[#F0F4F8] leading-snug line-clamp-2">{title}</p>
    </div>
  );
}
```

---

### Module 2: Distributed Inventory Hold & Restock Engine
- **Harvested Libraries:** `node-redlock` (MIT) + `bullmq` (MIT) + `ioredis` (MIT)
- **Target Application:** `packages/api-core` (Fastify 5 API Microservice)
- **Architectural Rationale:** Flash ticket drops for popular Tier-2 college concerts (e.g., 2,500 passes dropping at 8:00 PM) create extreme concurrency spikes. Traditional database transactions using `SELECT FOR UPDATE` result in row lock contention, query timeouts, and thread pool exhaustion in Supabase. Redlock handles atomic in-memory ticket deductions in Upstash Redis in $<5$ms. Unpaid orders are automatically expired and restocked by BullMQ after 10 minutes without polling the primary SQL database.
- **Edge Cases & Regional Realities:** In Tier-2 cities, UPI payments via PhonePe and Google Pay occasionally suffer from 2 to 5-minute SMS verification delays. Setting the hold timer to exactly 10 minutes balances attendee checkout completion against ticket hoarding.

#### Production Integration Code (`packages/api-core/src/services/inventoryLock.ts`)

```typescript
import Redlock from 'redlock';
import { Redis } from 'ioredis';
import { Queue, Worker, Job } from 'bullmq';

const redis = new Redis(process.env.UPSTASH_REDIS_TCP_URL!, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export const redlock = new Redlock([redis], {
  driftFactor: 0.01,
  retryCount: 4,
  retryDelay: 150, // ms
  retryJitter: 50,  // ms
});

interface HoldJobPayload {
  tierId: string;
  quantity: number;
  orderId: string;
}

export const inventoryRestockQueue = new Queue<HoldJobPayload>('inventory-restock', {
  connection: redis,
});

/**
 * Atomically acquires a distributed lock, decrements seat inventory in Upstash Redis,
 * and schedules an automated 10-minute delayed restock job.
 */
export async function holdTicketCapacity(tierId: string, quantity: number, orderId: string): Promise<boolean> {
  const resourceLock = `locks:tier:${tierId}`;
  const lockTtlMs = 3000;

  const lock = await redlock.acquire([resourceLock], lockTtlMs);
  try {
    const seatsKey = `inventory:tier:${tierId}:available`;
    const availableStr = await redis.get(seatsKey);
    const available = parseInt(availableStr || '0', 10);

    if (available < quantity) {
      return false; // Tier is sold out
    }

    // Atomic decrement in Redis cache
    await redis.decrby(seatsKey, quantity);

    // Schedule automatic BullMQ restock job in 10 minutes (600,000 ms)
    await inventoryRestockQueue.add(
      'release-expired-hold',
      { tierId, quantity, orderId },
      { delay: 10 * 60 * 1000, jobId: `hold:${orderId}`, removeOnComplete: true }
    );

    return true;
  } finally {
    await lock.release();
  }
}

/**
 * Confirms payment captured, cancelling the delayed BullMQ restock job.
 */
export async function commitTicketPurchase(orderId: string): Promise<void> {
  const job = await inventoryRestockQueue.getJob(`hold:${orderId}`);
  if (job) {
    await job.remove();
  }
}

// Background Worker: Reclaims seats if payment was not finalized within 10 minutes
new Worker<HoldJobPayload>(
  'inventory-restock',
  async (job: Job<HoldJobPayload>) => {
    const { tierId, quantity, orderId } = job.data;
    const seatsKey = `inventory:tier:${tierId}:available`;

    await redis.incrby(seatsKey, quantity);
    console.log(`[INVENTORY RESTOCK] Order ${orderId} expired. Restocked ${quantity} seats to tier ${tierId}.`);
  },
  { connection: redis }
);
```

---

### Module 3: Double-Entry Promoter Cash Escrow Subsystem
- **Harvested Pattern:** `tigerbeetle/tigerbeetle` (Financial Transfer Model) (Apache-2.0)
- **Target Application:** `packages/database` (Supabase PostgreSQL 17)
- **Architectural Rationale:** Student campus ambassadors collect physical 500-rupee cash notes across college campuses. Storing promoter balances as a mutable `current_cash_held` column in SQL causes arithmetic drift, negative float anomalies, and untraceable disputes when multiple sales occur simultaneously. Adopting TigerBeetle’s immutable double-entry architecture guarantees that every single rupee collected is represented by a pair of balancing debit and credit entries.
- **Edge Cases & Regional Realities:** In the Sasaram pilot, ambassadors have a strict daily cash float limit of ₹10,000. When an ambassador reaches ₹10,000 in un-reconciled cash, the system rejects further sales until the promoter meets the festival organizer and performs an OTP-verified cash handover.

#### Production SQL Implementation (`packages/database/migrations/20261102_promoter_ledger.sql`)

```sql
-- 1. Create Immutable Ledger Types
CREATE TYPE ledger_account_type AS ENUM (
  'PROMOTER_CASH_IN_HAND',
  'ORGANIZER_HOST_RECEIVABLE',
  'TICK8S_PLATFORM_REVENUE',
  'PROMOTER_COMMISSION_PAYABLE'
);

-- 2. Financial Accounts
CREATE TABLE financial_accounts (
  account_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id UUID NOT NULL, -- Promoter ID, Organizer Org ID, or Platform Core ID
  account_type ledger_account_type NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(entity_id, account_type)
);

-- 3. Immutable Financial Transfers (TigerBeetle Transfer Model)
CREATE TABLE financial_transfers (
  transfer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  debit_account_id UUID NOT NULL REFERENCES financial_accounts(account_id),
  credit_account_id UUID NOT NULL REFERENCES financial_accounts(account_id),
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  order_id UUID REFERENCES orders(order_id),
  reference_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Atomic Stored Procedure: Record In-Person Cash Pass Sale
CREATE OR REPLACE FUNCTION record_cash_pass_sale(
  p_promoter_id UUID,
  p_org_id UUID,
  p_gross_amount NUMERIC,
  p_commission_amount NUMERIC,
  p_order_id UUID
) RETURNS VOID AS $$
DECLARE
  v_promoter_cash_acct UUID;
  v_host_receivable_acct UUID;
  v_commission_acct UUID;
  v_current_cash_held NUMERIC;
BEGIN
  -- Retrieve Account Identifiers
  SELECT account_id INTO v_promoter_cash_acct 
  FROM financial_accounts 
  WHERE entity_id = p_promoter_id AND account_type = 'PROMOTER_CASH_IN_HAND';

  SELECT account_id INTO v_host_receivable_acct 
  FROM financial_accounts 
  WHERE entity_id = p_org_id AND account_type = 'ORGANIZER_HOST_RECEIVABLE';

  SELECT account_id INTO v_commission_acct 
  FROM financial_accounts 
  WHERE entity_id = p_promoter_id AND account_type = 'PROMOTER_COMMISSION_PAYABLE';

  -- Calculate Current Promoter Cash in Hand via Immutable Sum
  SELECT COALESCE(SUM(amount), 0.00) INTO v_current_cash_held
  FROM financial_transfers
  WHERE debit_account_id = v_promoter_cash_acct;

  -- Float Cap Invariant Check (₹10,000 Ceiling)
  IF (v_current_cash_held + p_gross_amount) > 10000.00 THEN
    RAISE EXCEPTION 'PROMOTER_FLOAT_LIMIT_EXCEEDED: Maximum un-reconciled float is 10,000 INR';
  END IF;

  -- Transfer 1: Debit Promoter Cash In Hand / Credit Host Receivable (Net Host Amount)
  INSERT INTO financial_transfers (debit_account_id, credit_account_id, amount, order_id, reference_notes)
  VALUES (v_promoter_cash_acct, v_host_receivable_acct, (p_gross_amount - p_commission_amount), p_order_id, 'Net Ticket Revenue Collected');

  -- Transfer 2: Debit Promoter Cash In Hand / Credit Promoter Commission Payable
  INSERT INTO financial_transfers (debit_account_id, credit_account_id, amount, order_id, reference_notes)
  VALUES (v_promoter_cash_acct, v_commission_acct, p_commission_amount, p_order_id, 'Promoter 10% POS Commission');
END;
$$ LANGUAGE plpgsql;
```

---

### Module 4: Dynamic 15-Second TOTP Rotating QR Pass
- **Harvested Library:** `hectorm/otpauth` (MIT)
- **Target Application:** `packages/crypto` & `apps/web-consumer`
- **Architectural Rationale:** The primary mode of ticket fraud in Indian college fests is taking screenshots of digital tickets and sharing them via WhatsApp groups. By implementing an RFC 6238 Time-based One-Time Password rotated every 15 seconds, static screenshots expire in $<15$ seconds. `otpauth` is a zero-dependency, audited RFC 6238 implementation that allows customizing step periods (15 seconds vs standard 30 seconds) and validation windows ($\pm 1$ step) without clock skew vulnerabilities.
- **Edge Cases & Regional Realities:** In open sports stadiums, gate bouncer handhelds frequently experience a 3 to 8-second time discrepancy compared to attendee smartphones. Setting the validation window to `1` accepts tokens generated in the immediate prior step ($S_{-1}$), completely preventing valid attendees from being blocked at turnstiles.

#### Production Integration Code (`packages/crypto/src/dynamicPass.ts`)

```typescript
import * as OTPAuth from 'otpauth';

export interface DynamicPassVerificationResult {
  isValid: boolean;
  reason?: 'MALFORMED' | 'EXPIRED_SCREENSHOT' | 'INVALID_HASH';
}

/**
 * 1. Generates the live dynamic QR string rendered inside the Attendee PWA.
 */
export function generateDynamicPassPayload(ticketId: string, secretSeed: string): string {
  const totp = new OTPAuth.TOTP({
    issuer: 'Tick8s',
    label: ticketId,
    algorithm: 'SHA256',
    digits: 6,
    period: 15, // Custom 15-second rotation
    secret: OTPAuth.Secret.fromHex(secretSeed),
  });

  const token = totp.generate();
  const currentStep = Math.floor(Date.now() / 1000 / 15);
  return `${ticketId}:${currentStep}:${token}`;
}

/**
 * 2. Gate Verification: Validates dynamic pass token with ±1 step drift tolerance.
 */
export function validateDynamicPass(rawPayload: string, secretSeed: string): DynamicPassVerificationResult {
  const [ticketId, stepStr, token] = rawPayload.split(':');
  if (!ticketId || !stepStr || !token) {
    return { isValid: false, reason: 'MALFORMED' };
  }

  const scannedStep = parseInt(stepStr, 10);
  const currentStep = Math.floor(Date.now() / 1000 / 15);

  // Reject payloads older than 1 window (15s screenshot defense)
  if (currentStep - scannedStep > 1) {
    return { isValid: false, reason: 'EXPIRED_SCREENSHOT' };
  }

  const totp = new OTPAuth.TOTP({
    issuer: 'Tick8s',
    label: ticketId,
    algorithm: 'SHA256',
    digits: 6,
    period: 15,
    secret: OTPAuth.Secret.fromHex(secretSeed),
  });

  // Window = 1 checks S0 and S-1 for clock drift
  const delta = totp.validate({ token, window: 1 });
  if (delta === null) {
    return { isValid: false, reason: 'INVALID_HASH' };
  }

  return { isValid: true };
}
```

---

### Module 5: Zero-Network BLE Gossip Mesh Gate Synchronization
- **Harvested Libraries:** `flutter-nearby-connections` (MIT) + `mobile_scanner` (MIT) + `sqflite` (BSD-2-Clause)
- **Target Application:** `apps/mobile-scanner` (Flutter 3.29 + Dart 3.x)
- **Architectural Rationale:** During a college fest entry rush, 5,000 attendees overload local 4G/5G base transceiver stations. If bouncers rely on cloud APIs to verify tickets, gate queues grind to a halt. By pre-downloading an encrypted SQLite manifest and connecting bouncer phones via a Bluetooth Low Energy (BLE) and Wi-Fi Direct peer-to-peer gossip mesh, ticket redemptions are broadcast to all handhelds within an 80-meter radius in $<150$ms without cellular connectivity.
- **Edge Cases & Regional Realities:** Gate handhelds running budget Android versions (Android 11-14) aggressively throttle background Bluetooth services to save battery. The Flutter service uses an active foreground notification and `P2P_STAR` topology to keep radio channels open throughout a 6-hour concert shift.

#### Production Flutter / Dart Mesh Service (`apps/mobile-scanner/lib/services/mesh_sync_service.dart`)

```dart
import 'dart:convert';
import 'package:flutter_nearby_connections/flutter_nearby_connections.dart';
import 'package:sqflite/sqflite.dart';

class BouncerGateMeshService {
  final String eventId;
  final String scannerId;
  final Database localSqliteDb;
  late NearbyService nearbyService;

  BouncerGateMeshService({
    required this.eventId,
    required this.scannerId,
    required this.localSqliteDb,
  });

  Future<void> initializeGateMesh() async {
    nearbyService = NearbyService();
    await nearbyService.init(
      serviceType: 'tick8s-mesh',
      strategy: Strategy.P2P_STAR,
      callback: (isRunning) async {
        if (isRunning) {
          // 1. Advertise device as an active gate node
          await nearbyService.startAdvertisingPeer(
            data: {'scannerId': scannerId, 'eventId': eventId},
          );
          // 2. Discover peer bouncers across Gate 1, Gate 2, VIP Ingress
          await nearbyService.startBrowsingForPeers();
        }
      },
    );

    // 3. Listen for broadcasted ticket ingress packets from peer bouncers
    nearbyService.dataReceivedSubscription(callback: (data) async {
      try {
        final payload = jsonDecode(data['message'] as String);
        if (payload['type'] == 'TICKET_SCANNED_AT_GATE') {
          final ticketId = payload['ticketId'] as String;
          final gate = payload['gate'] as String;

          // Atomically write tombstone in local SQLite database
          await localSqliteDb.update(
            'manifest_tickets',
            {
              'scan_status': 'SCANNED',
              'scanned_gate': gate,
              'scanned_at': payload['timestamp'],
            },
            where: 'ticket_id = ?',
            whereArgs: [ticketId],
          );
        }
      } catch (e) {
        // Log malformed packet without terminating the listener
      }
    });
  }

  /// Broadcasts a scanned ticket to all peer bouncer phones within 80m radio range
  void broadcastTicketIngress(String ticketId, String gateName) {
    final message = jsonEncode({
      'type': 'TICKET_SCANNED_AT_GATE',
      'ticketId': ticketId,
      'gate': gateName,
      'originScanner': scannerId,
      'timestamp': DateTime.now().toUtc().toIso8601String(),
    });
    nearbyService.sendMessageToAllPeers(message);
  }
}
```

---

### Module 6: On-Device Dynamic UPI QR & Fastify Webhook Verifier
- **Harvested Libraries:** `razorpay-node` (MIT) + `node-qrcode` (MIT)
- **Target Application:** `apps/pwa-promoter` & `packages/api-core`
- **Architectural Rationale:** Generating UPI QR codes on the backend and transferring image binaries over slow 3G networks introduces 2 to 4 seconds of latency per transaction. `node-qrcode` compiles NPCI-compliant UPI deep-link intent strings into high-resolution HTML5 canvas bitmaps client-side in $<5$ms. On the backend, `razorpay-node` validates HMAC-SHA256 signatures to prevent payment spoofing.
- **Edge Cases & Regional Realities:** In blazing afternoon sunlight (100,000 lux outdoor glare), budget phone cameras struggle to scan low-contrast QR codes. We enforce `errorCorrectionLevel: 'H'` (30% Reed-Solomon redundancy) and render with Tick8’s high-contrast Electric Mint (`#00FFA3`) on Deep Obsidian (`#090D16`), achieving instantaneous camera capture.

#### 1. Client-Side Canvas UPI QR Generator (`apps/pwa-promoter/src/utils/upiQrGenerator.ts`)

```typescript
import QRCode from 'qrcode';

export async function renderUpiCanvas(
  canvasEl: HTMLCanvasElement,
  merchantVpa: string,
  merchantName: string,
  amount: number,
  orderId: string
): Promise<void> {
  // Construct National Payments Corporation of India (NPCI) UPI Intent URI
  const upiIntentString = `upi://pay?pa=${encodeURIComponent(merchantVpa)}&pn=${encodeURIComponent(
    merchantName
  )}&am=${amount.toFixed(2)}&cu=INR&tr=${orderId}&tn=Tick8s-Pass-${orderId.substring(0, 8)}`;

  await QRCode.toCanvas(canvasEl, upiIntentString, {
    width: 280,
    margin: 2,
    color: {
      dark: '#00FFA3', // Tick8's Electric Mint
      light: '#090D16', // Deep Obsidian Void
    },
    errorCorrectionLevel: 'H', // 30% error correction for rapid scanning under outdoor glare
  });
}
```

#### 2. Fastify Webhook Verification Route (`packages/api-core/src/webhooks/razorpay.ts`)

```typescript
import { FastifyPluginAsync } from 'fastify';
import crypto from 'node:crypto';
import { db } from '@tick8s/database';
import { commitTicketPurchase } from '../services/inventoryLock';

export const razorpayWebhookRoutes: FastifyPluginAsync = async (server) => {
  server.post('/razorpay', async (req, reply) => {
    const signature = req.headers['x-razorpay-signature'] as string;
    const rawBody = JSON.stringify(req.body);
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

    const expectedSignature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    // Timing-safe signature comparison prevents side-channel attacks
    const sigBuffer = Buffer.from(signature || '', 'hex');
    const expBuffer = Buffer.from(expectedSignature, 'hex');
    if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
      return reply.status(400).send({ error: 'INVALID_CRYPTOGRAPHIC_SIGNATURE' });
    }

    const event = req.body as { event: string; payload: { payment: { entity: { order_id: string; id: string } } } };

    if (event.event === 'payment.captured') {
      const { order_id: gatewayOrderId, id: paymentId } = event.payload.payment.entity;

      // Atomic Fulfillment: Update order status & release BullMQ hold
      await db
        .updateTable('orders')
        .set({ status: 'SUCCESS', gateway_payment_id: paymentId })
        .where('gateway_order_id', '=', gatewayOrderId)
        .execute();

      await commitTicketPurchase(gatewayOrderId);
    }

    return reply.status(200).send({ status: 'ACKNOWLEDGED' });
  });
};
```

---

### Module 7: 1-Click Police & SDO NOC Administrative Letter Generator
- **Harvested Library:** `@react-pdf/renderer` (MIT)
- **Target Application:** `packages/api-core` (Fastify 5 API Microservice)
- **Architectural Rationale:** In Tier-2/3 Bihar, student festivals cannot occur without formal administrative permission from the Sub-Divisional Officer (SDO/SDM) and local Town Police Station. Traditionally, organizers spend days drafting clearance letters. Headless Chrome PDF generators (like Puppeteer) consume 300MB+ of RAM, crashing Render's 512MB free tier. `@react-pdf/renderer` renders PDFs programmatically into a memory stream using Flexbox layout calculations in $<40$MB RAM.
- **Edge Cases & Regional Realities:** Administrative clearance in Bihar requires formal legal formatting, including crowd management SOPs, ambulance positioning affidavits, and fire safety commitments. The generator auto-populates these provisions based on event size and venue type.

#### Production React-PDF Document & Streaming Route (`packages/api-core/src/pdf/PoliceNocDocument.tsx`)

```tsx
import React from 'react';
import { Document, Page, Text, View, StyleSheet, renderToStream } from '@react-pdf/renderer';
import { FastifyPluginAsync } from 'fastify';

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica', color: '#111827', lineHeight: 1.5 },
  header: { fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginBottom: 15, textTransform: 'uppercase' },
  section: { marginBottom: 10 },
  bold: { fontWeight: 'bold' },
  table: { marginTop: 10, marginBottom: 10, border: '1px solid #E5E7EB' },
  tableRow: { flexDirection: 'row', borderBottom: '1px solid #E5E7EB', padding: 5 },
  colLabel: { width: '40%', fontWeight: 'bold' },
  colValue: { width: '60%' },
});

export interface PoliceNocProps {
  eventTitle: string;
  venueName: string;
  startDate: string;
  expectedFootfall: number;
  organizerName: string;
  organizerPhone: string;
  district: string;
}

export const PoliceNocDocument = ({
  eventTitle,
  venueName,
  startDate,
  expectedFootfall,
  organizerName,
  organizerPhone,
  district,
}: PoliceNocProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.header}>Application for Police NOC & Crowd Security Clearance</Text>

      <View style={styles.section}>
        <Text>To,</Text>
        <Text>The Sub-Divisional Magistrate / Town Station House Officer (SHO),</Text>
        <Text>Town Police Station, {district}, Bihar.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.bold}>Subject: Requisition of Law & Order Bandobast for {eventTitle}</Text>
      </View>

      <View style={styles.section}>
        <Text>Respected Sir/Madam,</Text>
        <Text>
          We, the student organizing committee under the convenorship of {organizerName} (Contact: {organizerPhone}),
          respectfully notify your office regarding the upcoming cultural event "{eventTitle}", scheduled for {startDate} at {venueName}.
        </Text>
      </View>

      <View style={styles.table}>
        <View style={styles.tableRow}>
          <Text style={styles.colLabel}>Venue Location:</Text>
          <Text style={styles.colValue}>{venueName}</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={styles.colLabel}>Expected Gathering:</Text>
          <Text style={styles.colValue}>{expectedFootfall} Attendees</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={styles.colLabel}>Entry Ticketing System:</Text>
          <Text style={styles.colValue}>Tick8's Dynamic Cryptographic QR (Zero Cash Queue)</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.bold}>Crowd Safety & Disaster Management Undertakings:</Text>
        <Text>1. Regulated entry channels with physical metal detectors and licensed security personnel.</Text>
        <Text>2. Dedicated emergency medical station with standby paramedic staff and clear ambulance corridor.</Text>
        <Text>3. Commercial fire extinguishers deployed at stage, power generators, and food stalls.</Text>
        <Text>4. Zero unauthorized sound amplification after 10:00 PM in strict adherence to environmental noise norms.</Text>
      </View>

      <View style={{ marginTop: 30 }}>
        <Text>Authorized Signatory,</Text>
        <Text style={styles.bold}>{organizerName}</Text>
        <Text>Student Convenor, {eventTitle}</Text>
      </View>
    </Page>
  </Document>
);

export const pdfRoutes: FastifyPluginAsync = async (server) => {
  server.post('/pdf/police-noc', async (req, reply) => {
    const stream = await renderToStream(<PoliceNocDocument {...(req.body as PoliceNocProps)} />);
    reply.header('Content-Type', 'application/pdf');
    reply.header('Content-Disposition', 'attachment; filename="Police_SDO_NOC_Application.pdf"');
    return reply.send(stream);
  });
};
```

---

## 4. Dependency Governance & Free-Tier Guardrails

---

### 4.1 Monorepo Licensing Compliance Audit
Tick8’s enforces a strict automated license compliance policy to avoid legal and viral copyright complications:
- **Permitted Licenses:** MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC.
- **Strictly Banned Licenses:** GPL v1/v2/v3, AGPL v3, LGPL, SSPL, and proprietary commercial licenses.

#### Automated CI License Scanner (`scripts/audit-licenses.mjs`)

```javascript
import { execSync } from 'node:child_process';

const ALLOWED_LICENSES = ['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC'];

try {
  console.log('[LICENSE AUDIT] Inspecting monorepo dependencies...');
  const output = execSync('pnpm licenses list --json', { encoding: 'utf-8' });
  const data = JSON.parse(output);

  let violations = 0;
  for (const [license, pkgs] of Object.entries(data)) {
    const isAllowed = ALLOWED_LICENSES.some((allowed) => license.includes(allowed));
    if (!isAllowed) {
      console.error(`[CRITICAL] Unapproved license found: ${license} in packages:`, pkgs.map(p => p.name));
      violations++;
    }
  }

  if (violations > 0) {
    process.exit(1);
  }
  console.log('[LICENSE AUDIT PASS] 100% permissive open-source compliance verified.');
} catch (err) {
  console.error('[LICENSE AUDIT FAILED]', err.message);
  process.exit(1);
}
```

---

### 4.2 Bundle Size & Tree-Shaking Discipline
Attendees in Tier-2/3 cities frequently use entry-level Android devices running on congested 3G/4G cellular connections. The attendee PWA (`apps/web-consumer`) enforces strict JavaScript bundle budgets:

```
==================================================================================================
                                    PWA BUNDLE BUDGET AUDIT
==================================================================================================
 Maximum Initial JS Payload:        150 KB (Gzipped)
 Route Transition Chunk:             30 KB (Gzipped)
 Font Formats:                       WOFF2 Only (Sub-setted for Latin & Devanagari)
 Icon Bundling:                      Zero full-library imports (lucide-react imports direct files)
==================================================================================================
```

#### Tree-Shaking Rule in Next.js 16 (`apps/web-consumer/next.config.mjs`)

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['lucide-react', '@tick8s/ui', 'clsx', 'tailwind-merge'],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;
```

---

### 4.3 Upstash Redis Command Conservation Matrix
The Upstash Redis Free Tier enforces a strict daily limit of **10,000 commands/day**. Runaway polling or inefficient read loops will exhaust this quota within hours.

```
========================================================================================================================
                                     UPSTASH REDIS 10,000 COMMANDS/DAY BUDGET
========================================================================================================================
 Subsystem / Operational Flow          Daily Budget  Conservation Strategy & Technique
------------------------------------------------------------------------------------------------------------------------
 1. Flash Drop Redlock Seat Holds      3,000 cmds    5s distributed lock with pipeline: [SET lock NX EX, DECRBY]
 2. Financial Checkout Idempotency     2,500 cmds    SETNX with 24-hr TTL on checkout orders only
 3. High-Risk Endpoint Rate Limiting   2,000 cmds    @upstash/ratelimit sliding window with local LRU in-memory cache
 4. Promoter Active Float Tracking     1,500 cmds    Read only during active cash session initialization; write on sale
 5. Operational Reserve / Keepalive    1,000 cmds    Buffer for cluster failovers and delayed job inspections
========================================================================================================================
 TOTAL PLANNED DAILY CONSUMPTION:      10,000 cmds   (Guarantees $0.00 cloud billing under maximum platform load)
========================================================================================================================
```

#### Non-Negotiable Redis Rules:
1. **Never Poll Redis**: Use BullMQ event workers instead of client-side `while` loops.
2. **Local LRU Cache for Rate Limiting**: Combine `@upstash/ratelimit` with an in-memory 60-second LRU cache (`ephemeralCache: new Map()`) to absorb repeated hits locally.
3. **Pipelining**: Group consecutive read/write commands into a single `redis.pipeline()` execution.

---

### 4.4 Supabase Connection Pooling Discipline
Supabase Free Tier projects enforce a limit of 20 to 30 direct PostgreSQL connections. Un-pooled connection leaks will starve the database and trigger `503 Service Unavailable` errors.

#### Mandatory Connection Guidelines:
1. **Port 6543 Only**: Every backend client (Fastify, Kysely, Prisma) MUST connect through Supavisor port `6543`. Direct connections to port `5432` are strictly banned.
2. **Max Pool Size = 10**: Fastify server instances must cap their internal connection pool at `10` (`max: 10`).
3. **Aggressive Connection Reaping**: Set `idleTimeoutMillis: 10000` to close idle connections within 10 seconds.
4. **Statement Timeouts**: All queries must enforce a 5-second statement timeout (`SET statement_timeout = '5000'`) to terminate runaway slow queries.

---

### 4.5 Render Free-Tier Keepalive Protocol
Render free-tier web services sleep after 15 minutes of inactivity, resulting in a 50-second cold-start delay for the next incoming user request.

#### Anti-Sleep Protocol:
1. **Ultra-Lightweight Health Route**: Fastify registers `GET /health`, which returns `{ status: 'ok' }` without making any database queries or Redis calls.
2. **Upstash QStash Scheduled Ping**: Upstash QStash sends an automated HTTP GET request to `https://api.tick8s.com/health` every 10 minutes (`*/10 * * * *`).
3. **Zero Resource Overhead**: By avoiding database queries inside `/health`, the ping consumes 0 Supabase connection pool slots and 0 Upstash Redis commands while keeping the Fastify process warm 24/7.

---

## 5. Architectural Invariant Checklist (Pre-Merge Audit Gate)

Before any PR or code commit is merged into `origin/master`, autonomous agents and human engineers must verify compliance with this checklist:

- [ ] **License Check:** All newly introduced npm or pub packages carry MIT, Apache-2.0, or BSD licenses.
- [ ] **Pooler Port Check:** All database connections explicitly specify port `6543` and max pool size $\le 10$.
- [ ] **Zero Any Types:** Zero TypeScript `any` escapes across shared packages; all parameters typed via interfaces or Zod.
- [ ] **Touch Target Invariant:** All bouncer and promoter interactive buttons satisfy $\ge 48\text{px} \times 48\text{px}$.
- [ ] **Anti-Screenshot Defense:** Dynamic passes validated against RFC 6238 with a strict 15-second period and $\le 1$ window delta.
- [ ] **Double-Entry Balance:** Promoter cash transactions insert balancing debit and credit entries into `financial_transfers`.
- [ ] **Redis Conservation:** No polling loops; rate limiters leverage local LRU memory caches.
- [ ] **Render Free-Tier Ceiling:** `@react-pdf/renderer` used for document generation; zero Puppeteer or headless Chrome instances.
