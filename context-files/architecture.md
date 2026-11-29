# 🏛️ Tick8’s™ Master Technical Architecture Blueprint
**Document Classification:** Production-Grade Systems Architecture, Cryptographic Security & Distributed Topology Specification  
**Version:** 3.1.0 (Production Release — Late 2026 Engine Standard)  
**Author:** Chief Software Architect, Principal Distributed Systems Engineer & Lead Cryptographic Security Auditor  
**Workspace Root:** `c:\Users\AARAV SONI\Documents\Tick8s\architecture.md`  
**Target Environments:** Vercel Edge Network, Render Web Services, Supabase PostgreSQL 17 (Mumbai `ap-south-1`), Upstash Serverless Redis & QStash, Android Native BLE Mesh (Flutter 3.29) *(Note: Oracle Cloud Always Free & any VPS hosting are strictly EXCLUDED — requires a credit card that the developer does not have)*  

---

## 1. High-Level System Architecture & C4 Model

Tick8’s™ is an edge-resilient, distributed hybrid ticketing engine and comprehensive Event Management Operating System built specifically to withstand the harsh infrastructural realities of Tier-2 and Tier-3 Indian regional ecosystems (Sasaram, Dehri-on-Sone, Gaya, Patna, Varanasi, Kota).

The system decouples high-throughput cloud operations (online flash ticket drops, UPI payment routing, organizational project planning) from physical venue ingress perimeters, where 3,000 to 10,000 attendees routinely overwhelm local cellular towers, reducing network throughput to 0 kbps.

### 1.1 C4 Context Diagram (System Ingress & External Rails)

The following C4 Context diagram illustrates how human actors, third-party infrastructure rails, and core platform boundaries interact across online and offline operating modes:

```mermaid
graph TD
    subgraph HumanActors["Human Actors & Physical Operators"]
        Student["Student / Attendee<br/>(Smartphone / WhatsApp)"]
        Promoter["Campus Promoter / POS Ambassador<br/>(Android Mobile PWA)"]
        Organizer["Event Host / Core Organizer<br/>(Desktop Command Center)"]
        Bouncer["Gate Bouncer / Security Crew<br/>(Rugged Android Handheld)"]
    end

    subgraph ThirdPartyRails["External Financial & Cloud Rails"]
        Razorpay["Razorpay Route & UPI<br/>(Automated 2-3% Split Settlement)"]
        Clerk["Clerk Serverless Identity<br/>(Phone SMS/WhatsApp OTP & JWKS)"]
        MetaGraph["WhatsApp Cloud API / Meta<br/>(Direct Pass Dispatch & Bot Engine)"]
        QStash["Upstash QStash v2<br/>(Serverless HTTP Cron Keepalive)"]
    end

    subgraph Tick8sPlatform["Tick8's™ Core Platform Boundary"]
        EdgePWA["Client Applications Layer<br/>(Next.js 16 + React 19 on Vercel Edge)"]
        ApiEngine["Fastify 5 API Engine<br/>(Node.js 24 LTS on Render Free Web Service)"]
        DistributedCache["Upstash Serverless Redis<br/>(Redlock Holds, Float Counters, Rate Limiting)"]
        PrimaryDB["Supabase Managed PostgreSQL 17<br/>(RLS, Supavisor Pooler Port 6543, FTS/pg_trgm, Mumbai)"]
        ZeroCardServices["Card-Free Edge & Browser Services<br/>(Client Canvas Transcode, GitHub Actions Backups)"]
        OfflineMesh["Zero-Network Gate Perimeter<br/>(Flutter 3.29, AES-256 SQLite, BLE Gossip Mesh)"]
    end

    %% Human Interactions
    Student -->|"Browses & Purchases Passes (UPI / Cash)"| EdgePWA
    Promoter -->|"Collects Cash & Issues Instant Passes"| EdgePWA
    Organizer -->|"Manages 248-Task OS, Tiers & Float Payouts"| EdgePWA
    Bouncer -->|"Validates Passes in Zero-Internet Perimeter"| OfflineMesh

    %% Client to API
    EdgePWA -->|"HTTPS / WSS / Clerk Bearer JWT"| ApiEngine

    %% Identity & Third-Party
    Student -.->|"Phone OTP Verification"| Clerk
    Clerk -->|"Svix Webhook Sync (user.created)"| ApiEngine
    EdgePWA -->|"Direct UPI Intent Launch"| Razorpay
    Razorpay -->|"HMAC-Signed Webhooks (payment.captured)"| ApiEngine
    ApiEngine -->|"Dispatches PDF/Dynamic Passes"| MetaGraph
    QStash -->|"HTTP GET Keepalive Ping (Every 10 mins)"| ApiEngine

    %% Core Data Flows
    ApiEngine -->|"Distributed Locks & Rate Limits"| DistributedCache
    ApiEngine -->|"Transaction Pooled SQL & Search (Port 6543)"| PrimaryDB
    EdgePWA -->|"Client Canvas Resized Media / Storage"| PrimaryDB
    ApiEngine -->|"Generates AES-256 Manifest Blob"| OfflineMesh
    OfflineMesh -.->|"Post-Event Batch Sync Reconcile"| ApiEngine
```

---

### 1.2 C4 Container Diagram (Subsystem Boundaries & Protocols)

The Tick8’s platform decomposes into discrete, loosely coupled runtime containers optimized to operate at **$0.00 cloud runtime cost** without sacrificing horizontal scalability, ACID transactional integrity, or zero-network resilience:

```mermaid
graph TB
    subgraph Clients["Frontend Clients & Mobile Runtimes"]
        WebConsumer["web-consumer<br/>(Next.js 16, React 19, Turbopack)<br/>Vercel Edge Network (bom1)"]
        WebOrganizer["web-organizer<br/>(Next.js 16, React 19, Zustand 5)<br/>248-Task Kanban OS & Live Odometer"]
        PwaPromoter["pwa-promoter<br/>(Next.js 16 PWA, Offline Ledger)<br/>Rapid Cash POS Issuance (<10s)"]
        MobileScanner["mobile-scanner<br/>(Flutter 3.29 + Dart Native)<br/>SQLCipher AES-256 + BLE 5.0 Mesh"]
    end

    subgraph IngressGateway["Edge Routing & API Ingress"]
        VercelCDN["Vercel Global Edge CDN<br/>TLS 1.3 Termination, Sub-50ms SSR"]
        RenderRouter["Render Reverse Proxy<br/>HTTPS/WSS Port Forwarding"]
    end

    subgraph CoreBackend["Backend API Services (Node.js 24 LTS)"]
        FastifyServer["api-core Microservice (Fastify 5)<br/>512MB RAM / Shared vCPU (Render Free Tier)"]
        
        subgraph InternalModules["Fastify Internal Micro-Engines"]
            AuthModule["Clerk JWKS Validator & RBAC Middleware"]
            InventoryModule["Inventory Reservation & Redlock Engine"]
            PosModule["Promoter Escrow & Float Ledger Engine"]
            ManifestModule["Manifest Compressor & AES-256 Cipher"]
            KeepaliveModule["Anti-Sleep Health Route (/api/v1/health)"]
        end
    end

    subgraph PersistenceAndCache["Cloud State, Cache & Card-Free Storage"]
        UpstashRedis["Upstash Serverless Redis<br/>10,000 cmds/day Free Tier<br/>• 15-min Seat Locks<br/>• Promoter Daily Floats<br/>• Sliding-Window Rate Limiter"]
        
        Supavisor["Supavisor Transaction Pooler<br/>Port 6543 (Max 10 Pool Size)"]
        
        SupabasePostgres["Supabase PostgreSQL 17<br/>ap-south-1 (Mumbai)<br/>500MB Free Tier, pgvector, PostGIS<br/>Row-Level Security (RLS) Active<br/>Full-Text Search (tsvector + pg_trgm)"]
    end

    subgraph GateMeshCluster["Physical Gate Mesh Cluster (Zero-Internet Venue Perimeter)"]
        MasterGate["Gate 1 Scanner (Leader)<br/>Encrypted SQLite Manifest<br/>BLE 5.0 Advertiser"]
        PeerGateA["Gate 2 Scanner (Follower)<br/>Local SQLite Manifest<br/>BLE 5.0 Observer"]
        PeerGateB["Gate 3 Scanner (Follower)<br/>Local SQLite Manifest<br/>BLE 5.0 Observer"]
    end

    %% Network Routes
    WebConsumer -->|"HTTPS / WSS"| VercelCDN
    WebOrganizer -->|"HTTPS / WSS"| VercelCDN
    PwaPromoter -->|"HTTPS / Offline IndexedDB"| VercelCDN
    VercelCDN -->|"Reverse Proxy API Calls"| RenderRouter
    RenderRouter -->|"HTTP/2"| FastifyServer

    FastifyServer --> AuthModule
    FastifyServer --> InventoryModule
    FastifyServer --> PosModule
    FastifyServer --> ManifestModule
    FastifyServer --> KeepaliveModule

    InventoryModule -->|"Stateless REST (TCP/HTTP)"| UpstashRedis
    PosModule -->|"Atomic Float Check"| UpstashRedis
    InventoryModule -->|"ACID SQL Transactions"| Supavisor
    PosModule -->|"Double-Entry Escrow Inserts"| Supavisor
    Supavisor -->|"Port 5432 Internal Bus"| SupabasePostgres

    ManifestModule -->|"Pre-Download Encrypted Blob (<3MB)"| MobileScanner
    MobileScanner --> MasterGate
    MasterGate <-->|"P2P BLE 5.0 Gossip Mesh (<150ms)"| PeerGateA
    MasterGate <-->|"P2P BLE 5.0 Gossip Mesh (<150ms)"| PeerGateB
    PeerGateA <-->|"P2P BLE 5.0 Gossip Mesh (<150ms)"| PeerGateB
```

---

### 1.3 Network Boundaries, Protocols & Latency Budgets

| Network Boundary | Physical Route / Medium | Transport Protocol | Authentication / Security | Target P95 Latency | Free-Tier Quota / Constraint |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Consumer PWA → Edge** | Internet (4G / 5G / Broadband) | HTTPS (TLS 1.3) / HTTP/3 | Public / Clerk Session JWT | `<45ms` (Mumbai Edge) | Unlimited edge requests within Vercel fair use. |
| **Organizer OS → Fastify** | Internet (Broadband / 4G) | WSS (WebSockets) + HTTPS | Clerk Bearer JWT (JWKS verified) | `<90ms` (Render Singapore/Frankfurt) | 512MB RAM ceiling on Render Web Service. |
| **Fastify → Upstash Redis** | Cloud Backbone (REST over HTTPS) | HTTP/1.1 REST (Stateless) | Bearer Token (`UPSTASH_REDIS_REST_TOKEN`) | `<18ms` (Mumbai Region) | Strictly 10,000 commands/day free allowance. |
| **Fastify → Supabase** | Cloud Backbone (Encrypted TCP) | PostgreSQL Protocol via Pooler | SCRAM-SHA-256 on Port `6543` | `<12ms` (`ap-south-1` Mumbai) | Max 20-30 physical pooler connections. |
| **Fastify → Search Engine** | Direct PostgreSQL Connection | SQL via Supavisor (Port `6543`) | SCRAM-SHA-256 | `<12ms` (`ap-south-1` Mumbai) | Replaces Oracle VPS Typesense with Supabase Full-Text Search (tsvector + pg_trgm). Zero credit card required. |
| **Fastify → Media / Backups** | Zero-VPS Client / CI Pipeline | HTTPS / REST | Supabase Service Key / GitHub Actions GPG | `<40ms` | Banners resized in browser canvas; backups via GitHub Actions cron. Strictly NO Oracle Cloud/VPS (no credit card). |
| **Gate Scanners (Inter-Gate)** | Physical Radio (Air Interface) | BLE 5.0 Advertising / Nearby P2P | Local AES-256-GCM + Lamport Clocks | `<150ms` (Within 80m radio perimeter) | Zero cellular data, zero SIM card, 0 kbps requirement. |

