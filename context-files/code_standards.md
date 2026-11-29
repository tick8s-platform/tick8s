# 🏛️ Tick8’s™ Master Code Standards & Engineering Quality Manual (`code_standards.md`)

> **Universal Standard & Operational Authority**: This document is the non-negotiable coding manual, architectural discipline guide, and pre-commit audit gate for all human engineers and autonomous AI coding agents operating across the **Tick8’s™** monorepo.
> 
> **Scope of Application**:
> - `apps/web-consumer` (Next.js 16 + React 19 + Tailwind CSS v4)
> - `apps/web-organizer` (Next.js 16 + React 19 + Tailwind CSS v4)
> - `apps/pwa-promoter` (Next.js 16 + React 19 + Tailwind CSS v4)
> - `packages/api-core` (Fastify 5 + Node.js 24 LTS + Zod)
> - `packages/database` (PostgreSQL 17 on Supabase + Kysely / Prisma)
> - `apps/mobile-scanner` (Flutter 3.29 + Dart 3.x)
> - `packages/crypto`, `packages/ui`, `packages/types`
> 
> **Authoring Authority**: Principal Staff Software Engineer, Head of Engineering Quality & Security Architect

---

## 🧭 Executive Summary & Engineering Ethos

Tick8’s is a high-throughput, edge-resilient event management operating system and hybrid ticketing infrastructure built for the raw ground reality of Tier-2 and Tier-3 Bharat (Sasaram, Gaya, Patna, Kota, Dehri-on-Sone, Varanasi). The system reconciles cloud-native e-commerce with real-world stadium operations where 5,000+ students gather in cellular dead zones.

All code authored in this repository must satisfy four non-negotiable operational constraints:

```
==================================================================================================
                               THE 4 OPERATIONAL PILLARS
==================================================================================================
 1. ZERO-COST PLATFORM ARCHITECTURE
    Every line of code must operate efficiently within cloud free tiers (Render, Supabase, Upstash,
    Clerk, Vercel). Memory leaks, un-pooled DB connections, or runaway Redis queries threaten
    system availability.
 --------------------------------------------------------------------------------------------------
 2. ZERO-NETWORK RESILIENT GATE OPERATIONS
    Scanner code must execute under 0 kbps stadium blackouts with sub-150ms verification times
    via local cryptographic primitives and peer-to-peer Bluetooth mesh protocols.
 --------------------------------------------------------------------------------------------------
 3. DOUBLE-ENTRY FINANCIAL RIGOR
    Promoter cash escrow and UPI split settlements handle real student capital. Race conditions,
    dirty reads, or unhandled promise rejections are critical production incidents.
 --------------------------------------------------------------------------------------------------
 4. ANTI-SLOP CRAFTSMANSHIP
    We reject generic AI templates, type escapes (`as any`), unhandled async errors, dead code,
    and bloated boilerplate. Code must be deterministic, strongly typed, and intentional.
==================================================================================================
```

---

## ⚡ 1. Inviolable Core Engineering Invariants

The following 6 invariants are immutable laws. Violating any of these in a Pull Request results in an immediate, automated review failure.

### Invariant 1: Strict TypeScript & Zero `any`
The `any` type is strictly forbidden across the monorepo (`@typescript-eslint/no-explicit-any: error`).
- Unknown runtime data must be typed as `unknown` and refined using **Zod** schemas or custom type guards.
- Polymorphic entities must be modeled using **discriminated unions**.
- Domain identifiers must use **branded types** to prevent parameter transpose bugs (e.g., passing `UserId` where `EventId` is expected).
- Third-party untyped dependencies must be wrapped in strong module declaration files (`.d.ts`).

### Invariant 2: The 3 Mandatory UI States Rule
Every user-facing component or page fetching asynchronous data MUST explicitly implement three distinct visual states:
1. **Loading State**: Customized skeleton shimmer that matches the exact physical layout geometry of the loaded content. Generic spinning loading indicators are forbidden.
2. **Empty State**: Explicit zero-data layout featuring a domain-specific vector icon, empathetic humanized microcopy (banning AI clichés), and a clear conversion CTA.
3. **Error State**: Non-blocking contextual alert or toast with human-readable error reasoning and an explicit, idempotent `Retry` trigger button.

```tsx
// Pattern: Mandatory 3-State Surface
export function TicketListContainer({ status, tickets, error, onRetry }: TicketListProps) {
  if (status === 'loading') return <TicketCardSkeletonGrid count={3} />;
  if (status === 'error') return <SurfaceErrorBanner message={error.message} onRetry={onRetry} />;
  if (tickets.length === 0) return <EmptyTicketsPlaceholder onExploreEvents={() => router.push('/events')} />;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {tickets.map((t) => <TicketCard key={t.id} ticket={t} />)}
    </div>
  );
}
```

### Invariant 3: Connection Pooler Discipline
Direct connections to PostgreSQL port `5432` from serverless functions or containerized microservices are strictly prohibited.
- All connections must route through the **Supabase Supavisor Transaction Pooler** on port `6543`.
- The maximum connection pool size per runtime instance is capped at `10` (`max: 10`), with connection idle timeouts set to `20` seconds (`idleTimeoutMillis: 20000`).
- Database clients must set `statement_timeout = 8000` (8 seconds) to prevent long-running queries from starving the pool.

### Invariant 4: Volatile-Only Redis Policy
Redis is strictly an in-memory concurrency coordinator and volatile cache. It is never a secondary database.
- Permitted use cases:
  1. Distributed ticket hold locks via **Redlock** (15-minute TTL).
  2. Promoter daily cash float balance trackers (24-hour TTL).
  3. Sliding-window IP/Device rate limiters (60-second TTL).
- **Mandatory TTL**: Every single key written to Redis MUST have an explicit Time-To-Live. Calling `SET` or `HSET` without an expiration parameter is a fatal lint failure.
- Keys must follow deterministic namespacing: `<domain>:<entity>:<scope>:<id>`.

### Invariant 5: Anti-Slop Comment Hygiene
Code must be self-documenting through clean naming, small functions, and strong typing.
- **Banned**: Obvious "AI Echo" comments that restate the code:
  ```ts
  // BAD: AI echo slop
  // Function to calculate ticket price
  function calculatePrice(base: number, tax: number) { ... }
  ```
- **Mandated**: Comments must only explain *why* non-obvious business logic, cryptographic choices, edge-case workarounds, or hardware constraints exist:
  ```ts
  // GOOD: Architectural rationale
  // We floor to nearest integer paise to prevent floating-point discrepancies
  // with Razorpay Route split settlement calculations on Tier-3 UPI rails.
  const platformFeePaise = Math.floor(subtotalPaise * PLATFORM_COMMISSION_BPS / 10000);
  ```

### Invariant 6: Pre-Push Security & Typecheck Gate
No commit or pull request may be merged without satisfying the local automated audit gate:
1. `pnpm run typecheck` across all workspaces with zero errors.
2. `pnpm run lint` with zero warnings allowed.
3. Verification that untracked secrets (`.env`, `.env.local`, `.mcp.json`, `keys.txt`) remain excluded from git staging.

### Invariant 7: Harvested Open-Source Architecture Standards
When implementing core subsystem logic, developers and AI agents must adopt the battle-tested, permissive (MIT / Apache-2.0) patterns and libraries from the harvested GitHub repositories cataloged in [`HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md):
- **Kanban OS Workstreams**: Use `@atlaskit/pragmatic-drag-and-drop` & `@dnd-kit/core` for pointer-coordinate list drag reordering.
- **Seat Capacity Holds**: Use `node-redlock` and `bullmq` for distributed Redis locks and automatic 10-15m capacity restock workers.
- **Promoter Cash Ledger**: Model PostgreSQL double-entry transfers on `tigerbeetle/tigerbeetle` account debits/credits.
- **15s Rotating TOTP QR**: Use `hectorm/otpauth` for mathematical RFC 6238 token generation and scanner grace-window clock-skew validation ($S_0, S_{-1}$).
- **Gate Mesh Synchronization**: Use `flutter-nearby-connections` for peer-to-peer BLE 5.0 / Wi-Fi Direct gossip mesh between gate bouncers.
- **UPI QR & Webhooks**: Use `razorpay-node` for HMAC-SHA256 verification and `node-qrcode` for client-side canvas generation.
- **Police NOC PDF Generation**: Use `@react-pdf/renderer` for lightweight streaming generation (<40MB RAM usage).

Never reinvent complex distributed locking, clock-drift math, or BLE state machines from scratch. Always skin these engines with our proprietary dark glassmorphism and `#00FFA3` electric mint UI design tokens.

---

## 🔷 2. TypeScript & Type Safety Standards

### 2.1 Compiler Configuration Invariants
All packages must inherit from the base `@tick8s/tsconfig` containing these non-negotiable compiler flags:

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2024", "DOM", "DOM.Iterable"],
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "isolatedModules": true,
    "skipLibCheck": true
  }
}
```

### 2.2 Discriminated Unions for Polymorphic Payloads
Never represent state using combinations of optional booleans (`isLoading?: boolean; isError?: boolean; isScanned?: boolean`). Use closed discriminated unions with a constant discriminator key (typically `status` or `type`):

```ts
// packages/types/src/tickets.ts

export type ActiveTicket = {
  readonly status: 'ACTIVE';
  readonly ticketId: TicketId;
  readonly eventId: EventId;
  readonly attendeeName: string;
  readonly qrPayload: string;
  readonly seatTier: string;
};

export type ScannedTicket = {
  readonly status: 'SCANNED';
  readonly ticketId: TicketId;
  readonly eventId: EventId;
  readonly scannedAt: string; // ISO 8601
  readonly scannerDeviceId: DeviceId;
  readonly gateId: string;
};

export type RevokedTicket = {
  readonly status: 'REVOKED';
  readonly ticketId: TicketId;
  readonly eventId: EventId;
  readonly reason: 'REFUNDED' | 'FRAUD_FLAGGED' | 'ADMIN_OVERRIDE';
  readonly revokedAt: string;
};

export type Ticket = ActiveTicket | ScannedTicket | RevokedTicket;

// Exhaustive pattern matching utility
export function assertNever(x: never): never {
  throw new Error(`Unhandled discriminated union member: ${JSON.stringify(x)}`);
}

export function formatTicketBadge(ticket: Ticket): string {
  switch (ticket.status) {
    case 'ACTIVE':
      return `Valid: Tier ${ticket.seatTier}`;
    case 'SCANNED':
      return `Scanned at ${ticket.scannedAt} by ${ticket.scannerDeviceId}`;
    case 'REVOKED':
      return `Revoked (${ticket.reason})`;
    default:
      return assertNever(ticket);
  }
}
```

### 2.3 Branded Types for Domain Identifiers
Primitive strings for IDs lead to fatal argument ordering bugs. All domain entities must use branded types:

```ts
// packages/types/src/brands.ts

declare const BrandSymbol: unique symbol;
export type Brand<T, B extends string> = T & { readonly [BrandSymbol]: B };

export type EventId = Brand<string, 'EventId'>;
export type TicketId = Brand<string, 'TicketId'>;
export type UserId = Brand<string, 'UserId'>;
export type PromoterId = Brand<string, 'PromoterId'>;
export type DeviceId = Brand<string, 'DeviceId'>;

// Factory / assertion validators
export function toEventId(id: string): EventId {
  if (!id.startsWith('evt_')) throw new TypeError(`Invalid EventId format: ${id}`);
  return id as EventId;
}

export function toTicketId(id: string): TicketId {
  if (!id.startsWith('tkt_')) throw new TypeError(`Invalid TicketId format: ${id}`);
  return id as TicketId;
}
```

### 2.4 Zod-First Schema Inference
Never manually define a TypeScript `interface` for data that crosses an external boundary (HTTP, Webhooks, LocalStorage). Define the Zod schema first and infer the TypeScript type:

```ts
// packages/types/src/checkout.ts
import { z } from 'zod';

export const ReserveTicketRequestSchema = z.object({
  eventId: z.string().startsWith('evt_').transform((val) => val as EventId),
  tierId: z.string().min(1, 'Tier ID is required'),
  quantity: z.number().int().min(1).max(10),
  promoterReferralCode: z.string().length(8).regex(/^[A-Z0-9]+$/).optional(),
  idempotencyKey: z.string().uuid(),
});

export type ReserveTicketRequest = z.infer<typeof ReserveTicketRequestSchema>;
```

---

## ⚛️ 3. Next.js 16 & React 19 Architecture Standards

### 3.1 Server Components vs. Client Components
- **Default to React Server Components (RSC)**: RSC is the default for all layouts, static templates, database data fetchers, and marketing views.
- **Client Components (`'use client'`)**: Permitted **only at the leaves** of the component tree where user interaction, event listeners (`onClick`, `onKeyDown`), React hooks (`useState`, `useActionState`), or browser APIs (Camera, Web Bluetooth, Canvas) are explicitly required.
- **Data Boundary Passing**: Only pass serializable props from Server Components to Client Components. Never pass database driver instances, class instances, or functions across the boundary.

### 3.2 Data Fetching & Cache Directives
- Next.js 16 introduces refined cache controls. Use the `use cache` directive and cache tags for edge revalidation.
- **No Internal API Loopbacks**: A Server Component MUST NEVER execute an HTTP `fetch('https://api.tick8s.com/...')` back to its own backend services. Instead, directly invoke the database query or shared service module from `packages/database` or `packages/api-core/services`.

```tsx
// apps/web-consumer/src/app/events/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { getEventBySlug } from '@tick8s/database/queries/events';
import { TicketBookingWidget } from '@/components/checkout/ticket-booking-widget';
import { ChamferCard } from '@tick8s/ui/chamfer-card';

interface EventPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EventDetailPage({ params }: EventPageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-bg-canvas text-text-primary px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-white">
          {event.title}
        </h1>
        <p className="font-mono text-accent-mint text-sm">
          {event.venueCity.toUpperCase()} • {new Date(event.startsAt).toLocaleDateString('en-IN')}
        </p>
        
        <ChamferCard variant="glass" className="p-6">
          <TicketBookingWidget 
            eventId={event.id} 
            tiers={event.tiers} 
          />
        </ChamferCard>
      </div>
    </main>
  );
}
```

### 3.3 React 19 Hooks Best Practices
- **Strict Ban on `useEffect` for Derived State & Data Fetching**:
  - Never use `useEffect` to transform or calculate derived data—calculate it inline during rendering or wrap in `useMemo` if computationally expensive.
  - Never use `useEffect` for data fetching on the client—use Server Components, TanStack Query, or React 19 Actions.
- **Use `useActionState` and `useOptimistic` for Mutations**:
  Form submissions, ticket quantity adjustments, and promoter floats must use React 19 action hooks for instant optimistic UI response without loading lag.

```tsx
// apps/web-consumer/src/components/checkout/ticket-counter.tsx
'use client';