---

## 2. Monorepo Topology & Package Boundaries

Tick8’s uses a strictly isolated **Turborepo v2.11+** monorepo managed via **pnpm v12+**. Code sharing is enforced using directional, layered boundaries that prevent circular dependency graphs.

### 2.1 Workspace Directory Tree Mapping

```
c:\Users\AARAV SONI\Documents\Tick8s\
├── .agents/                        # 242 Specialized Agent Skills & Protocols
├── .github/
│   └── workflows/
│       ├── keepalive-cron.yml      # Render anti-sleep backup cron
│       └── security-audit.yml      # Cloudflare & CodeGuard audit pipeline
├── apps/
│   ├── web-consumer/               # Next.js 16 (React 19) Consumer PWA
│   │   ├── app/                    # App Router routes (browse, checkout, pass wallet)
│   │   │   ├── (auth)/             # Clerk phone SMS OTP login routes
│   │   │   ├── (discovery)/        # Geospatial event catalog & district filters (Context/Homepage/)
│   │   │   ├── event/[slug]/       # Dynamic event details, tiers & group rules
│   │   │   ├── checkout/[orderId]/ # Razorpay UPI intent & status polling
│   │   │   └── tickets/[ticketId]/ # Dynamic RFC 6238 TOTP QR & animated watermark
│   │   ├── components/             # Cyber-hyperlocal UI (Navbar, Subnav, 3D Coverflow, Explore 3D grid, Artists carousel, Footer)
│   │   ├── hooks/                  # Zustand client stores & offline IndexedDB cache
│   │   ├── public/                 # Manifest, service worker, brand assets
│   │   │   └── assets/homepage/    # Asset drop directory for user (hero banners, 3D icons, artist photos)
│   │   ├── package.json            # @tick8s/web-consumer
│   │   └── next.config.ts          # Turbopack, headers, Vercel edge runtime config
│   │
│   ├── web-organizer/              # Next.js 16 (React 19) Command Center
│   │   ├── app/
│   │   │   ├── studio/             # 8-Step Event Creation & Tier Engine
│   │   │   ├── kanban/             # 248-Task Departmental Workstream OS
│   │   │   ├── odometer/           # Real-time WebSocket revenue & admission counters
│   │   │   ├── promoters/          # Cash float escrow audit & OTP settlement portal
│   │   │   └── scanners/           # Gate bouncer provisioning & 4-digit PIN setup
│   │   ├── package.json            # @tick8s/web-organizer
│   │   └── next.config.ts
│   │
│   ├── pwa-promoter/               # Next.js 16 / Vite PWA Mobile POS Terminal
│   │   ├── src/
│   │   │   ├── routes/             # Rapid cash checkout (<10s issuance)
│   │   │   ├── state/              # Local daily float counter & sync status
│   │   │   └── components/         # High-contrast outdoor daylight-optimized UI
│   │   ├── package.json            # @tick8s/pwa-promoter
│   │   └── vite.config.ts
│   │
│   └── mobile-scanner/             # Flutter 3.29 + Dart Native Cipher Engine
│       ├── lib/
│       │   ├── core/               # AES-256 SQLCipher decryptor & manifest loader
│       │   ├── mesh/               # Google Nearby Connections BLE 5.0 Gossip driver
│       │   ├── crypto/             # RFC 6238 TOTP validator & HMAC comparator
│       │   ├── ui/                 # Ultra-high contrast bouncer camera & HUD
│       │   └── main.dart           # App bootstrap with SQLite offline migration
│       └── pubspec.yaml            # sqflite, nearby_connections, crypto, flutter_nfc_kit
│
├── packages/
│   ├── api-core/                   # Fastify 5 + TypeScript Microservices
│   │   ├── src/
│   │   │   ├── plugins/            # Clerk auth, Upstash Redis, Supavisor pooler
│   │   │   ├── routes/             # Versioned REST endpoints (/api/v1/*)
│   │   │   │   ├── orders.ts       # Razorpay intent & Redlock seat holds
│   │   │   │   ├── webhooks.ts     # Razorpay HMAC & Clerk Svix signature handlers
│   │   │   │   ├── promoter-pos.ts # Atomic float checks & OTP settlement handshake
│   │   │   │   ├── gate-manifest.ts# Compressed AES-256 SQLite blob builder
│   │   │   │   └── health.ts       # Zero-allocation Render keepalive route
│   │   │   ├── services/           # Business logic, WhatsApp bot, SMS dispatch
│   │   │   └── server.ts           # Fastify listener on port 8000
│   │   ├── package.json            # @tick8s/api-core
│   │   └── tsconfig.json
│   │
│   ├── database/                   # PostgreSQL 17 Client, Migrations & DDL
│   │   ├── migrations/             # Sequential SQL migration files
│   │   ├── schemas/                # Kysely / Drizzle relational schema definitions
│   │   ├── rls-policies.sql        # Row-Level Security tenant isolation policies
│   │   ├── seed.sql                # Sasaram Genesis Fest pilot seed data
│   │   ├── client.ts               # Supavisor transaction pooler client (port 6543)
│   │   └── package.json            # @tick8s/database
│   │
│   ├── crypto/                     # Core Cryptographic Primitives
│   │   ├── src/
│   │   │   ├── totp.ts             # RFC 6238 15s rotating dynamic TOTP generator
│   │   │   ├── signatures.ts       # HMAC-SHA256 digital signature signing & verification
│   │   │   ├── manifest-cipher.ts  # AES-256-GCM SQLite database encryption/decryption
│   │   │   └── packet-codec.ts     # Compact 16-byte BLE binary gossip packet codec
│   │   ├── package.json            # @tick8s/crypto
│   │   └── tsconfig.json
│   │
│   ├── ui/                         # Cyber-Hyperlocal Design System Components
│   │   ├── src/
│   │   │   ├── tokens.css          # Tailwind v4 @theme, Electric Mint (#00FFA3), Obsidian
│   │   │   ├── chamfered-card.tsx  # 45-degree ticket stub polygon geometry
│   │   │   ├── glass-panel.tsx     # Backdrop blur surface primitives
│   │   │   └── odometer-dial.tsx   # Hardware-accelerated revenue & check-in dials
│   │   ├── package.json            # @tick8s/ui
│   │   └── tsconfig.json
│   │
│   └── types/                      # Shared Interfaces, Contracts & Zod Schemas
│       ├── src/
│       │   ├── models.ts           # Core entity types (User, Event, Tier, Ticket, Task)
│       │   ├── api-contracts.ts    # Request/Response DTOs for /api/v1/
│       │   ├── gossip.ts           # BLE packet binary definitions & Lamport clock types
│       │   └── zod-schemas.ts      # Compile-time & runtime validation schemas
│       ├── package.json            # @tick8s/types
│       └── tsconfig.json
│
├── package.json                    # Monorepo root package definition
├── pnpm-workspace.yaml             # Workspace package inclusions
├── turbo.json                      # Turborepo task pipeline & cache declarations
├── AGENTS.md                       # Master AI Operating System instructions
├── GEMINI.md                       # Antigravity operational directives
└── architecture.md                 # Authoritative Production Architecture Blueprint
```

---

### 2.2 Package Boundaries & Module Dependency Graph

Circular dependencies are systematically banned by enforcing a strict **Hierarchical Layering Invariant**:

```mermaid
graph TD
    subgraph Layer0["Layer 0: Pure Contracts (No Dependencies)"]
        PkgTypes["@tick8s/types<br/>• TypeScript Interfaces<br/>• Zod 4 Schemas<br/>• Protocol Enums"]
    end

    subgraph Layer1["Layer 1: Foundations & Utilities"]
        PkgCrypto["@tick8s/crypto<br/>• RFC 6238 TOTP<br/>• HMAC-SHA256<br/>• AES-256 SQLite Cipher"]
        PkgUI["@tick8s/ui<br/>• Tailwind v4 Tokens<br/>• Chamfered Primitives<br/>• Glassmorphic Stubs"]
    end

    subgraph Layer2["Layer 2: Data Access & Infrastructure"]
        PkgDatabase["@tick8s/database<br/>• Supavisor Pooler Client<br/>• Kysely Query Builder<br/>• RLS Policy Scripts"]
    end

    subgraph Layer3["Layer 3: Core API Microservices"]
        PkgApiCore["@tick8s/api-core<br/>• Fastify 5 Engine<br/>• Route Handlers<br/>• Clerk & Razorpay Plugins"]
    end

    subgraph Layer4["Layer 4: User Applications"]
        AppConsumer["@tick8s/web-consumer"]
        AppOrganizer["@tick8s/web-organizer"]
        AppPromoter["@tick8s/pwa-promoter"]
        AppScanner["@tick8s/mobile-scanner"]
    end

    %% Dependency Arrows (Strictly Downward)
    PkgCrypto --> PkgTypes
    PkgUI --> PkgTypes
    PkgDatabase --> PkgTypes
    PkgDatabase --> PkgCrypto

    PkgApiCore --> PkgTypes
    PkgApiCore --> PkgCrypto
    PkgApiCore --> PkgDatabase

    AppConsumer --> PkgTypes
    AppConsumer --> PkgUI
    AppOrganizer --> PkgTypes
    AppOrganizer --> PkgUI
    AppPromoter --> PkgTypes
    AppPromoter --> PkgUI
    AppScanner --> PkgTypes
    AppScanner --> PkgCrypto
```

### 2.3 Integration of Harvested Open-Source GitHub Repositories