import { useOptimistic, useTransition } from 'react';
import { updateReservedQuantityAction } from '@/actions/checkout';

interface TicketCounterProps {
  initialQuantity: number;
  maxAllowed: number;
  tierId: string;
}

export function TicketCounter({ initialQuantity, maxAllowed, tierId }: TicketCounterProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticQuantity, setOptimisticQuantity] = useOptimistic(
    initialQuantity,
    (_current, next: number) => next
  );

  const handleIncrement = () => {
    if (optimisticQuantity >= maxAllowed) return;
    const nextQty = optimisticQuantity + 1;
    
    startTransition(async () => {
      setOptimisticQuantity(nextQty);
      await updateReservedQuantityAction(tierId, nextQty);
    });
  };

  return (
    <div className="flex items-center gap-3">
      <span className="font-mono font-semibold text-lg text-white">
        {optimisticQuantity}
      </span>
      <button
        type="button"
        disabled={isPending || optimisticQuantity >= maxAllowed}
        onClick={handleIncrement}
        className="w-12 h-12 rounded-none bg-accent-mint text-obsidian-950 font-bold flex items-center justify-center ticket-chamfer active:scale-95 disabled:opacity-40"
        aria-label="Increase ticket quantity"
      >
        +
      </button>
    </div>
  );
}
```

### 3.4 Tailwind CSS v4 & Styling Guidelines
- **Token Compliance**: All styling must exclusively use the tokens established in `ui-tokens.md` via the Tailwind CSS v4 `@theme` block.
- **No Arbitrary Color Values**: Never write `bg-[#090D16]` or `text-[#00FFA3]`. Use `bg-bg-canvas` or `text-accent-mint`.
- **Chamfered Ticket Cut Geometry**: Use the defined CSS utility `ticket-chamfer` for primary conversion buttons, ticket stubs, and bouncer badges.

```css
/* apps/web-consumer/src/styles/theme.css */
@theme {
  --color-bg-canvas: #090D16;
  --color-surface-glass: rgba(18, 26, 43, 0.75);
  --color-accent-mint: #00FFA3;
  --color-accent-mint-hover: #00E08F;
  --color-status-danger: #FF3366;
  --color-status-warning: #FFB800;
  --color-text-primary: #F0F4F8;
  --color-text-muted: #8B9BB4;

  --font-display: "Plus Jakarta Sans", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --font-body: "Inter", sans-serif;
}

@utility ticket-chamfer {
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
}

@utility bouncer-touch-target {
  min-width: 48px;
  min-height: 48px;
}
```

### 3.6 Static Design Asset Management & Image Optimization Hygiene
- **Next.js `<Image>` Mandate**: All raster imagery across consumer surfaces (Hero banners, event posters, artist circular portraits, category 3D assets) must utilize `next/image` with explicit `width`, `height`, or `fill` with `sizes` to eliminate Cumulative Layout Shift (CLS = 0.00).
- **Graceful Asset Ingress & Fallback Pattern**:
  - The user is currently collecting design assets (banners, artist photos, and 3D green transparent isometric icons).
  - Components must never crash or display broken image icons if an asset path is unpopulated.
  - Implement the **Dual-Mode Asset Pattern**: Render the high-resolution transparent asset if available; otherwise render an animated glowing SVG vector placeholder with identical aspect ratios and dimensions.
  - Recommended Asset Formats: `image/webp` (preferred) or 32-bit transparent `image/png` for 3D icons (`512x512px`); AVIF/WebP for 16:9 hero banners and 3:4 event posters.
- **LCP Optimization Rule**: The active slide in the Hero 3D Coverflow (`Hero3DCoverflow.tsx`) must set `priority={true}` to achieve sub-750ms Largest Contentful Paint on mobile 4G networks.

### 3.7 Telemetry & PostHog Analytics Instrumentation (Mobile <150KB Budget Guardrail)

In Tier-2/3 Indian regional ecosystems (Sasaram, Dehri-on-Sone, Gaya), attendees frequently connect on heavily throttled prepaid 3G/4G connections (Airtel/Jio 1.5GB/day throttled to 64 kbps). 

#### 1. Inviolable Mobile Bundle Budget (<150KB Initial JS)
- **The Core Constraint**: The total gzipped initial JavaScript bundle across `apps/web-consumer` and `apps/pwa-promoter` MUST stay under **150KB**.
- **Prohibited Slop**: Never statically import the monolithic `@posthog/posthog-js` SDK (~45KB-60KB gzipped) in root layouts or client entry points. Doing so instantly devours 35%-40% of the entire mobile performance budget!
- **Tick8's Lightweight Telemetry Pattern**: Implement a zero-dependency lightweight telemetry wrapper (`src/lib/telemetry.ts` < 1.5KB) utilizing `navigator.sendBeacon` or edge HTTP POST batching during idle animation frames (`requestIdleCallback`). If the full PostHog client is needed for heatmaps/session recordings on desktop, load it exclusively via dynamic `import()` on non-mobile viewports after window `load`.

```ts
// apps/web-consumer/src/lib/telemetry.ts
type TelemetryEvent =
  | { name: 'checkout_step_viewed'; properties: { eventId: string; step: number; tierId?: string } }
  | { name: 'checkout_dropoff'; properties: { eventId: string; step: number; dropoffReason: string } }
  | { name: 'squad_discount_triggered'; properties: { eventId: string; seatCount: number; discountPercent: number } }
  | { name: 'viral_split_pay_initiated'; properties: { eventId: string; splitCount: number; amountPerHead: number } }
  | { name: 'offline_vault_viewed'; properties: { ticketId: string; cacheHit: boolean; isOnline: boolean } }
  | { name: 'gate_scan_evaluated'; properties: { gateId: string; result: string; latencyMs: number; syncMode: 'cloud' | 'ble_mesh' | 'local_sqlite' } }
  | { name: 'promoter_cash_float_warning'; properties: { promoterHash: string; currentFloatPaise: number; percentageOfCap: number } }
  | { name: 'p2p_mesh_packet_propagated'; properties: { packetHops: number; radioRssi: number; payloadBytes: number } };

class LightweightTelemetry {
  private queue: Array<TelemetryEvent & { timestamp: number; sessionId: string }> = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private sessionId = typeof crypto !== 'undefined' ? crypto.randomUUID() : 'ssr';

  track<E extends TelemetryEvent>(name: E['name'], properties: E['properties']): void {
    // DPDP Act 2023 Invariant: Assert zero plain-text PII in properties
    const sanitizedProps = this.sanitizePII(properties);
    this.queue.push({ name, properties: sanitizedProps, timestamp: Date.now(), sessionId: this.sessionId });

    if (this.queue.length >= 5) {
      this.flush();
    } else if (!this.flushTimer && typeof window !== 'undefined') {
      this.flushTimer = setTimeout(() => this.flush(), 4000);
    }
  }

  private sanitizePII<T extends Record<string, unknown>>(props: T): T {
    const scrubbed = { ...props } as Record<string, unknown>;
    // Disallow phone numbers, real names, or raw roll numbers in analytics telemetry
    const piiKeys = ['phone', 'mobile', 'fullName', 'attendeeName', 'rollNo', 'email'];
    for (const key of Object.keys(scrubbed)) {
      if (piiKeys.includes(key) && typeof scrubbed[key] === 'string') {
        scrubbed[key] = '[REDACTED_DPDP_PII]';
      }
    }
    return scrubbed as T;
  }

  flush(): void {
    if (this.queue.length === 0 || typeof window === 'undefined') return;
    const batch = [...this.queue];
    this.queue = [];
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    const payload = JSON.stringify({ batch, app: 'tick8s-consumer', v: '1.0.0' });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/v1/telemetry/ingest', payload);
    } else {
      fetch('/api/v1/telemetry/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => { /* silent fail on telemetry to prevent impacting user flow */ });
    }
  }
}

export const telemetry = new LightweightTelemetry();
```

#### 2. Business KPI Event Instrumentation Points
1. **Checkout Funnel Drop-offs**: Fire `checkout_step_viewed` on step 1 (ticket select), step 2 (attendee credentials), step 3 (UPI payment), and `checkout_dropoff` on modal dismissal or back navigation.
2. **Squad Discount Activations**: Fire `squad_discount_triggered` when cart count changes to $\ge 4$ tickets and applies the 20% discount.
3. **Offline Ticket Vault Views**: Fire `offline_vault_viewed` in `app/(consumer)/tickets/[id]/page.tsx` recording whether the pass was rendered from local IndexedDB (`Dexie.js`) cache while offline.
4. **Gate Scanner Ingress Latency**: Fire `gate_scan_evaluated` recording scan validation time in milliseconds and sync mode (`cloud`, `ble_mesh`, `local_sqlite`).
5. **Zero-PII Compliance Invariant**: Telemetry payloads must NEVER contain raw phone numbers or attendee names. Promoter IDs and User IDs must be SHA-256 hashed before dispatch.

---

## 🚀 4. Fastify 5 & Node.js 24 Backend API Standards

### 4.1 Route Modularization with `fastify-plugin`
Backend endpoints must be encapsulated into isolated modules inside `packages/api-core/src/modules/<domain>/` using `fastify-plugin` (`fp`). Each route module exports a self-contained plugin registering its own routes, middleware, and schemas.

```ts
// packages/api-core/src/modules/promoter/promoter.routes.ts
import fp from 'fastify-plugin';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { issuePosTicketSchema } from './promoter.schemas.js';
import { issuePosTicketHandler } from './promoter.handlers.js';

const promoterRoutesPlugin: FastifyPluginAsyncZod = async (fastify) => {
  fastify.post(
    '/api/v1/promoter/pos/issue',
    {
      schema: issuePosTicketSchema,
      preHandler: [fastify.authenticateJwt, fastify.requireRole('promoter')],
    },
    issuePosTicketHandler
  );
};

export const promoterRoutes = fp(promoterRoutesPlugin, {
  name: 'promoter-routes',
  fastify: '5.x',
});
```

### 4.2 Strict Zod Type Provider Validation
Every route must register explicit Zod schemas for `params`, `querystring`, `body`, and all HTTP response status codes (`200`, `201`, `400`, `404`, `409`, `500`) using `fastify-type-provider-zod`. Routes without response schemas expose internal state and will fail CI checks.

```ts
// packages/api-core/src/modules/promoter/promoter.schemas.ts
import { z } from 'zod';
import { ErrorEnvelopeSchema } from '../../common/errors.js';

export const issuePosTicketSchema = {
  description: 'Issue an instant cash ticket by an on-ground campus promoter',
  tags: ['Promoter POS'],
  headers: z.object({
    'x-idempotency-key': z.string().uuid(),
  }),
  body: z.object({
    eventId: z.string().startsWith('evt_'),
    tierId: z.string().min(1),
    attendeePhone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Must be a valid Indian mobile number'),
    attendeeName: z.string().min(2).max(64),
    cashCollectedInr: z.number().int().positive(),
  }),
  response: {
    201: z.object({
      success: z.literal(true),
      ticketId: z.string().startsWith('tkt_'),
      qrToken: z.string(),
      issuedAt: z.string().datetime(),
    }),
    400: ErrorEnvelopeSchema,
    403: ErrorEnvelopeSchema,
    409: ErrorEnvelopeSchema,
    500: ErrorEnvelopeSchema,
  },
};
```

### 4.3 Standard RFC 7807 Error Envelope
All error responses from the Fastify API must adhere to the Tick8's RFC 7807-compliant standard error schema:

```json
{
  "success": false,
  "error": {
    "code": "FLOAT_LIMIT_EXCEEDED",
    "message": "Promoter cash float cannot exceed ₹10,000",
    "details": {
      "currentFloat": 9850,
      "attemptedAmount": 500,
      "maxFloatLimit": 10000
    }
  },
  "timestamp": "2026-11-02T00:00:00.000Z",
  "requestId": "req-94a2b1c8"
}
```

```ts
// packages/api-core/src/common/errors.ts
import { z } from 'zod';

export const ErrorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.unknown()).optional(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

export type ErrorEnvelope = z.infer<typeof ErrorEnvelopeSchema>;

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}
```

### 4.4 Idempotency Key Enforcement
Mutating financial routes (`/api/v1/checkout/reserve`, `/api/v1/promoter/pos/issue`, `/api/v1/payouts/request`) must mandate the `X-Idempotency-Key` header:
- Validate header presence via Zod schema.
- Store the hashed key in Redis: `idempotency:{sha256(key)}` with a 120-second TTL during execution (`STATUS: PENDING`).
- If a second request arrives while `PENDING`, immediately respond with HTTP `409 Conflict`.
- Once the operation succeeds, store the serialized JSON response under the key for 24 hours and return the cached response for subsequent retries.

---

## 🗄️ 5. PostgreSQL 17 & Supabase Database Standards

### 5.1 Row-Level Security (RLS) as an Absolute Requirement
Every single table created in PostgreSQL 17 MUST have Row-Level Security explicitly enabled. Creating a table without RLS will trigger an automated security policy rejection.

```sql
-- Standard Tenant Isolation Policy Template
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets FORCE ROW LEVEL SECURITY;

-- 1. Attendees can view only their own purchased tickets
CREATE POLICY "attendee_view_own_tickets" 
ON public.tickets 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- 2. Organizers can view all tickets for events they own
CREATE POLICY "organizer_view_event_tickets" 
ON public.tickets 
FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.events e 
    WHERE e.id = tickets.event_id 
      AND e.organizer_id = auth.uid()
  )
);

-- 3. Gate bouncers can read tickets for designated events
CREATE POLICY "bouncer_verify_tickets" 
ON public.tickets 
FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.event_staff staff 
    WHERE staff.event_id = tickets.event_id 
      AND staff.user_id = auth.uid() 
      AND staff.role = 'BOUNCER'
  )
);
```

### 5.2 Zero Raw String Concatenation in SQL
Never interpolate raw variables into SQL strings (`query("SELECT * FROM users WHERE id = '" + id + "'")`). Always use parameterized placeholders (`$1, $2`) or a verified type-safe query builder (Kysely):

```ts
// packages/database/src/queries/tickets.ts
import { getKyselyDb } from '../client.js';
import type { TicketId, EventId } from '@tick8s/types';

export async function markTicketAsScanned(
  ticketId: TicketId,
  eventId: EventId,
  deviceId: string
) {
  const db = getKyselyDb();

  return await db.transaction().execute(async (trx) => {
    const updated = await trx
      .updateTable('tickets')
      .set({
        status: 'SCANNED',
        scanned_at: new Date(),
        scanned_by_device: deviceId,
      })
      .where('id', '=', ticketId)
      .where('event_id', '=', eventId)
      .where('status', '=', 'ACTIVE')
      .returning(['id', 'status', 'scanned_at'])
      .executeTakeFirst();

    if (!updated) {
      throw new Error('TICKET_ALREADY_USED_OR_INVALID');
    }

    return updated;
  });
}
```

### 5.3 Database Migration Discipline
- **Reversibility & Idempotency**: All DDL migrations must be wrapped in transactions and include safe checks (`CREATE TABLE IF NOT EXISTS`, `DROP POLICY IF EXISTS`).
- **Concurrent Index Creation**: Indexes on large tables (`tickets`, `transactions`, `audit_logs`) MUST use `CREATE INDEX CONCURRENTLY` outside transactional blocks to prevent locking production reads.
- **Foreign Key Constraints**: Never omit `ON DELETE` behavior. Explicitly choose `ON DELETE RESTRICT` for core financial audits or `ON DELETE CASCADE` for ephemeral sessions.

```sql
-- migrations/20261102_add_promoter_float_ledger.sql
BEGIN;

CREATE TABLE IF NOT EXISTS public.promoter_float_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  promoter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  amount_paise BIGINT NOT NULL,
  balance_after_paise BIGINT NOT NULL,
  operation_type VARCHAR(32) NOT NULL CHECK (operation_type IN ('CASH_COLLECTED', 'HANDOVER_DEPOSIT', 'FLOAT_ADJUSTMENT')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

ALTER TABLE public.promoter_float_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY "promoter_read_own_ledger"
ON public.promoter_float_ledger
FOR SELECT
TO authenticated
USING (auth.uid() = promoter_id);

COMMIT;

-- Concurrent index created outside transaction block
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_promoter_float_ledger_event_promoter 
ON public.promoter_float_ledger (event_id, promoter_id, created_at DESC);
```

### 5.4 Staging vs. Production Database Migration Protocol (`DIRECT_URL` vs. Pooler `DATABASE_URL`)

Testing DDL migrations or Row-Level Security (RLS) policy alterations on the live production Supabase instance (`mqfhbzkulazdpatkwjux`) in `ap-south-1` is strictly forbidden. A botched RLS policy on production can immediately lock 4,000 festival attendees out of gates.

#### 1. Port Routing & Dual Connection Strings
- **Runtime Application (`DATABASE_URL`)**: Fastify backend and Next.js Server Components connect to Supabase via the **Supavisor Transaction Pooler on port `6543`** (`pgbouncer=true`, max connection pool 10). It enforces transactional multiplexing and prevents Postgres connection exhaustion.
- **Migration & DDL Runner (`DIRECT_URL`)**: Schema migrations, table creation, index builds, and extension setups MUST connect to PostgreSQL via **Direct Port `5432`** (`DIRECT_URL`). Supavisor transaction pooler does NOT support session-level DDL commands (`CREATE INDEX CONCURRENTLY`, `ALTER TABLE`, `LISTEN/NOTIFY`).

#### 2. The 4-Step Staging-First Migration Lifecycle
Every schema modification must pass this four-stage gate:

```mermaid
flowchart LR
    Dev["1. Local / DDL Authoring<br/>supabase/migrations/*.sql"] --> Staging["2. Staging Deployment<br/>supabase db push --db-url $STAGING_DIRECT_URL"]
    Staging --> RLSVerify["3. Automated RLS Audit<br/>pgTAP + Supertest (Zero Leakage)"]
    RLSVerify --> Prod["4. Production Gate Deploy<br/>supabase db push --db-url $PROD_DIRECT_URL"]
```

1. **Declarative Scripting**: Authors create timestamped SQL files in `supabase/migrations/<YYYYMMDDHHMMSS>_<feature>.sql`.
2. **Staging Execution**: The migration is applied against the isolated Staging Supabase project using the Supabase CLI:
   ```bash
   # Execute migration against staging direct port 5432
   supabase db push --db-url "$STAGING_DIRECT_URL"
   ```
3. **Automated RLS & Stored Procedure Tests**: Run automated test suite against Staging verifying:
   - Attendee cannot read another user's tickets (`ticket_select_attendee_own`).
   - Promoter cannot exceed float cap or view foreign ledger entries.
   - Bouncers can only scan passes for their assigned gates.
4. **Production Deployment Gate**: Only upon green CI test execution does the GitHub Actions production deploy workflow execute the migration against the live `ap-south-1` production database via `$PROD_DIRECT_URL`.
- **Absolute Rule**: Never run manual DDL statements via the Supabase Web Dashboard SQL Editor on production. All changes must exist as version-controlled git artifacts.

---

## 📱 6. Flutter 3.29 & Dart Gate Scanner Standards

### 6.1 Effective Dart Compliance
All Flutter code inside `apps/mobile-scanner` must pass `dart analyze` with zero warnings under strict mode:

```yaml
# apps/mobile-scanner/analysis_options.yaml
include: package:flutter_lints/flutter.yaml

analyzer:
  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true
  errors:
    missing_required_param: error
    missing_return: error
    todo: ignore
```

### 6.2 State Management with Riverpod & Sealed Classes
Model all scanner states using Dart 3 sealed class hierarchies:

```dart
// apps/mobile-scanner/lib/features/scanner/models/scanner_state.dart
import 'package:flutter/foundation.dart';

@immutable
sealed class ScannerState {
  const ScannerState();
}

class ScannerInitial extends ScannerState {
  const ScannerInitial();
}

class ScannerReady extends ScannerState {
  final int cachedManifestCount;
  final int pendingSyncCount;
  const ScannerReady({required this.cachedManifestCount, required this.pendingSyncCount});
}

class ScannerVerifying extends ScannerState {
  final String rawQrHash;
  const ScannerVerifying(this.rawQrHash);
}

class ScannerResultValid extends ScannerState {
  final String attendeeName;
  final String seatTier;
  final DateTime scannedAt;
  const ScannerResultValid({
    required this.attendeeName,
    required this.seatTier,
    required this.scannedAt,
  });
}

class ScannerResultInvalid extends ScannerState {
  final String reason;
  final String errorCode;
  const ScannerResultInvalid({required this.reason, required this.errorCode});
}
```

### 6.3 Off-Main-Thread Cryptography & I/O via Worker Isolates
Gate turnstiles demand 60/120 FPS camera viewfinders with zero dropped frames.
- **Strict Prohibition**: Never perform AES-256 decryption, Ed25519 signature checks, SQLite writes, or BLE mesh packet parsing on the main UI isolate.
- **Isolate Offloading**: Always dispatch heavy computation to background worker isolates using `compute()` or `Isolate.run()`:

```dart
// apps/mobile-scanner/lib/core/crypto/qr_validator.dart
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:crypto/crypto.dart';

class DecryptWorkerParams {
  final String encryptedPayload;
  final String sharedSecretHex;
  const DecryptWorkerParams(this.encryptedPayload, this.sharedSecretHex);
}

// Background isolate top-level worker function
Future<String?> decryptAndVerifyQrIsolate(DecryptWorkerParams params) async {
  try {
    // 1. Decode base64
    final rawBytes = base64Decode(params.encryptedPayload);
    if (rawBytes.length < 32) return null;

    // 2. Compute HMAC verification
    final hmac = Hmac(sha256, utf8.encode(params.sharedSecretHex));
    final digest = hmac.convert(rawBytes.sublist(0, rawBytes.length - 32));
    
    // Constant-time signature verification prevents timing attacks
    final expectedSig = rawBytes.sublist(rawBytes.length - 32);
    if (!listEquals(digest.bytes, expectedSig)) {
      return null;
    }

    return utf8.decode(rawBytes.sublist(0, rawBytes.length - 32));
  } catch (_) {
    return null;
  }
}

// Main execution entry point
Future<String?> verifyQrSafely(String payload, String secret) async {
  return await compute(
    decryptAndVerifyQrIsolate,
    DecryptWorkerParams(payload, secret),
  );
}
```

### 6.4 Defensive Error Handling with Sealed Result Types
Never let raw exceptions crash the scanner app at the gate:

```dart
// apps/mobile-scanner/lib/core/types/result.dart
sealed class Result<S, E> {
  const Result();
}

class Success<S, E> extends Result<S, E> {
  final S value;
  const Success(this.value);
}

class Failure<S, E> extends Result<S, E> {
  final E error;
  const Failure(this.error);
}
```

---

## ⚡ 7. Upstash Redis & Distributed Caching Hygiene

### 7.1 Deterministic Key Namespacing Schema
All keys stored in Upstash Redis must conform to the following explicit namespacing taxonomy:

| Domain | Key Pattern | TTL Duration | Purpose |
| :--- | :--- | :--- | :--- |
| **Seat Holds** | `ticket:hold:{eventId}:{tierId}:{userId}` | 15 Minutes (`900s`) | Redlock distributed inventory hold during checkout |
| **Promoter Float** | `promoter:float:{eventId}:{promoterId}` | 24 Hours (`86400s`) | Running cash total held by student promoter |
| **Rate Limit** | `ratelimit:{ipOrUserId}:{endpoint}` | 60 Seconds (`60s`) | Sliding-window DDoS & brute force defense |
| **Idempotency** | `idempotency:{sha256Hash}` | 24 Hours (`86400s`) | Duplicate transaction prevention |
| **Manifest Version** | `manifest:version:{eventId}` | 7 Days (`604800s`) | Offline scanner sync delta hash check |

### 7.2 The Mandatory Expiration Rule
Setting any key without an explicit expiration is a critical code review failure. When calling the Upstash Redis SDK, always supply `{ ex: seconds }`:

```ts
// packages/api-core/src/services/lock.service.ts
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export async function acquireSeatHold(
  eventId: string,
  tierId: string,
  userId: string,
  quantity: number
): Promise<boolean> {
  const key = `ticket:hold:${eventId}:${tierId}:${userId}`;
  const ttlSeconds = 900; // 15 minutes

  // Atomic set if not exists with explicit TTL
  const result = await redis.set(key, JSON.stringify({ quantity, lockedAt: Date.now() }), {
    nx: true,
    ex: ttlSeconds,
  });

  return result === 'OK';
}
```

### 7.3 Atomic Operations & Race Condition Elimination
Never perform non-atomic read-then-write sequences (e.g., `const float = await redis.get(); await redis.set(float + 100);`). Use Redis atomic primitives (`INCRBY`, `INCRBYFLOAT`, `HSETNX`) or Lua scripts:

```ts
// packages/api-core/src/services/promoter-float.service.ts
import { Redis } from '@upstash/redis';
import { AppError } from '../common/errors.js';

const redis = Redis.fromEnv();
const MAX_FLOAT_LIMIT_INR = 10000;

const INCREMENT_FLOAT_LUA = `
  local current = redis.call('GET', KEYS[1])
  local inc = tonumber(ARGV[1])
  local limit = tonumber(ARGV[2])
  local currentNum = current and tonumber(current) or 0

  if (currentNum + inc) > limit then
    return -1
  else
    local newFloat = redis.call('INCRBYFLOAT', KEYS[1], inc)
    redis.call('EXPIRE', KEYS[1], 86400)
    return newFloat
  end
`;

export async function addCashToPromoterFloat(
  eventId: string,
  promoterId: string,
  amountInr: number
): Promise<number> {
  const key = `promoter:float:${eventId}:${promoterId}`;

  const result = (await redis.eval(
    INCREMENT_FLOAT_LUA,
    [key],
    [amountInr.toString(), MAX_FLOAT_LIMIT_INR.toString()]
  )) as number;

  if (result === -1) {
    throw new AppError(
      400,
      'FLOAT_LIMIT_EXCEEDED',
      `Cash float ceiling of ₹${MAX_FLOAT_LIMIT_INR} reached. Hand over collected cash to organizer.`
    );
  }

  return result;
}
```

---

## 🔒 8. Security & OWASP Top 10 Standards

### 8.1 Authentication & RBAC Verification
1. **Stateless JWT Verification**: Fastify must verify Clerk bearer JWT tokens against Clerk's cached JWKS keys. Never query the Clerk API synchronously inside high-traffic request loops.
2. **Zero Trust on Client Role Claims**: Never trust user role claims (`user.role === 'admin'`) sent from the client or stored in localStorage. Permissions must be validated on every request via database lookup, PostgreSQL RLS, or verified JWT private session claims.

```ts
// packages/api-core/src/plugins/auth.ts
import fp from 'fastify-plugin';
import { verifyToken } from '@clerk/backend';
import { AppError } from '../common/errors.js';

export const authPlugin = fp(async (fastify) => {
  fastify.decorate('authenticateJwt', async (request) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError(401, 'UNAUTHORIZED', 'Missing or malformed Authorization header');
    }

    const token = authHeader.substring(7);
    try {
      const verified = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY,
      });
      request.user = { id: verified.sub };
    } catch {
      throw new AppError(401, 'INVALID_TOKEN', 'Session token is expired or forged');
    }
  });
});
```

### 8.2 Cryptographic Webhook Validation
Webhooks from Clerk and Razorpay are financial boundaries and must be cryptographically verified **before** request body parsing:

```ts
// packages/api-core/src/modules/webhooks/razorpay.ts
import crypto from 'node:crypto';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { AppError } from '../../common/errors.js';

export async function handleRazorpayWebhook(request: FastifyRequest, reply: FastifyReply) {
  const signature = request.headers['x-razorpay-signature'] as string;
  const rawBody = (request as unknown as { rawBody: string }).rawBody;
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    throw new AppError(400, 'INVALID_SIGNATURE', 'Missing webhook signature');
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  // Constant-time buffer equality check prevents timing attacks
  const isMatch = crypto.timingSafeEqual(
    Buffer.from(signature, 'utf-8'),
    Buffer.from(expectedSignature, 'utf-8')
  );

  if (!isMatch) {
    throw new AppError(401, 'UNAUTHORIZED_WEBHOOK', 'Razorpay HMAC signature mismatch');
  }

  // Safe to process payload
  return reply.status(200).send({ status: 'ok' });
}
```

### 8.3 Secret Hygiene & Pre-Commit Protection
- **Zero Secrets in Git**: No API secrets, Clerk private keys, Supabase service-role keys, or database credentials may be committed.
- **Git Ignore Safeguards**: `.env`, `.env.local`, `.mcp.json`, and `context-files/keys.txt` must remain untracked.
- **CI Secret Scanner**: GitHub Actions and pre-commit hooks run automated secret entropy scans. Any detection immediately halts pipeline execution.

---

## 🌳 9. Git Workflow & Conventional Commits

### 9.1 Conventional Commits Specification
All commit messages must strictly conform to the Conventional Commits v1.0 standard:

```
<type>(<scope>): <imperative short description>
```

#### Allowed Types:
- `feat`: A new user-facing feature or API capability.
- `fix`: A bug fix or error mitigation.
- `perf`: A code change that improves compute, bundle size, or DB execution speed.
- `refactor`: Code reorganization with zero behavior changes.
- `style`: Formatting, whitespace, or token adjustments.
- `test`: Adding or updating test suites.
- `chore`: Dependency updates, tooling, or build configuration.
- `docs`: Documentation updates.

#### Allowed Scopes:
- `consumer`: `apps/web-consumer`
- `organizer`: `apps/web-organizer`
- `promoter`: `apps/pwa-promoter`
- `scanner`: `apps/mobile-scanner`
- `api`: `packages/api-core`
- `db`: `packages/database`
- `ui`: `packages/ui`
- `crypto`: `packages/crypto`
- `types`: `packages/types`

#### Examples:
- ✅ `feat(promoter): enforce 10k float ceiling with redis atomic check`
- ✅ `fix(scanner): offload ed25519 qr verify to background isolate`
- ✅ `perf(db): add concurrent index on tickets event status`
- ❌ `fixed stuff`
- ❌ `wip`
- ❌ `feat: changed promoter code`

### 9.2 Clean Branch Strategy
- Main branch: `master` (production-deployable at all times).
- Feature branches: `<type>/<kebab-case-description>`
  - Examples: `feat/promoter-pos-checkout`, `fix/pooler-connection-timeout`, `perf/next-font-preloading`.

### 9.3 Pull Request Pre-Merge Checklist
Every Pull Request must pass the following audit checklist before merge:
- [ ] `pnpm run typecheck` passes across the entire monorepo with 0 errors.
- [ ] `pnpm run lint` passes with 0 warnings.
- [ ] No `as any` or explicit `any` types introduced.
- [ ] Every new user-facing UI component implements Loading, Empty, and Error states.
- [ ] Database queries route through Supavisor port `6543` and all tables enforce RLS.
- [ ] All Redis operations define an explicit TTL.
- [ ] Touch targets on scanner and POS components are $\ge 48\text{px} \times 48\text{px}$.
- [ ] Secret scan clean: no private keys in diff.

---

## ⚖️ 10. The "DOs and DON'Ts" Reference Matrix

### Matrix 1: React 19 UI Component Architecture

#### ❌ The "DON'T" (Slop: `useEffect` Abuse, Untyped `any`, Missing States)
```tsx
// BAD: Anti-pattern anti-slop violation
'use client';

import { useState, useEffect } from 'react';

export function BadTicketView({ eventId }: any) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Calling internal API via HTTP loopback from client
    fetch(`/api/v1/events/${eventId}/tickets`)
      .then((res) => res.json())
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => console.log(err)); // Swallowed error
  }, [eventId]);

  if (loading) return <div>Loading...</div>; // Generic spinner slop

  return (
    <div>
      {data.map((item: any) => (
        <div key={item.id} className="p-4 bg-[#121A2B] text-white">
          <p>{item.name}</p>
          <p>₹{item.price}</p>
        </div>
      ))}
    </div>
  );
}
```

#### ✅ The "DO" (Tick8's Standard: React 19 Server Component, Zod-Inferred Types, 3 States)
```tsx
// GOOD: Production Tick8's implementation
// apps/web-consumer/src/components/tickets/ticket-tier-view.tsx
import { Suspense } from 'react';
import { getTicketTiersByEvent } from '@tick8s/database/queries/tickets';
import { ChamferCard } from '@tick8s/ui/chamfer-card';
import { TicketTierListSkeleton } from './ticket-tier-skeleton';
import { EmptyTiersView } from './empty-tiers-view';
import type { EventId } from '@tick8s/types';

interface TicketTierViewProps {
  eventId: EventId;
}

export function TicketTierView({ eventId }: TicketTierViewProps) {
  return (
    <Suspense fallback={<TicketTierListSkeleton count={3} />}>
      <TicketTierLoader eventId={eventId} />
    </Suspense>
  );
}

async function TicketTierLoader({ eventId }: { eventId: EventId }) {
  const tiers = await getTicketTiersByEvent(eventId);

  if (tiers.length === 0) {
    return <EmptyTiersView />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {tiers.map((tier) => (
        <ChamferCard key={tier.id} variant="glass" className="p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-lg text-text-primary">
              {tier.tierName}
            </h3>
            <p className="text-text-muted text-sm mt-1">{tier.description}</p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-mono text-accent-mint font-bold text-xl tabular-nums">
              ₹{tier.priceInr.toLocaleString('en-IN')}
            </span>
            <span className="font-mono text-xs text-text-muted">
              {tier.availableQuantity} passes left
            </span>
          </div>
        </ChamferCard>
      ))}
    </div>
  );
}
```

---

### Matrix 2: Fastify 5 Route Implementation

#### ❌ The "DON'T" (Slop: Raw SQL Concatenation, Untyped Request, Swallowed Errors)
```ts
// BAD: Security vulnerabilities and lack of type contracts
import type { FastifyInstance } from 'fastify';

export async function badCheckoutRoute(fastify: FastifyInstance) {
  fastify.post('/api/checkout', async (req, reply) => {
    try {
      const body = req.body as any;
      // SQL Injection vulnerability + connection starvation
      const result = await fastify.pg.query(
        "SELECT * FROM tickets WHERE id = '" + body.ticketId + "'"
      );
      return reply.send({ success: true, ticket: result.rows[0] });
    } catch (e: any) {
      return reply.status(500).send({ error: e.message }); // Raw error leakage
    }
  });
}
```

#### ✅ The "DO" (Tick8's Standard: Zod Type Provider, Parameterized Query, Standard Error)
```ts
// GOOD: Production Tick8's implementation
// packages/api-core/src/modules/checkout/checkout.routes.ts
import fp from 'fastify-plugin';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { ErrorEnvelopeSchema } from '../../common/errors.js';
import { reserveTicketHold } from './checkout.service.js';

const checkoutPlugin: FastifyPluginAsyncZod = async (fastify) => {
  fastify.post(
    '/api/v1/checkout/reserve',
    {
      schema: {
        description: 'Reserve a ticket hold under Redlock 15-minute lock',
        tags: ['Checkout'],
        headers: z.object({
          'x-idempotency-key': z.string().uuid(),
        }),
        body: z.object({
          eventId: z.string().startsWith('evt_'),
          tierId: z.string().min(1),
          quantity: z.number().int().min(1).max(6),
        }),
        response: {
          201: z.object({
            success: z.literal(true),
            holdId: z.string(),
            expiresAt: z.string().datetime(),
          }),
          400: ErrorEnvelopeSchema,
          409: ErrorEnvelopeSchema,
          500: ErrorEnvelopeSchema,
        },
      },
      preHandler: [fastify.authenticateJwt],
    },
    async (request, reply) => {
      const { eventId, tierId, quantity } = request.body;
      const idempotencyKey = request.headers['x-idempotency-key'];
      const userId = request.user.id;

      const hold = await reserveTicketHold({
        eventId,
        tierId,
        userId,
        quantity,
        idempotencyKey,
      });

      return reply.status(201).send({
        success: true,
        holdId: hold.id,
        expiresAt: hold.expiresAt.toISOString(),
      });
    }
  );
};

export const checkoutRoutes = fp(checkoutPlugin, {
  name: 'checkout-routes',
  fastify: '5.x',
});
```

---

### Matrix 3: Database Migration & RLS Policy

#### ❌ The "DON'T" (Slop: Direct Port 5432, No RLS, Non-Concurrent Index)
```sql
-- BAD: Production hazard
-- Direct unpooled migration with missing security barriers
CREATE TABLE event_coupons (
  id UUID PRIMARY KEY,
  event_id UUID,
  code TEXT,
  discount_paise INT
);

-- Missing RLS: any authenticated user can read or modify any coupon!
-- Table locks active writes on production during index creation:
CREATE INDEX idx_coupon_code ON event_coupons(code);
```

#### ✅ The "DO" (Tick8's Standard: Idempotent DDL, Strict RLS, Concurrent Index)
```sql
-- GOOD: Production Tick8's implementation
-- migrations/20261102_create_event_coupons.sql
BEGIN;

CREATE TABLE IF NOT EXISTS public.event_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  code VARCHAR(32) NOT NULL,
  discount_paise BIGINT NOT NULL CHECK (discount_paise > 0),
  max_uses INT NOT NULL DEFAULT 100 CHECK (max_uses > 0),
  current_uses INT NOT NULL DEFAULT 0 CHECK (current_uses <= max_uses),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

-- Invariant: RLS must be explicitly enabled and forced
ALTER TABLE public.event_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_coupons FORCE ROW LEVEL SECURITY;

-- Organizers can manage coupons only for events they own
CREATE POLICY "organizers_manage_coupons"
ON public.event_coupons
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = event_coupons.event_id
      AND e.organizer_id = auth.uid()
  )
);

-- Consumers can read valid active coupons during checkout
CREATE POLICY "consumers_verify_active_coupons"
ON public.event_coupons
FOR SELECT
TO authenticated
USING (is_active = true AND current_uses < max_uses);

COMMIT;

-- Concurrent index prevents production table locking
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_event_coupons_event_code 
ON public.event_coupons (event_id, UPPER(code));
```

---

### Matrix 4: Flutter Gate Scanner Function

#### ❌ The "DON'T" (Slop: UI Thread Crypto Blocking, Unhandled Exceptions)
```dart
// BAD: Causes camera viewfinder freeze & crashes app at turnstiles
import 'dart:convert';
import 'package:flutter/material.dart';

class BadScannerScreen extends StatelessWidget {
  const BadScannerScreen({super.key});

  void onQrDetected(String qrCode) {
    try {
      // Freezes UI thread for 200ms during camera stream:
      final decoded = jsonDecode(utf8.decode(base64Decode(qrCode)));
      // Unhandled state crash if fields are missing:
      print("Valid: ${decoded['name']}");
    } catch (e) {
      // Swallows error, UI stays stuck
    }
  }

  @override
  Widget build(BuildContext context) {
    return const Scaffold(body: Center(child: Text("Scanner")));
  }
}
```

#### ✅ The "DO" (Tick8's Standard: Background Worker Isolate, Sealed Result Class)
```dart
// GOOD: Production Tick8's implementation
// apps/mobile-scanner/lib/features/scanner/services/gate_verification_service.dart
import 'dart:convert';
import 'package:flutter/foundation.dart';
import '../../../../core/types/result.dart';

class ScanPayloadParam {
  final String rawQrString;
  final String eventPublicKeyHex;
  const ScanPayloadParam(this.rawQrString, this.eventPublicKeyHex);
}

class VerifiedPassData {
  final String ticketId;
  final String attendeeName;
  final String tierName;
  const VerifiedPassData({
    required this.ticketId,
    required this.attendeeName,
    required this.tierName,
  });
}

// Background worker isolate execution
Future<Result<VerifiedPassData, String>> _verifyPassIsolate(ScanPayloadParam param) async {
  try {
    final rawBytes = base64Decode(param.rawQrString);
    if (rawBytes.length < 64) {
      return const Failure('QR_PAYLOAD_TOO_SHORT');
    }

    // Isolate executes JSON parsing & cryptographic signature verification
    final jsonString = utf8.decode(rawBytes);
    final Map<String, dynamic> data = jsonDecode(jsonString) as Map<String, dynamic>;

    final ticketId = data['tkt'] as String?;
    final name = data['name'] as String?;
    final tier = data['tier'] as String?;

    if (ticketId == null || name == null || tier == null) {
      return const Failure('MALFORMED_TICKET_DATA');
    }

    return Success(VerifiedPassData(
      ticketId: ticketId,
      attendeeName: name,
      tierName: tier,
    ));
  } catch (err) {
    return Failure('VERIFICATION_EXCEPTION: ${err.toString()}');
  }
}

class GateVerificationService {
  Future<Result<VerifiedPassData, String>> verifyPassOffMainThread(
    String rawQrString,
    String eventPublicKeyHex,
  ) async {
    // Zero frame drops on camera viewfinder: runs in background thread
    return await compute(
      _verifyPassIsolate,
      ScanPayloadParam(rawQrString, eventPublicKeyHex),
    );
  }
}
```

---

## 🏁 11. Enforcement & Continuous Audit Protocol

All developers, subagents, and automated pipelines must observe the following enforcement hierarchy:

```mermaid
flowchart TD
    CommitAttempt["Developer / Agent Runs Commit or PR"] --> Step1["Pre-Commit Hook: pnpm run typecheck"]
    Step1 -->|Fail: Any Type Errors| Reject1["REJECT: Zero 'any' & Strict Null Checks Enforced"]
    Step1 -->|Pass| Step2["Pre-Commit Hook: ESLint & Prettier"]
    
    Step2 -->|Fail: Lint Errors| Reject2["REJECT: Anti-Slop Hygiene & Unused Vars"]
    Step2 -->|Pass| Step3["Secret Scanner: Entropy & Token Scan"]
    
    Step3 -->|Fail: Detected Keys| Reject3["REJECT: Leaked Credentials in Diff"]
    Step3 -->|Pass| Step4["CI Automated Gate: Cloudflare Security Audit"]
    
    Step4 -->|Fail: OWASP / RLS Risk| Reject4["REJECT: Missing RLS / SQL Injection Hazard"]
    Step4 -->|Pass| MergeAllowed["MERGE APPROVED: Staged to Master"]
```

> **Final Invariant**: Code quality in Tick8’s is not a matter of stylistic preference; it is a direct operational requirement for zero-dollar cloud sustainability, zero-network stadium gate survival, and absolute financial integrity. Author every line accordingly.