To bypass ~590+ hours of complex distributed systems, time-step math, and radio state-machine engineering, Tick8’s formally incorporates the battle-tested, permissive (MIT / Apache-2.0 / BSD) open-source GitHub repositories cataloged in [`HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md):

| Subsystem | Harvested GitHub Repository | Target Monorepo Location | Architectural Responsibility |
| :--- | :--- | :--- | :--- |
| **1. 248-Task Kanban OS** | [`Atlassian/pragmatic-drag-and-drop`](https://github.com/atlassian/pragmatic-drag-and-drop) + [`clauderic/dnd-kit`](https://github.com/clauderic/dnd-kit) | `apps/web-organizer`, `packages/ui` | Headless, zero-CSS drag-and-drop mechanics styled with custom `#00FFA3` chamfered glass tokens. |
| **2. Seat Hold & Lock Engine** | [`mike-marcacci/node-redlock`](https://github.com/mike-marcacci/node-redlock) + [`taskforcesh/bullmq`](https://github.com/taskforcesh/bullmq) | `packages/api-core` | High-concurrency Redis `Redlock` distributed capacity holds with 10–15 min BullMQ automatic restock workers. |
| **3. Cash Float & Double-Entry** | [`tigerbeetle/tigerbeetle`](https://github.com/tigerbeetle/tigerbeetle) (Ledger Architecture) | `packages/database` | Financial transfer double-entry SQL ledger model enforcing ₹10k promoter daily floats with zero arithmetic drift. |
| **4. 15s Dynamic TOTP Pass** | [`hectorm/otpauth`](https://github.com/hectorm/otpauth) | `packages/crypto` | Mathematical RFC 6238 TOTP generator with moving watermarks and scanner grace-window validation ($S_0, S_{-1}$). |
| **5. Zero-Net Gate BLE Mesh** | [`Gimly/flutter-nearby-connections`](https://github.com/Gimly/flutter-nearby-connections) + [`juliansteenbakker/mobile_scanner`](https://github.com/juliansteenbakker/mobile_scanner) | `apps/mobile-scanner` | P2P Bluetooth LE 5.0 and Wi-Fi Direct gossip synchronization across bouncers within 80m radio perimeter. |
| **6. UPI QR & Webhooks** | [`razorpay/razorpay-node`](https://github.com/razorpay/razorpay-node) + [`soldair/node-qrcode`](https://github.com/soldair/node-qrcode) | `packages/api-core`, `apps/pwa-promoter` | Fastify HMAC-SHA256 signature verification & client-side high-contrast canvas UPI QR generator (`upi://pay?pa=...`). |
| **7. 1-Click Police NOC PDF** | [`diegomura/react-pdf`](https://github.com/diegomura/react-pdf) | `packages/api-core` | Low-memory (<40MB) streaming PDF generation for legal SDO NOC letters & GST tax invoices on Render's 512MB RAM tier. |
| **8. In-Memory Edge Search** | [`oramasearch/orama`](https://github.com/oramasearch/orama) | `apps/web-consumer` | In-memory, typo-tolerant search engine running in browser/edge (<1ms) without any database or VPS cost. |
| **9. Multi-Ratio Banner Cropper**| [`DominicTobias/react-image-crop`](https://github.com/DominicTobias/react-image-crop) + [`Donaldcwl/browser-image-compression`](https://github.com/Donaldcwl/browser-image-compression) | `apps/web-organizer` | Client-side 16:9, 4:3, 2.39:1, 2.75:1 cropping & WebWorker WebP compression before direct upload to Supabase. |
| **10. 0 kbps Offline Pass Vault** | [`dexie/Dexie.js`](https://github.com/dexie/Dexie.js) | `apps/web-consumer` | Reactive, type-safe IndexedDB wrapper for displaying passes and TOTP codes in cellular blackouts. |
| **11. Gate Bouncer Sensory HUD** | [`fluttercommunity/vibration`](https://github.com/fluttercommunity/vibration) + [`bluefireteam/audioplayers`](https://github.com/bluefireteam/audioplayers) | `apps/mobile-scanner` | Immediate tactile haptics and acoustic chimes/buzzers for sub-second gate decisions in loud, dark venues. |
| **12. Indian GSTIN & SAC 9996** | [`nikhilb/gstin-validator`](https://github.com/nikhilb/gstin-validator) | `packages/api-core` | Indian 15-digit GSTIN checksum validation and automated SAC 9996 CGST/SGST/IGST tax calculation. |


#### Turborepo Task Pipeline (`turbo.json`)
```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

---

## 3. Zero-Cost Free-Tier Cloud Engineering ("The Five Commandments")

Tick8’s eliminates software licensing and cloud runtime costs entirely. The following architectural implementations enforce zero-dollar operational overhead while ensuring enterprise-grade performance and high availability:

### Commandment 1: Render Free-Tier Keepalive (Anti-Sleep Protocol)
* **The Constraint:** Render free-tier Web Services automatically sleep after 15 minutes of HTTP inactivity. Spawning a dormant container takes 50 to 75 seconds, which would cause checkout failures during intermittent event traffic.
* **The Solution:** Fastify exposes an ultra-lightweight, zero-allocation health route at `GET /api/v1/health`. This endpoint performs zero database queries, zero cache lookups, and returns immediately in `<2ms` with 132 bytes of JSON.
* **The Cron Ping:** Upstash QStash v2 issues an HTTP `GET` request every 10 minutes (`*/10 * * * *`). A secondary GitHub Actions workflow (`.github/workflows/keepalive-cron.yml`) acts as an emergency fallback firing every 14 minutes.

```typescript
// packages/api-core/src/routes/health.ts
import { FastifyInstance, FastifyPluginAsync } from 'fastify';

export const healthRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  server.get('/health', {
    config: {
      rateLimit: false, // Bypass rate limiting for internal health pings
    },
  }, async (_req, reply) => {
    return reply.status(200).send({
      status: 'ok',
      engine: 'tick8s-api-core',
      uptimeSec: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });
};
```

---

### Commandment 2: Supabase Connection Pooler & Starvation Guard
* **The Constraint:** The Supabase free-tier PostgreSQL instance strictly caps concurrent TCP connections to 20–30 direct sessions. Spawning serverless functions or container threads that open direct connections on standard port `5432` causes instantaneous `53300: too_many_connections` crashes.
* **The Solution:** All backend components must connect through **Supavisor Transaction Pooler on port `6543`**. Physical connection allocation is capped at `10` via client configuration, leaving 10–15 slots open for migrations, administrative console sessions, and replication.
* **Connection Health Guard:** Fastify initializes database connections using strict connection acquisition timeouts and lifetime recycling:

```typescript
// packages/database/src/client.ts
import { Pool } from 'pg';

export const dbPool = new Pool({
  host: process.env.SUPABASE_DB_HOST, // aws-0-ap-south-1.pooler.supabase.com
  port: 6543,                         // Supavisor Transaction Pooler Port
  user: process.env.SUPABASE_DB_USER, // postgres.[project-ref]
  password: process.env.SUPABASE_DB_PASSWORD,
  database: 'postgres',
  max: 10,                            // Hard limit: exactly 10 connections
  idleTimeoutMillis: 10000,           // Close idle clients after 10s
  connectionTimeoutMillis: 3000,      // Fail fast if connection pool is starved
  maxLifetimeSeconds: 300,            // Recycle physical sockets every 5 minutes
  ssl: { rejectUnauthorized: true },
});

// Periodic validation probe prevents silent pooler disconnects
export async function assertDatabaseConnection(): Promise<void> {
  const client = await dbPool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}
```

---

### Commandment 3: Clerk to Supabase Data Synchronization
* **The Constraint:** Clerk handles user authentication (phone SMS/WhatsApp OTP, sessions), while Supabase handles relational data (tickets, orders, ledger, tasks). Querying Clerk's REST API synchronously during high-traffic database reads creates unacceptable network latency and exhausts Clerk's free API rate limits.
* **The Solution:** 
  1. User authentication state is verified **statelessly** inside Fastify via Clerk's cached JSON Web Key Sets (JWKS).
  2. Entity synchronization occurs **asynchronously** via Clerk webhooks (`user.created`, `user.updated`, `organization.created`, `organizationMembership.created`).
  3. Every webhook payload is cryptographically authenticated using **Svix signatures** (`svix-id`, `svix-timestamp`, `svix-signature`) before upserting into Supabase `public.users` and `public.organization_members`.

```typescript
// packages/api-core/src/routes/webhooks.ts
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { Webhook } from 'svix';
import { dbPool } from '@tick8s/database';

export const clerkWebhookRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  server.post('/webhooks/clerk', {
    config: { rawBody: true },
  }, async (req, reply) => {
    const svixId = req.headers['svix-id'] as string;
    const svixTimestamp = req.headers['svix-timestamp'] as string;
    const svixSignature = req.headers['svix-signature'] as string;
    const webhookSecret = process.env.CLERK_WEBHOOK_SIGNING_SECRET!;

    if (!svixId || !svixTimestamp || !svixSignature) {
      return reply.status(400).send({ error: 'MISSING_SVIX_HEADERS' });
    }

    const wh = new Webhook(webhookSecret);
    let evt: any;

    try {
      evt = wh.verify((req as any).rawBody, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      });
    } catch (err) {
      req.log.error({ err }, 'Clerk webhook signature verification failed');
      return reply.status(400).send({ error: 'INVALID_SIGNATURE' });
    }

    if (evt.type === 'user.created' || evt.type === 'user.updated') {
      const { id, phone_numbers, first_name, last_name, public_metadata } = evt.data;
      const primaryPhone = phone_numbers?.[0]?.phone_number || '';
      const fullName = [first_name, last_name].filter(Boolean).join(' ') || 'Attendee';
      const role = (public_metadata?.role as string) || 'attendee';

      await dbPool.query(
        `INSERT INTO users (clerk_user_id, phone, full_name, role)
         VALUES ($1, $2, $3, $4::user_role)
         ON CONFLICT (clerk_user_id) 
         DO UPDATE SET phone = EXCLUDED.phone, full_name = EXCLUDED.full_name, role = EXCLUDED.role, updated_at = NOW()`,
        [id, primaryPhone, fullName, role.toLowerCase()]
      );
    }

    return reply.status(200).send({ received: true });
  });
};
```

---

### Commandment 4: Upstash Redis Command Conservation (10,000 cmds/day limit)
* **The Constraint:** Upstash Serverless Redis limits free-tier accounts to strictly 10,000 commands per day. Using Redis for full page caching, user sessions, or persistent database offloading exhausts the daily quota within hours.
* **The Solution:** Redis is reserved exclusively for volatile, latency-critical operations:
  1. **15-Minute Seat Reservation Locks:** `ticket:hold:{event_id}:{tier_id}:{user_id}` (set with NX and EX=900).
  2. **Promoter Live Cash Float Counters:** `promoter:float:{event_id}:{promoter_id}` (incremented via atomic `INCRBYFLOAT`).
  3. **High-Risk Endpoint Rate Limiting:** Managed via `@upstash/ratelimit` with an in-memory local cache filter that prevents duplicate Redis queries for well-behaved clients.
* **Command Budget Proof (5,000 Attendee Drop):**
  - Order Initiation: 1 `SET NX EX` + 1 `DECRBY` = 2 commands.
  - Payment Webhook Confirmation: 1 `DEL` = 1 command.
  - Total per order = 3 commands.
  - 2,000 online orders = 6,000 commands.
  - 1,000 rate-limiting evaluations (using local sliding window caching) = 1,000 commands.
  - Total consumed = ~7,000 commands, remaining safely below the 10,000 limit.

---

### Commandment 5: Strict Zero-Credit-Card Architecture (No Oracle Cloud / No VPS)
* **The Constraint:** The developer does NOT possess a credit card. Oracle Cloud Infrastructure (OCI) Always Free tier—and any traditional VPS hosting—requires a valid credit card for account verification and sign-up. Therefore, **Oracle Cloud and all VPS hosting are strictly eliminated from the platform architecture.**
* **100% Zero-Card Replacement Strategy:**
  1. **Typo-Tolerant Search & Geospatial Discovery (Replaces Typesense VPS):** Powered natively by **Supabase PostgreSQL 17 Full-Text Search (FTS)** using `tsvector` and `tsquery` with GIN indexing, complemented by the `pg_trgm` extension for typo-tolerant fuzzy matching across Indian regional states, districts, pin-codes, and colleges. Spatial filtering uses PostgreSQL PostGIS / Haversine distance calculations. Combined with client-side in-memory caching and instant UI filtering for sub-16ms query response times at zero cost without any external search cluster.
  2. **Media Processing & Image Resizing (Replaces FFmpeg VPS):** Offloaded entirely to the **client browser** prior to upload. The organizer and promoter web apps process event posters using HTML5 Canvas / Web Workers / browser compression (`canvas.toBlob()`) directly to generate standardized aspect ratios (`16:9`, `4:3`, `2.39:1`, `2.75:1`) in WebP format, then upload directly to Supabase Storage (1GB free bucket) via signed upload URLs. This preserves the 512MB RAM ceiling on the Render Fastify backend with zero external transcoding server needed.
  3. **Cold Disaster Recovery & Database Backups (Replaces 200GB NVMe VPS Storage):** Scheduled automated **GitHub Actions cron workflows** run nightly `pg_dump` jobs via encrypted repository secrets, GPG-encrypt the `.sql.gz` dump, and store snapshots as private GitHub repository release/workflow artifacts or in a dedicated Supabase Storage backup bucket—completely free and requiring zero credit card.

---

### Commandment 6: WhatsApp API Economics & Multi-Rail Fallback Protocol
* **The Constraint:** Meta WhatsApp Cloud API is not free; Meta bills per 24-hour conversation window in India (~₹0.35 to ₹0.40 for Utility messages, ~₹0.12 for Authentication OTPs). If unmetered, high festival traffic would breach the non-negotiable $0.00 cloud runtime cost invariant. Furthermore, in Tier-2/3 Bihar regions, attendees frequently register with SIM calling numbers not linked to active WhatsApp accounts.
* **The Cost-Recovery Model:** Messaging costs are **100% absorbed into the 6% Platform Convenience Fee** (or an explicit ₹2.50 Digital Dispatch fee per order). The event host/organizer never incurs messaging charges. For free college society events, pass delivery defaults to instant in-browser PWA ticket caching (`Dexie.js`) and direct PDF download; WhatsApp dispatch is an optional organizer-funded upgrade.
* **Dual-Rail Fallback Architecture:**
  1. *Primary Rail (Meta WhatsApp Cloud API)*: Fastify enqueues message jobs via Upstash QStash.
  2. *Secondary Rail (SMS Fallback)*: When WhatsApp delivery returns error `131026` ("User not on WhatsApp"), error `131042` ("Business account payment issue"), or delivery times out (>90s), the background worker immediately fails over to SMS gateway (Fast2SMS Quick SMS / MSG91 Transactional DLT Route at ~₹0.18/SMS) dispatching an encrypted short link (`https://tick8s.in/p/{ticket_hash}`).
  3. *Tertiary Defense (Offline PWA Vault)*: The pass payload is simultaneously written to attendee IndexedDB on checkout success, rendering the TOTP pass instantaneously in the browser ticket vault even during total network failure.

---

### Commandment 7: DPDP Act (2023) Statutory Data Minimization & Retention Protocol
* **The Constraint:** India's Digital Personal Data Protection (DPDP) Act, 2023 mandates that personal identifying information (PII) including phone numbers, full names, college roll numbers, and physical gate scan GPS coordinates must not be retained indefinitely once the purpose of collection has been served.
* **The Solution:**
  1. *Automated 90-Day Retention Scrub*: A weekly `pg_cron` routine (`0 3 * * 0`) executes `SELECT anonymize_expired_attendee_pii(90);`. For completed or cancelled events older than 90 days, attendee names are redacted to `ANONYMIZED_ATTENDEE`, phone numbers redacted to `+919999999999`, student roll numbers erased, and cryptographic seeds purged.
  2. *1-Click Right to Erasure (`DELETE /api/v1/users/me`)*: Authenticated attendees can execute self-serve erasure from `/profile`. The endpoint verifies that user holds ₹0 in outstanding promoter cash float and is not hosting active live events, purges Clerk credentials, redacts PII in Supabase, and returns a cryptographic DPDP compliance certificate hash.
  3. *Statutory Tax Safe-Harbor (Section 8(7) Exemption)*: Under Indian GST Law and Companies Act, financial transaction records must be retained for 8 years. Double-entry financial transfers (`financial_transfers`) and GST totals remain preserved in pseudonymized form with decoupled attendee identity.

---

### Commandment 8: Staging-First Migration Gate (`DIRECT_URL` vs. Supavisor `DATABASE_URL`)
* **The Constraint:** Supabase free-tier connection pooler (Supavisor on port `6543`) operates in transaction mode and strictly rejects session-level DDL commands (`CREATE INDEX CONCURRENTLY`, `ALTER TABLE`, `LISTEN/NOTIFY`). Furthermore, applying untested DDL or RLS policies directly to the live production database in Sasaram introduces catastrophic risk of venue gate lockouts.
* **The Solution:**
  1. *Dual Connection Routing*: Runtime applications (Fastify microservices and Next.js Server Components) connect via **Supavisor Transaction Pooler on port `6543`** (`DATABASE_URL`, max pool 10). Schema migrations, index builders, and DDL scripts connect via **Direct PostgreSQL Port `5432`** (`DIRECT_URL`).
  2. *Staging Project Isolation*: All DDL, PL/pgSQL procedures, and RLS policies must first be applied against an isolated Supabase Staging project (`STAGING_DIRECT_URL`) and pass automated negative RLS leak tests before being deployed to Production (`PRODUCTION_DIRECT_URL`) via GitHub Actions CI/CD. Manual SQL execution on production is strictly prohibited.

---

## 4. Zero-Network Gate Defense & 3-Tier Sync Protocol

During regional college fests and mass festivals in Tier-2/3 cities, local cellular base stations experience catastrophic saturation, causing throughput to drop to 0 kbps. Tick8’s employs a **3-tier fault-tolerant sync mesh** ensuring admissions continue in `<150ms` under complete network blackout.

```mermaid
graph TD
    subgraph Tier1["Tier 1: Cloud WebSocket Stream (Online Mode)"]
        CloudWs["Fastify WebSocket Gateway<br/>(PubSub via Upstash Redis)"]
        ScannerOnline["Mobile Scanner Online<br/>Direct Bidirectional Stream"]
    end

    subgraph Tier2["Tier 2: Encrypted Local Manifest (Standalone Offline)"]
        LocalDb["Local SQLCipher Database<br/>(AES-256 Encrypted SQLite Blob)"]
        CryptoEngine["Embedded RFC 6238 TOTP<br/>& HMAC Validator (<10ms)"]
    end

    subgraph Tier3["Tier 3: P2P BLE 5.0 Gossip Mesh (Collective Offline)"]
        Gate1["Gate 1 Scanner<br/>(North Entrance)"]
        Gate2["Gate 2 Scanner<br/>(South Entrance)"]
        Gate3["Gate 3 Scanner<br/>(VIP Lane)"]
        GossipPacket["16-Byte Compact Binary Packet<br/>(BLE 5.0 Broadcast / Ingestion <150ms)"]
    end

    ScannerOnline <-->|"Normal Network (4G/Wi-Fi)"| CloudWs
    CloudWs -.->|"Network Drops (0 kbps)"| LocalDb
    LocalDb --> CryptoEngine
    
    CryptoEngine -->|"Valid Scan Admitted"| Gate1
    Gate1 -->|"Broadcasts Tombstone"| GossipPacket
    GossipPacket -->|"Ingested via Radio"| Gate2
    GossipPacket -->|"Ingested via Radio"| Gate3
    Gate2 -->|"Updates Local SQLite"| LocalDb
    Gate3 -->|"Updates Local SQLite"| LocalDb
```

---

### 4.1 Tier 1: Cloud WebSocket Stream (Online Mode)
When cellular or venue Wi-Fi connectivity is active, scanners maintain persistent WebSocket connections (`wss://api.tick8s.com/v1/gate/stream`) to the Fastify gateway.
- Admitted passes trigger Redis pub/sub broadcasts, updating all connected scanner interfaces in `<80ms`.
- Gate telemetry, device battery status, and bouncer verification rates stream live to the Organizer Command Center.

---

### 4.2 Tier 2: Encrypted Local Manifest (Offline Standalone Mode)
Sixty minutes prior to gate opening, the organizer initiates manifest generation. The API compiles all issued tickets for the event into a lightweight, standalone SQLite database encrypted using **AES-256-GCM**.

#### Performance & Storage Characteristics
- A 5,000-attendee manifest with HMAC signatures and dynamic secret seeds compresses to **<2.8 MB**, downloading to bouncer devices in `<4 seconds` over 3G/4G connections.
- The manifest is decrypted in RAM using SQLCipher (`PRAGMA key = '...'`) upon entering the bouncer’s authenticated 4-digit PIN.

#### Local SQLite Manifest Schema (`manifest.db`)
```sql
-- Local SQLite Manifest Schema on Bouncer Handhelds
CREATE TABLE offline_tickets (
    ticket_id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    tier_id TEXT NOT NULL,
    attendee_name TEXT NOT NULL,
    attendee_roll_no TEXT,
    totp_secret_seed TEXT NOT NULL,     -- 32-byte secret seed
    digital_signature TEXT NOT NULL,    -- HMAC-SHA256 signature
    wristband_id TEXT,                  -- Linked NFC/Barcode UID
    status TEXT DEFAULT 'VALID',        -- 'VALID', 'SCANNED', 'REVOKED'
    scanned_at_ms INTEGER,
    scanned_gate TEXT,
    scanned_bouncer TEXT,
    lamport_clock INTEGER DEFAULT 0
);

CREATE TABLE offline_scans (
    scan_id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    scanned_at_ms INTEGER NOT NULL,
    gate_id TEXT NOT NULL,
    bouncer_id TEXT NOT NULL,
    scan_result TEXT NOT NULL,          -- 'ADMITTED', 'DUPLICATE_REJECTED'
    gossip_broadcast_status INTEGER DEFAULT 0, -- 0: Pending, 1: Broadcast
    lamport_clock INTEGER NOT NULL
);

CREATE TABLE mesh_peers (
    peer_id TEXT PRIMARY KEY,
    device_name TEXT NOT NULL,
    last_heartbeat_ms INTEGER NOT NULL,
    rssi_dbm INTEGER NOT NULL,
    lamport_counter INTEGER DEFAULT 0
);

CREATE INDEX idx_offline_tickets_status ON offline_tickets(status);
CREATE INDEX idx_offline_scans_ticket ON offline_scans(ticket_id);
```

---

### 4.3 Tier 3: P2P BLE Gossip Mesh Protocol (Zero-Network Collective Mode)
When all cellular data fails, bouncer devices maintain perimeter synchronization via **Bluetooth Low Energy (BLE 5.0) Advertising and Google Nearby Connections P2P Cluster Topology**.

#### The 16-Byte Compact Gossip Packet Binary Specification
To guarantee rapid packet transmission over BLE advertising packets (which enforce strict payload limits), ticket admission tombstones are serialized into an exact **16-byte binary structure**:

| Byte Offset | Field Name | Data Type | Encoding / Description |
| :---: | :--- | :--- | :--- |
| `0x00 - 0x07` | `ticket_id_hash` | `uint64` (8 bytes) | Truncated MurmurHash3 / 64-bit prefix of the Ticket UUID. |
| `0x08 - 0x0B` | `unix_epoch_sec` | `uint32` (4 bytes) | Big-endian 32-bit timestamp of the scan event. |
| `0x0C` | `gate_bouncer_id` | `uint8` (1 byte) | Packed identifier (Upper 4 bits: Gate ID [0-15], Lower 4 bits: Bouncer ID [0-15]). |
| `0x0D` | `action_status` | `uint8` (1 byte) | `0x01` = ADMITTED/TOMBSTONE, `0x02` = REVOKED, `0x03` = WRISTBAND_PAIRED. |
| `0x0E - 0x0F` | `checksum_crc16` | `uint16` (2 bytes) | CRC-16-CCITT checksum computed across bytes `0x00 - 0x0D`. |

```
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                 ticket_id_hash (Bytes 0-3)                    |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                 ticket_id_hash (Bytes 4-7)                    |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                 unix_epoch_sec (Bytes 8-11)                   |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|gate_bouncer_id| action_status |      checksum_crc16           |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
```

#### Gossip Propagation Mechanics
1. **Local Admission & Tombstone:** Gate 1 scans Ticket `#1042`. In `<10ms`, it checks local SQLite, validates the dynamic TOTP hash, marks `status = 'SCANNED'`, and logs an admission tombstone.
2. **Immediate BLE Broadcast:** In `<15ms`, Gate 1 packs the 16-byte tombstone and transmits it via high-frequency BLE advertising.
3. **Neighbor Ingestion:** Neighboring scanners (Gate 2, Gate 3 within 80 meters) ingest the packet in `<120ms`.
4. **Local Tombstone Inscription:** Peer scanners query their local SQLite using `ticket_id_hash`. If found, they update `status = 'SCANNED'`, logging the remote gate and timestamp.
5. **Split-Brain Resolution (Lamport Timestamps):** If an identical pass is scanned simultaneously at Gate 1 and Gate 2:
   - The scan with the lower Lamport logical timestamp $(L_1 < L_2)$ is deemed valid and admitted.
   - The later scan is flagged with an immediate **DUPLICATE ATTEMPT** audio-haptic alarm on the bouncer's screen.
6. **Post-Event Reconciliation:** Once cellular or Wi-Fi connectivity returns, scanners upload their `offline_scans` table to Fastify's `/api/v1/gate/sync-batch` route for final idempotency resolution in Supabase.

---

## 5. Cryptographic Credentialing & Dynamic TOTP Engine

To eliminate fraudulent pass duplication, gate shrinkage, and ticket resale via forwarded WhatsApp screenshots (which causes 18%–35% gate shrinkage in Tier-2/3 regions), Tick8’s enforces **time-based dynamic credentialing**.

### 5.1 RFC 6238 HMAC-SHA256 Dynamic TOTP Implementation
Every ticket issued contains an internal 32-byte cryptographic secret seed. Rather than rendering a static QR code, the consumer web client executes an RFC 6238 TOTP calculation locally using hardware-accelerated WebCrypto:

$$\text{Time Step Counter } C = \left\lfloor \frac{T - T_0}{T_X} \right\rfloor$$
Where:
- $T = \text{Current Unix Timestamp in seconds}$
- $T_0 = 0 \text{ (Unix Epoch)}$
- $T_X = 15 \text{ seconds (Rotation Step)}$

$$\text{HMAC Value } H = \text{HMAC-SHA256}(K, C)$$
Where:
- $K = \text{Ticket-Specific 32-Byte Secret Seed}$
- $C = \text{8-Byte Big-Endian Integer Counter}$

```typescript
// packages/crypto/src/totp.ts
import { createHmac } from 'crypto';

export class DynamicTicketTOTP {
  private static readonly TIME_STEP_SEC = 15;
  private static readonly DIGITS = 6;

  /**
   * Generates a 6-digit TOTP code for the current 15-second rotation window
   */
  public static generateTOTP(secretHex: string, timestampMs: number = Date.now()): string {
    const epochSec = Math.floor(timestampMs / 1000);
    const counter = Math.floor(epochSec / this.TIME_STEP_SEC);

    const counterBuffer = Buffer.alloc(8);
    counterBuffer.writeBigInt64BE(BigInt(counter));

    const secret = Buffer.from(secretHex, 'hex');
    const hmac = createHmac('sha256', secret);
    hmac.update(counterBuffer);
    const digest = hmac.digest();

    // Dynamic truncation algorithm
    const offset = digest[digest.length - 1] & 0x0f;
    const binary =
      ((digest[offset] & 0x7f) << 24) |
      ((digest[offset + 1] & 0xff) << 16) |
      ((digest[offset + 2] & 0xff) << 8) |
      (digest[offset + 3] & 0xff);

    const otp = binary % Math.pow(10, this.DIGITS);
    return otp.toString().padStart(this.DIGITS, '0');
  }

  /**
   * Validates an incoming scan code against clock drift windows (T0 and T-1)
   */
  public static verifyTOTP(
    incomingOtp: string,
    secretHex: string,
    currentTimestampMs: number = Date.now()
  ): { valid: boolean; driftWindow: number } {
    const nowSec = Math.floor(currentTimestampMs / 1000);

    // Evaluate Window T0 (Current 15s) and Window T-1 (Prior 15s)
    for (let windowOffset = 0; windowOffset >= -1; windowOffset--) {
      const windowTimestampMs = (nowSec + windowOffset * this.TIME_STEP_SEC) * 1000;
      const expectedOtp = this.generateTOTP(secretHex, windowTimestampMs);

      if (expectedOtp === incomingOtp) {
        return { valid: true, driftWindow: windowOffset };
      }
    }

    return { valid: false, driftWindow: 0 };
  }
}
```

#### QR Code Payload Structure
The dynamic QR code payload contains a serialized token:
`TK8:<ticket_id_prefix>:<window_counter>:<6_digit_totp>:<hmac_signature_prefix>`

*A forwarded screenshot expires within a maximum of 15 seconds, rendering WhatsApp pass sharing useless at gate entry.*

---

### 5.2 Dynamic Canvas Watermarking (Screen-Recording Defense)
To prevent attendees from recording screen videos of rotating QR codes:
- The ticket display component renders an active HTML5 Canvas overlay across the pass.
- The canvas draws a rolling diagonal watermark showing:
  - **Attendee Full Name**
  - **Attendee Roll Number / Coaching ID** (e.g., `SAS-2026-NEET-042`)
  - **Attendee Verified Phone Number**
  - **Live Millisecond Clock Counter** (`18:42:15.892`)
- The text phase rotates by 15 degrees every 2 seconds via hardware-accelerated 2D transforms. Any pre-recorded video or altered screenshot is immediately evident to gate marshals.

---

### 5.3 Tyvek & RFID Wristband Fast-Pairing
For high-density general admission festivals, gate personnel execute physical wristband pairing upon initial admission in `<0.5s`:
1. **Pass Scan:** The scanner camera reads the attendee's dynamic QR code.
2. **Wristband Tap / Scan:** The scanner app prompts for physical wristband association:
   - **NFC (NTAG213):** Bouncer touches the phone's NFC reader against the attendee's wristband.
   - **1D Barcode:** Bouncer scans the pre-printed Code 128 barcode on the Tyvek wristband.
3. **Cryptographic Binding:** The scanner app binds `wristband_id` to `ticket_id` in local SQLite and broadcasts a `0x03 WRISTBAND_PAIRED` gossip packet over the BLE mesh.
4. **Subsequent Ingress / Egress:** Re-entry across food zones, stage pits, or restroom checkpoints requires only a single `<50ms` tap of the physical wristband against any scanner.

---

## 6. Hybrid POS & Promoter Cash Escrow Subsystem

In Tier-2/3 student hubs like Sasaram or Kota, over 60% of attendees lack independent credit cards or active UPI balances, relying on physical cash handed to campus ambassadors. Tick8’s institutionalizes this through a **cryptographically audited, double-entry cash escrow system**.

```mermaid
graph TD
    subgraph BuyerAndPromoter["Step 1: Cash Exchange & Instant Issuance (<10s)"]
        StudentBuyer["Student Buyer<br/>(Hands Physical ₹200 Cash)"]
        PromoterPOS["Campus Promoter Mobile POS<br/>(PWA on Budget Android)"]
    end

    subgraph FastifyAndState["Step 2: Concurrency & Float Validation"]
        RedisFloat["Upstash Redis<br/>INCRBYFLOAT promoter:float:{id}"]
        PostgresTx["Supabase PostgreSQL 17<br/>SELECT FOR UPDATE ticket_tiers"]
    end

    subgraph PassDelivery["Step 3: Immediate Pass Delivery"]
        WhatsAppApi["WhatsApp Cloud API<br/>Dispatches Verified Pass"]
        StudentPhone["Student Phone<br/>Pass Ready in Wallet"]
    end

    subgraph EndOfDaySettlement["Step 4: End-of-Day Float Settlement Handshake"]
        OrganizerCommand["Host / Organizer Portal<br/>Initiates Float Settlement"]
        SettlementOtp["6-Digit Cryptographic OTP<br/>Dispatched to Promoter Device"]
        CashHandover["Physical Cash Notes Handed Over<br/>Host Verifies Cash & Enters OTP"]
        LedgerReset["Ledger Reconciled<br/>Redis Float Reset to ₹0.00"]
    end

    StudentBuyer -->|"Physical Cash"| PromoterPOS
    PromoterPOS -->|"POST /promoters/pos/issue-cash-ticket"| RedisFloat
    RedisFloat -->|"< ₹10,000 Float Cap OK"| PostgresTx
    PostgresTx -->|"Generates Ticket & Ledger Entry"| WhatsAppApi
    WhatsAppApi -->|"Instant Ticket Delivery"| StudentPhone

    OrganizerCommand -->|"Trigger Settlement"| SettlementOtp
    SettlementOtp -->|"SMS / App Notification"| PromoterPOS
    PromoterPOS -->|"Hands ₹8,500 Cash to Host"| CashHandover
    CashHandover -->|"Host Inputs OTP"| OrganizerCommand
    OrganizerCommand -->|"Atomic Reconciliation"| LedgerReset
```

---

### 6.1 Double-Entry Cash Escrow Ledger Schema
Every rupee collected in cash is tracked as an un-reconciled debt against the promoter until physically handed over to the event host:

```sql
-- packages/database/migrations/006_promoter_escrow.sql
CREATE TABLE promoter_cash_ledger (
    entry_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    promoter_id UUID NOT NULL REFERENCES promoters(promoter_id) ON DELETE CASCADE,
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    amount_collected NUMERIC(10,2) NOT NULL,
    commission_amount NUMERIC(10,2) NOT NULL,
    host_payable NUMERIC(10,2) NOT NULL,
    reconciled_status BOOLEAN DEFAULT FALSE,
    reconciled_at TIMESTAMP WITH TIME ZONE,
    settlement_otp_hash VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_positive_cash CHECK (amount_collected > 0)
);

CREATE INDEX idx_promoter_reconcile ON promoter_cash_ledger(promoter_id, reconciled_status);
```

---

### 6.2 Atomic Concurrency & Floating Limit Enforcement
To prevent promoters from accumulating excessive cash without remitting funds, every promoter is subject to a strict **₹10,000 Floating Limit**.

#### Concurrency & Float Deduction Implementation:
```typescript
// packages/api-core/src/routes/promoter-pos.ts
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { dbPool } from '@tick8s/database';
import { Redis } from '@upstash/redis';
import { DynamicTicketTOTP } from '@tick8s/crypto';
import { randomBytes } from 'crypto';

const redis = Redis.fromEnv();
const MAX_PROMOTER_FLOAT_INR = 10000.00;

export const promoterPosRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  server.post('/promoters/pos/issue-cash-ticket', async (req, reply) => {
    const { eventId, tierId, promoterId, attendeeName, attendeePhone, attendeeRollNo, cashCollected } = req.body as any;

    const floatKey = `promoter:float:${eventId}:${promoterId}`;

    // 1. Atomic Redis check and increment
    const newFloat = await redis.incrbyfloat(floatKey, cashCollected);
    if (newFloat > MAX_PROMOTER_FLOAT_INR) {
      // Rollback atomic increment
      await redis.incrbyfloat(floatKey, -cashCollected);
      return reply.status(403).send({
        error: 'FLOAT_LIMIT_EXCEEDED',
        message: `Promoter cash float exceeds ₹${MAX_PROMOTER_FLOAT_INR}. Reconcile cash with host to resume sales.`,
        currentFloat: newFloat - cashCollected,
      });
    }

    // 2. Atomic Database Transaction with Row-Level Locking
    const client = await dbPool.connect();
    try {
      await client.query('BEGIN');

      // Lock ticket tier to prevent overselling
      const tierRes = await client.query(
        'SELECT base_price, seat_capacity, seats_sold FROM ticket_tiers WHERE tier_id = $1 FOR UPDATE',
        [tierId]
      );

      if (tierRes.rows.length === 0) {
        throw new Error('TIER_NOT_FOUND');
      }

      const tier = tierRes.rows[0];
      if (tier.seats_sold >= tier.seat_capacity) {
        throw new Error('TIER_SOLD_OUT');
      }

      // Compute commission splits (10% promoter commission)
      const commission = parseFloat(cashCollected) * 0.10;
      const hostPayable = parseFloat(cashCollected) - commission;

      // Create Order
      const orderRes = await client.query(
        `INSERT INTO orders (event_id, promoter_id, rail, gross_amount, net_host_amount, status)
         VALUES ($1, $2, 'PROMOTER_CASH', $3, $4, 'SUCCESS')
         RETURNING order_id`,
        [eventId, promoterId, cashCollected, hostPayable]
      );
      const orderId = orderRes.rows[0].order_id;

      // Inscribe Double-Entry Cash Ledger
      await client.query(
        `INSERT INTO promoter_cash_ledger (event_id, promoter_id, order_id, amount_collected, commission_amount, host_payable)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [eventId, promoterId, orderId, cashCollected, commission, hostPayable]
      );

      // Increment seats sold
      await client.query(
        'UPDATE ticket_tiers SET seats_sold = seats_sold + 1 WHERE tier_id = $1',
        [tierId]
      );

      // Generate Cryptographic TOTP Secret & Provision Ticket
      const totpSecret = randomBytes(32).toString('hex');
      const ticketRes = await client.query(
        `INSERT INTO tickets (order_id, event_id, tier_id, promoter_id, attendee_name, attendee_phone, attendee_roll_no, totp_secret, digital_signature)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'SIG_PENDING')
         RETURNING ticket_id`,
        [orderId, eventId, tierId, promoterId, attendeeName, attendeePhone, attendeeRollNo, totpSecret]
      );

      await client.query('COMMIT');

      return reply.status(201).send({
        status: 'SUCCESS',
        ticketId: ticketRes.rows[0].ticket_id,
        newFloatBalance: newFloat,
      });
    } catch (err: any) {
      await client.query('ROLLBACK');
      // Rollback Redis float increment on DB failure
      await redis.incrbyfloat(floatKey, -cashCollected);
      req.log.error({ err }, 'Cash ticket issuance failed');
      return reply.status(409).send({ error: err.message || 'TRANSACTION_FAILED' });
    } finally {
      client.release();
    }
  });
};
```

---

### 6.3 End-of-Day Float Settlement Handshake Protocol
To eliminate physical cash discrepancies between hosts and promoters:
1. **Host Selection:** Host opens the **Organizer Command Center → Promoters** panel and selects a promoter holding cash (e.g., `Priya Kumari - ₹8,500 Cash Held`).
2. **Ephemeral OTP Dispatch:** The server generates a cryptographically secure 6-digit OTP (5-minute TTL). The OTP hash is written to the database, and the plain OTP is dispatched via SMS and Push Notification directly to the promoter’s mobile device.
3. **Physical Verification & Handover:** Promoter physically counts and hands ₹8,500 in paper currency notes to the event host.
4. **Host Code Entry:** Host counts the notes and enters the 6-digit OTP provided by the promoter into the terminal.
5. **Atomic Settlement:** Fastify verifies the OTP hash:
   - Sets `reconciled_status = TRUE` and `reconciled_at = NOW()` across all pending ledger records for that promoter.
   - Resets the promoter’s Redis float counter (`promoter:float:{event_id}:{promoter_id}`) to `0.00`.
   - Records an immutable audit log entry visible to both parties.

---

## 7. Core Database Schema Architecture (Supabase PostgreSQL 17)

The Tick8’s relational schema is engineered for PostgreSQL 17 on Supabase (`ap-south-1` Mumbai). It leverages native extensions, custom enumerated types, foreign key cascades, check constraints, and Row-Level Security (RLS) policies.

```sql
-- ============================================================================
-- TICK8'S™ MASTER PRODUCTION RELATIONAL DDL (POSTGRESQL 17)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ----------------------------------------------------------------------------
-- CUSTOM ENUMERATED TYPES
-- ----------------------------------------------------------------------------
CREATE TYPE user_role AS ENUM (
    'attendee', 
    'promoter', 
    'organizer', 
    'bouncer', 
    'admin'
);

CREATE TYPE event_status AS ENUM (
    'DRAFT', 
    'UPCOMING', 
    'LIVE', 
    'DOORS_OPEN', 
    'MEMORIES', 
    'SETTLED', 
    'ARCHIVED'
);

CREATE TYPE ticket_status AS ENUM (
    'ACTIVE', 
    'USED', 
    'REVOKED', 
    'REFUNDED'
);

CREATE TYPE scan_status AS ENUM (
    'VALID', 
    'DUPLICATE_ATTEMPT', 
    'WRONG_GATE', 
    'REVOKED_ACCESS'
);

CREATE TYPE payment_rail AS ENUM (
    'RAZORPAY_UPI', 
    'CASHFREE_SPLIT', 
    'PROMOTER_CASH', 
    'COMPLIMENTARY'
);

CREATE TYPE task_kanban_status AS ENUM (
    'PENDING', 
    'IN_PROGRESS', 
    'OVERDUE', 
    'BLOCKED', 
    'COMPLETED'
);

CREATE TYPE task_severity AS ENUM (
    'CRITICAL', 
    'HIGH', 
    'MEDIUM', 
    'LOW'
);

CREATE TYPE workstream_type AS ENUM (
    'REGISTRATION', 
    'LOGISTICS', 
    'SECURITY_POLICE_NOC', 
    'MARKETING_PROMOTERS', 
    'STAGE_PRODUCTION', 
    'SPONSORSHIP_VIP', 
    'EMERGENCY_MEDICAL', 
    'CLEANUP_FACILITIES'
);

-- ----------------------------------------------------------------------------
-- 1. USERS & IDENTITY BRIDGE
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_user_id VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role user_role DEFAULT 'attendee',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 2. ORGANIZATIONS (MULTI-TENANT WORKSPACES)
-- ----------------------------------------------------------------------------
CREATE TABLE organizations (
    org_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_org_id VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    bank_account_number VARCHAR(100),
    bank_ifsc VARCHAR(20),
    bank_account_holder VARCHAR(255),
    bank_verification_status VARCHAR(50) DEFAULT 'UNVERIFIED',
    billing_plan VARCHAR(50) DEFAULT 'FREE_TIER',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organization_members (
    member_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    permissions JSONB NOT NULL DEFAULT '{"events":["VIEW","EDIT"],"finances":["VIEW"]}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(org_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 3. EVENTS & HYPERLOCAL VENUE LOGISTICS
-- ----------------------------------------------------------------------------
CREATE TABLE events (
    event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    about_markdown TEXT,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    venue_name VARCHAR(255) NOT NULL,
    venue_address TEXT NOT NULL,
    location GEOMETRY(Point, 4326), -- Geospatial coordinate point for nearby discovery
    start_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_hours NUMERIC(4,2) DEFAULT 4.00,
    banner_urls JSONB NOT NULL DEFAULT '{}'::jsonb, -- Stores 16:9, 4:3, 2.39:1, 2.75:1 ratios
    status event_status DEFAULT 'DRAFT',
    doors_open_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(org_id, slug)
);

-- ----------------------------------------------------------------------------
-- 4. SMART TICKET TIERS & CAPACITY
-- ----------------------------------------------------------------------------
CREATE TABLE ticket_tiers (
    tier_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    base_price NUMERIC(10,2) NOT NULL,
    seat_capacity INT NOT NULL,
    seats_sold INT DEFAULT 0,
    min_group_purchase INT DEFAULT 1,
    max_group_purchase INT DEFAULT 10,
    group_discount_rules JSONB DEFAULT '[]'::jsonb, -- e.g., [{"minQty": 4, "discountPercent": 15}]
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_capacity_bounds CHECK (seats_sold <= seat_capacity)
);

-- ----------------------------------------------------------------------------
-- 5. CAMPUS PROMOTERS & ESCROW SPECIFICATION
-- ----------------------------------------------------------------------------
CREATE TABLE promoters (
    promoter_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    referral_code VARCHAR(50) UNIQUE NOT NULL,
    target_quota INT DEFAULT 50,
    max_daily_float NUMERIC(10,2) DEFAULT 10000.00,
    current_cash_held NUMERIC(10,2) DEFAULT 0.00,
    commission_rate_percent NUMERIC(5,2) DEFAULT 10.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 6. ORDERS & TRANSACTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE orders (
    order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(user_id),
    promoter_id UUID REFERENCES promoters(promoter_id),
    rail payment_rail NOT NULL,
    gateway_order_id VARCHAR(255) UNIQUE,
    gateway_payment_id VARCHAR(255),
    gross_amount NUMERIC(10,2) NOT NULL,
    discount_amount NUMERIC(10,2) DEFAULT 0.00,
    convenience_fee NUMERIC(10,2) DEFAULT 0.00,
    net_host_amount NUMERIC(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    idempotency_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 7. TICKETS & DYNAMIC CREDENTIALS
-- ----------------------------------------------------------------------------
CREATE TABLE tickets (
    ticket_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    tier_id UUID NOT NULL REFERENCES ticket_tiers(tier_id) ON DELETE CASCADE,
    promoter_id UUID REFERENCES promoters(promoter_id),
    attendee_name VARCHAR(255) NOT NULL,
    attendee_phone VARCHAR(20) NOT NULL,
    attendee_roll_no VARCHAR(100),
    attendee_institution VARCHAR(255),
    totp_secret VARCHAR(64) NOT NULL, -- 32-byte secret seed for RFC 6238 TOTP
    digital_signature TEXT NOT NULL,
    wristband_serial VARCHAR(100),
    status ticket_status DEFAULT 'ACTIVE',
    scanned_at TIMESTAMP WITH TIME ZONE,
    scanned_gate VARCHAR(100),
    scanned_by_bouncer VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 8. PROMOTER CASH ESCROW LEDGER
-- ----------------------------------------------------------------------------
CREATE TABLE promoter_cash_ledger (
    entry_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    promoter_id UUID NOT NULL REFERENCES promoters(promoter_id) ON DELETE CASCADE,
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    amount_collected NUMERIC(10,2) NOT NULL,
    commission_amount NUMERIC(10,2) NOT NULL,
    host_payable NUMERIC(10,2) NOT NULL,
    reconciled_status BOOLEAN DEFAULT FALSE,
    reconciled_at TIMESTAMP WITH TIME ZONE,
    settlement_otp_hash VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 9. GATE SCANNERS & ADMISSION AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE scan_logs (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES tickets(ticket_id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    gate_id VARCHAR(100) NOT NULL,
    bouncer_id VARCHAR(100) NOT NULL,
    scan_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    scan_status scan_status NOT NULL,
    sync_status VARCHAR(50) DEFAULT 'CLOUD', -- 'CLOUD', 'BLE_MESH', 'LOCAL_FALLBACK'
    device_fingerprint VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 10. PROJECT WORKSTREAMS & 248-TASK KANBAN OS
-- ----------------------------------------------------------------------------
CREATE TABLE project_workstreams (
    stream_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    name workstream_type NOT NULL,
    owner_id UUID REFERENCES organization_members(member_id),
    progress_percent INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, name)
);

CREATE TABLE project_tasks (
    task_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    stream_id UUID NOT NULL REFERENCES project_workstreams(stream_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assignee_id UUID REFERENCES organization_members(member_id),
    status task_kanban_status DEFAULT 'PENDING',
    severity task_severity DEFAULT 'MEDIUM',
    due_date DATE,
    dependencies UUID[] DEFAULT '{}',
    critical_path_weight INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- ----------------------------------------------------------------------------
-- HIGH-PERFORMANCE INDEXING STRATEGY
-- ----------------------------------------------------------------------------
-- Foreign Key Lookups
CREATE INDEX idx_events_org ON events(org_id);
CREATE INDEX idx_tiers_event ON ticket_tiers(event_id);
CREATE INDEX idx_tickets_order ON tickets(order_id);
CREATE INDEX idx_orders_event ON orders(event_id);
CREATE INDEX idx_tasks_event ON project_tasks(event_id);

-- Geospatial Discovery Index (GiST)
CREATE INDEX idx_events_location_gist ON events USING GIST (location);

-- Partial Indexes for Fast Gate & Ticket Verification
CREATE INDEX idx_active_tickets ON tickets(event_id, ticket_id) WHERE status = 'ACTIVE';
CREATE INDEX idx_tickets_phone ON tickets(attendee_phone);
CREATE INDEX idx_scan_logs_ticket ON scan_logs(ticket_id, scan_status);
CREATE INDEX idx_promoter_unreconciled ON promoter_cash_ledger(promoter_id) WHERE reconciled_status = FALSE;
CREATE INDEX idx_tasks_stream_status ON project_tasks(stream_id, status);

-- ----------------------------------------------------------------------------
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE promoters ENABLE ROW LEVEL SECURITY;
ALTER TABLE promoter_cash_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_workstreams ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_tasks ENABLE ROW LEVEL SECURITY;

-- 1. Public can discover live/upcoming events
CREATE POLICY "Public Events Discovery" 
ON events FOR SELECT 
USING (status IN ('UPCOMING', 'LIVE', 'DOORS_OPEN'));

-- 2. Attendees can view only their personal purchased tickets
CREATE POLICY "Attendee Personal Pass Wallet" 
ON tickets FOR SELECT 
USING (
    attendee_phone = (auth.jwt() -> 'metadata' ->> 'phone')
    OR order_id IN (SELECT order_id FROM orders WHERE user_id = (SELECT user_id FROM users WHERE clerk_user_id = auth.uid()::text))
);

-- 3. Organizers have full CRUD on their organization's events
CREATE POLICY "Organizer Full Event Isolation" 
ON events FOR ALL 
USING (
    org_id IN (
        SELECT om.org_id 
        FROM organization_members om
        JOIN users u ON om.user_id = u.user_id
        WHERE u.clerk_user_id = auth.uid()::text
    )
);

-- 4. Promoters can read and write only their own cash transactions
CREATE POLICY "Promoter Cash Ledger Privacy" 
ON promoter_cash_ledger FOR ALL 
USING (
    promoter_id IN (
        SELECT p.promoter_id 
        FROM promoters p
        JOIN users u ON p.user_id = u.user_id
        WHERE u.clerk_user_id = auth.uid()::text
    )
);
```

---

## 8. End-to-End System Sequence Diagrams

The following syntax-valid Mermaid sequence diagrams depict the three primary transaction pathways of the Tick8's architecture:

### 8.1 Flash Ticket Drop & Concurrency Checkout
High-concurrency online purchase flow preventing overselling via Upstash Redis Redlock and finalizing with Razorpay UPI payment webhooks:

```mermaid
sequenceDiagram
    autonumber
    actor Attendee as Student Buyer
    participant WebApp as Consumer Next.js WebApp
    participant Fastify as Fastify API (Render)
    participant Redis as Upstash Redis (Serverless)
    participant Razorpay as Razorpay UPI Gateway
    participant Supabase as Supabase DB (Port 6543)
    participant WhatsApp as WhatsApp Cloud API (Meta)

    Attendee->>WebApp: Selects 4 "VIP Squad Passes" & Clicks "Pay ₹675"
    WebApp->>Fastify: POST /api/v1/orders/initiate
    
    Fastify->>Redis: SET lock:tier:{tierId} NX EX 5
    alt Lock Acquired
        Fastify->>Redis: INCRBY hold:tier:{tierId} 4
        Fastify->>Redis: SETEX hold:order:{orderId} 900 "active"
        Fastify->>Razorpay: POST /v1/orders (Create Order ₹675.00)
        Razorpay-->>Fastify: Return razorpay_order_id
        Fastify->>Supabase: INSERT INTO orders (status: 'PENDING')
        Fastify-->>WebApp: 201 Created (UPI Deep-Link Payload)
    else Lock Failed (Contention)
        Fastify-->>WebApp: 409 Conflict (Retry Queue Backoff)
    end

    WebApp->>Attendee: Launches Native UPI App (PhonePe/GPay/Paytm)
    Attendee->>Razorpay: Authorizes Payment with UPI MPIN
    Razorpay->>Fastify: POST /api/v1/webhooks/razorpay (payment.captured)

    Fastify->>Fastify: Verifies X-Razorpay-Signature (HMAC-SHA256)
    Fastify->>Redis: SETNX processed:{paymentId} 1 (Idempotency Guard)
    
    Fastify->>Supabase: BEGIN TRANSACTION
    Fastify->>Supabase: UPDATE orders SET status = 'SUCCESS'
    Fastify->>Supabase: UPDATE ticket_tiers SET seats_sold = seats_sold + 4
    Fastify->>Supabase: INSERT INTO tickets (4 Records with Unique TOTP Seeds)
    Fastify->>Supabase: COMMIT TRANSACTION

    Fastify->>Redis: DEL hold:order:{orderId}
    Fastify->>WhatsApp: POST /v1/messages (Dispatches Dynamic PDF Passes)
    WhatsApp-->>Attendee: Delivers Passes via WhatsApp with Live Link
    Fastify-->>Razorpay: 200 OK (Webhook Acknowledged)
```

---

### 8.2 Promoter Rapid POS Cash Issuance
10-second rapid issuance workflow for physical cash sales by campus promoters:

```mermaid
sequenceDiagram
    autonumber
    actor Buyer as Student Buyer
    actor Promoter as Campus Promoter
    participant PosApp as Promoter POS PWA
    participant Fastify as Fastify API
    participant Redis as Upstash Redis
    participant Postgres as Supabase PostgreSQL
    participant WhatsApp as WhatsApp Cloud API

    Buyer->>Promoter: Hands ₹200 Paper Currency Note
    Promoter->>PosApp: Inputs Name, Phone, Roll No & Taps "Issue Cash Pass"
    PosApp->>Fastify: POST /api/v1/promoters/pos/issue-cash-ticket (Clerk JWT)

    Fastify->>Redis: INCRBYFLOAT promoter:float:{eventId}:{promoterId} 200.00
    alt Float Balance <= ₹10,000
        Fastify->>Postgres: BEGIN TRANSACTION
        Fastify->>Postgres: SELECT seats_sold FROM ticket_tiers WHERE id = ? FOR UPDATE
        Fastify->>Postgres: INSERT INTO orders (rail: 'PROMOTER_CASH', gross: 200.00)
        Fastify->>Postgres: INSERT INTO promoter_cash_ledger (host_payable: 180.00, comm: 20.00)
        Fastify->>Postgres: UPDATE ticket_tiers SET seats_sold = seats_sold + 1
        Fastify->>Postgres: INSERT INTO tickets (1 Ticket with RFC 6238 Secret)
        Fastify->>Postgres: COMMIT TRANSACTION

        Fastify->>WhatsApp: Send Instant Pass Link to Buyer Phone
        WhatsApp-->>Buyer: Delivers Ticket via WhatsApp
        Fastify-->>PosApp: 201 Created (Float Balance: ₹6,800.00 / ₹10,000)
        PosApp-->>Promoter: Displays Green Checkmark & Badge Serial Code
    else Float Balance > ₹10,000
        Fastify->>Redis: INCRBYFLOAT promoter:float:{eventId}:{promoterId} -200.00
        Fastify-->>PosApp: 403 Forbidden (Float Limit Exceeded)
        PosApp-->>Promoter: Warning: "Cash Float Cap Reached. Hand cash to host."
    end
```

---

### 8.3 Offline Gate Scan & BLE Gossip Propagation
Gate admission and immediate peer-to-peer tombstone synchronization across scanners during a cellular network outage:

```mermaid
sequenceDiagram
    autonumber
    actor Attendee as Attendee
    actor Bouncer1 as Gate 1 Bouncer
    participant Scanner1 as Gate 1 Scanner App
    participant BleRadio as BLE 5.0 Radio Mesh
    participant Scanner2 as Gate 2 Scanner App
    actor Bouncer2 as Gate 2 Bouncer

    Attendee->>Scanner1: Presents Dynamic TOTP Pass (15s Window)
    Scanner1->>Scanner1: Hardware Camera captures QR Code
    Scanner1->>Scanner1: Reads Encrypted Local SQLite Manifest (SQLCipher)
    Scanner1->>Scanner1: Computes RFC 6238 TOTP with Secret Seed (<10ms)

    alt TOTP Match & Status == 'VALID'
        Scanner1->>Scanner1: UPDATE offline_tickets SET status = 'SCANNED'
        Scanner1->>Scanner1: Increments Lamport Clock (L1 = L1 + 1)
        Scanner1-->>Bouncer1: Green Flash + Haptic Vibrate: "ADMITTED"
        
        Scanner1->>BleRadio: Broadcasts 16-Byte Gossip Packet (0x01 TOMBSTONE)
        BleRadio-->>Scanner2: Ingests 16-Byte Packet (<120ms via Radio)
        Scanner2->>Scanner2: Matches ticket_id_hash in Local SQLite
        Scanner2->>Scanner2: UPDATE offline_tickets SET status = 'SCANNED'
        Scanner2->>Scanner2: Synchronizes Lamport Clock (L2 = max(L2, L1) + 1)
    else Pass Already Scanned (Duplicate Attempt)
        Scanner1-->>Bouncer1: Red Flash + Siren Alert: "ALREADY SCANNED AT GATE 2"
    end

    opt Attendee Attempts Immediate Second Entry at Gate 2
        Attendee->>Scanner2: Presents Duplicate Pass
        Scanner2->>Scanner2: Checks Local SQLite -> Status is 'SCANNED'
        Scanner2-->>Bouncer2: Immediate Red Alarm: "FRAUD DETECTED - DENIED"
    end
```

### 8.4 Emergency Event Cancellation & Promoter Cash Float Reversal
Orchestrates bulk ticket revocation, automated online gateway refunds, and physical promoter cash liability reconciliation:

```mermaid
sequenceDiagram
    autonumber
    actor Host as Lead Event Host (Aarav)
    participant OrganizerOS as Organizer Command Center
    participant Fastify as Fastify API Engine
    participant Supabase as Supabase PostgreSQL 17
    participant Razorpay as Razorpay Route API
    actor Promoter as Student Promoter (Priya)
    actor Student as Attendee (Rohan)

    Host->>OrganizerOS: Initiates "Cancel Event & Issue Refunds"
    OrganizerOS->>Fastify: POST /api/v1/events/:id/cancel
    Fastify->>Supabase: SELECT record_event_cancellation(eventId, hostUserId, reason)
    
    activate Supabase
    Supabase->>Supabase: UPDATE events SET status = 'CANCELLED'
    Supabase->>Supabase: UPDATE tickets SET status = 'revoked' (All active passes)
    Supabase->>Supabase: UPDATE ticket_tiers SET seats_sold = 0
    Supabase->>Supabase: Partition Cash vs Online Orders
    Supabase->>Supabase: INSERT INTO promoter_refund_liabilities (Unsettled Cash Float vs Settled Host Cash)
    Supabase-->>Fastify: Returns Revoked Counts & Refund Liability Manifest
    deactivate Supabase

    par Online Orders Gateway Refund
        Fastify->>Razorpay: POST /v1/payments/{paymentId}/refund (Batch online orders)
        Razorpay-->>Student: 100% UPI Refund credited to bank within 2-4 hrs
    and Physical Cash Promoter Reversal Flow
        Fastify-->>Promoter: Automated WhatsApp/SMS: "Event cancelled. ₹6,766 cash float liability assigned."
        Fastify-->>Student: Automated WhatsApp/SMS: "Pass revoked. 6-digit Cash Refund Code: 492810"
        
        Student->>Promoter: Meets Priya at campus canteen with 6-Digit OTP: 492810
        Promoter->>OrganizerOS: Enters Ticket ID & OTP in Promoter POS
        OrganizerOS->>Fastify: POST /api/v1/promoters/refund-settlement
        Fastify->>Supabase: SELECT reconcile_promoter_cash_refund(ticketId, promoterId, otp)
        
        activate Supabase
        Supabase->>Supabase: Verifies OTP against ticket cryptographic signature
        Supabase->>Supabase: UPDATE tickets SET status = 'refunded'
        Supabase->>Supabase: Decrements promoter_refund_liabilities
        Supabase->>Supabase: Decrements promoter_profiles.current_cash_float
        Supabase->>Supabase: Records Double-Entry Transfer (Credit PROMOTER_CASH, Debit HOST_RECEIVABLE)
        Supabase-->>Fastify: Returns Refunded Amount & Updated Liability
        deactivate Supabase
        
        Fastify-->>OrganizerOS: Success Confirmation (Receipt generated)
        Promoter->>Student: Hands over physical ₹199 paper currency notes
    end
```

### 8.5 Dual-Rail Ticket Notification & Multi-Rail Fallback Engine
Guarantees pass delivery to attendees regardless of WhatsApp availability, phone number registration, or cellular network status:

```mermaid
sequenceDiagram
    autonumber
    participant Fastify as Fastify API (Webhook/POS)
    participant QStash as Upstash QStash Worker
    participant Worker as Fastify Notification Worker
    participant MetaWA as Meta WhatsApp Cloud API
    participant SMS as Fast2SMS / MSG91 DLT Gateway
    actor Attendee as Attendee Phone (Rohan)
    participant Dexie as Browser Offline Vault (Dexie.js)

    Fastify->>Dexie: Writes Pass Payload to client IndexedDB immediately on checkout success
    Fastify->>QStash: Enqueues ticket delivery task (ticketId, phone, passHash)
    QStash->>Worker: POST /api/v1/notifications/dispatch-pass
    
    Worker->>MetaWA: POST /v18.0/{phone_id}/messages (Template: pass_dispatch)
    
    alt Meta WhatsApp Delivery Success (200 OK)
        MetaWA-->>Attendee: Instant WhatsApp Message with interactive PDF pass & dynamic link
        Worker-->>QStash: Acknowledge Job Completed
    else User Not on WhatsApp (Error 131026) OR Timeout >90s
        MetaWA-->>Worker: HTTP 400 (Error 131026: Recipient phone not registered on WhatsApp)
        Worker->>Worker: Detects WhatsApp failure; Triggers Secondary Fallback Rail
        Worker->>SMS: POST /api/v1/sms/send (Transactional DLT Shortlink Route)
        SMS-->>Attendee: SMS: "Tick8s Pass ready for Genesis Fest: https://tick8s.in/p/a1b2c3d4 - View offline."
        Worker-->>QStash: Acknowledge Job Completed (Fallback logged)
    end

    opt Attendee Experiences 0 kbps Cellular Blackout
        Attendee->>Dexie: Opens PWA at venue gate with zero data
        Dexie-->>Attendee: Renders Dynamic 15s TOTP Pass instantly from local IndexedDB cache
    end
```

---

## 9. API Design Standards & Security Architecture

All REST endpoints conform to strict enterprise conventions, utilizing semantic HTTP verbs, uniform JSON error envelopes, and compile-time input validation via **Zod 4**.

### 9.1 Versioned REST API Route Conventions
- **Prefix Standard:** All endpoints reside under `/api/v1/`.
- **Resource Naming:** Lowercase, hyphen-separated plural nouns (`/api/v1/ticket-tiers`, `/api/v1/promoters`).
- **HTTP Status Codes:**
  - `200 OK`: Successful synchronous retrieval or state modification.
  - `201 Created`: Successful resource creation (order initialized, ticket provisioned).
  - `400 Bad Request`: Zod validation failure or malformed payload.
  - `401 Unauthorized`: Missing or invalid Clerk JWT bearer token.
  - `403 Forbidden`: Insufficient RBAC permission or cash float limit exceeded.
  - `409 Conflict`: Resource contention (seat tier sold out, duplicate idempotent submission).
  - `429 Too Many Requests`: Rate limit threshold exceeded.

---

### 9.2 Request & Response Schema Validation (Zod 4)
Endpoints are protected by strict schema contracts:

```typescript
// packages/types/src/zod-schemas.ts
import { z } from 'zod';

export const initiateOrderSchema = z.object({
  eventId: z.string().uuid({ message: 'Valid Event UUID required' }),
  tierId: z.string().uuid({ message: 'Valid Ticket Tier UUID required' }),
  quantity: z.number().int().min(1).max(10),
  attendeeName: z.string().min(2).max(100),
  attendeePhone: z.string().regex(/^\+91[6-9]\d{9}$/, { message: 'Valid Indian +91 phone required' }),
  attendeeRollNo: z.string().max(50).optional(),
  attendeeInstitution: z.string().max(100).optional(),
  referralCode: z.string().max(20).optional(),
});

export type InitiateOrderInput = z.infer<typeof initiateOrderSchema>;
```

---

### 9.3 Authentication & Role-Based Access Control (RBAC) Middleware
Incoming requests are verified statelessly against Clerk's remote JWKS endpoint:

```typescript
// packages/api-core/src/plugins/rbac.ts
import { FastifyRequest, FastifyReply } from 'fastify';

export function requireRole(allowedRoles: string[]) {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'MISSING_BEARER_TOKEN' });
    }

    const token = authHeader.split(' ')[1];
    // Verified against cached JWKS
    const userRole = (req as any).user?.metadata?.role || 'attendee';

    if (!allowedRoles.includes(userRole)) {
      return reply.status(403).send({
        error: 'INSUFFICIENT_PERMISSIONS',
        message: `Role '${userRole}' is not authorized to access this resource`,
      });
    }
  };
}
```

---

### 9.4 Webhook Cryptographic Verification
Webhooks from external providers must pass raw-body HMAC checks before any database modification occurs:

```typescript
// Razorpay HMAC-SHA256 Signature Validator
import { createHmac } from 'crypto';

export function verifyRazorpaySignature(rawBody: string, signature: string, secret: string): boolean {
  const expectedSignature = createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  return expectedSignature === signature;
}
```

---

### 9.5 Distributed Rate Limiting & Anti-DDoS
Rate limits are applied at the edge using `@upstash/ratelimit` with sliding windows:
- **Public Discovery Routes:** 100 requests per minute per IP.
- **Order Initiation (`/orders/initiate`):** 10 requests per 30 seconds per IP.
- **Promoter Cash POS (`/promoters/pos/*`):** 30 requests per minute per authenticated promoter.

---

## 10. Deployment Topology, Keepalive & Observability

```mermaid
graph TD
    subgraph VercelEdge["Vercel Global Edge Network (Frontend CDN)"]
        VercelWeb["Next.js 16 Edge Deployments<br/>• web-consumer (bom1 Mumbai)<br/>• web-organizer<br/>• pwa-promoter<br/>Turbopack Optimized Static Chunks"]
    end

    subgraph RenderPaaS["Render Web Service (Compute Engine)"]
        FastifyApp["Fastify 5 Node.js 24 LTS Container<br/>Region: Singapore / Frankfurt<br/>512MB RAM Ceiling<br/>Pino High-Throughput Structured Logging"]
    end

    subgraph MonitoringPillars["Observability, Cron & Backups"]
        Sentry["Sentry Error Tracking<br/>Crash & Exception Telemetry"]
        QStashPing["Upstash QStash Keepalive<br/>Pings /api/v1/health every 10m"]
        GitHubBackup["GitHub Actions Cron / Supabase Storage<br/>Nightly pg_dump Cold Snapshots"]
    end

    VercelWeb -->|"API Calls (HTTPS)"| FastifyApp
    QStashPing -->|"HTTP Keepalive Ping"| FastifyApp
    FastifyApp -->|"Exceptions & Traces"| Sentry
    FastifyApp -.->|"Nightly Database Dumps"| GitHubBackup
```

### 10.1 Production Environment Deployment Specifications

#### 1. Frontend Web Applications (Vercel Edge Network)
- **Runtime:** Vercel Edge Runtime for lightweight routes; Node.js serverless functions for dynamic SSR.
- **Edge Regions:** Preferred routing to Mumbai (`bom1`) edge nodes to ensure sub-50ms render times across Indian telecom providers (Jio, Airtel, Vi, BSNL).
- **Asset Caching:** Immutable HTTP caching headers for static chunks: `Cache-Control: public, max-age=31536000, immutable`.
- **Service Worker:** Offline PWA caching strategy via Workbox/Serwist, storing consumer ticket passes in browser IndexedDB.

#### 2. Backend API Microservice (Render Web Service)
- **Runtime:** Native Node.js 24 LTS runtime (`v24.18.0`).
- **Memory Ceiling:** 512MB RAM ceiling strictly maintained by avoiding memory-intensive in-process PDF rendering (offloaded to client-side HTML5 canvas / jsPDF / browser print generation; zero VPS needed).
- **Graceful Shutdown:** Process traps `SIGTERM` and `SIGINT` signals, closing the Supavisor database pool and active Fastify listeners within 5,000ms.

#### 3. Structured Observability & Telemetry
- **Structured Logging:** Fastify’s native **Pino** logger generates structured JSON logs formatted with correlation IDs (`reqId`), execution durations, and HTTP status codes.
- **Client Telemetry & Business KPI Ingestion (<150KB Mobile JS Budget)**:
  - *Zero Monolithic SDK Invariant*: To strictly safeguard the 150KB initial JS bundle budget on budget Android hardware, the heavy `posthog-js` SDK is never statically loaded on mobile.
  - *Lightweight Beacon Client*: Web apps use `navigator.sendBeacon('/api/v1/telemetry/ingest')` with an in-memory queue flushed on idle frames (`requestIdleCallback`).
  - *PostHog Forwarder*: Fastify backend ingests clean beacon batches, validates zero PII, and forwards events asynchronously to PostHog HTTP Ingestion API.
  - *Instrumented Funnels*: Checkout step transitions, drop-off reasons, squad pass volume discounts, PWA offline vault views, gate scan latencies, and BLE gossip propagation times.
- **Error Tracking:** Sentry SDK hooks into Fastify's `setErrorHandler`, automatically scrubbing sensitive payment tokens, UPI PINs, and personal phone numbers before transmitting error traces.
- **Cold Disaster Recovery:** An automated GitHub Actions scheduled cron workflow dumps the Supabase PostgreSQL database nightly, GPG-encrypts the archive, and stores the `.sql.gz` snapshot in private GitHub repository releases/workflow artifacts or a dedicated Supabase Storage bucket, providing complete disaster recovery at zero cost with zero credit card required (no Oracle Cloud or VPS required).

---

## 11. Architectural Compliance & Engineering Sign-Off

This document constitutes the official, authoritative architectural blueprint for Tick8’s™. Every subsystem, database migration, API route, and cryptographic routine specified herein must be implemented in exact alignment with the technical standards established in this specification.

*Signed and Approved for Production MVP Implementation:*  
**Chief Software Architect & Lead Distributed Systems Engineer**  
*Tick8’s™ Engineering Operating Group — Sasaram Pilot & Tier-2/3 Regional Rollout*
