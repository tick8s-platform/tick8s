# Tick8’s™ — Master Project Overview & Technical Architecture Guide
**The Hyperlocal Event Management OS & Hybrid Ticketing Infrastructure**  
*Document Version: 3.1 (Complete Architectural & Implementation Specification)*  
*Target Territory: Genesis Fest (Sasaram) → Bihar & Eastern UP Coaching Hubs → Pan-India Tier-2/3*  
*Zero-Cost Bootstrapping Blueprint:* [launch_strategy.md](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/launch_strategy.md)

---

## 1. Executive Summary & Product Vision

### 1.1 What is Tick8’s?
**Tick8’s™** is a mobile-first, edge-resilient event management operating system and hybrid ticketing infrastructure engineered specifically for the ground realities of **Bharat’s Tier-2, Tier-3, and student coaching hubs** (starting in Sasaram, Dehri-on-Sone, Gaya, and expanding across Patna, Varanasi, and Kota).

Existing ticketing giants (BookMyShow, Paytm Insider) and global enterprise event software (Eventpadi, Cvent) are built for metro multiplexes and corporate conventions. They collapse in Bharat due to four flawed assumptions: reliable high-speed cellular networks, 100% digital card adoption, massive upfront SaaS subscription budgets, and trained venue security crews.

Tick8’s provides a **100% Free / 0% Upfront Host Cost** model, unifying enterprise project management rigor with an indestructible zero-network gate defense, campus ambassador cash reconciliation, and viral student distribution loops.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                             TICK8'S™ APPLICATION ECOSYSTEM                                 │
├─────────────────────────┬─────────────────────────┬─────────────────────────┬───────────────┤
│ 1. CONSUMER PWA (7)     │ 2. PROMOTER POS (4)     │ 3. ORGANIZER OS (9)     │ 4. SCANNER (5)│
├─────────────────────────┼─────────────────────────┼─────────────────────────┼───────────────┤
│ • Neon Homepage         │ • Dashboard & Quotas    │ • Workspace & Setup     │ • PIN Login   │
│ • Search & Explore      │ • Affiliate Link Gen    │ • 8-Step Studio Suite   │ • Mesh Status │
│ • Event Details Page    │ • Mobile POS Terminal   │ • Project Plan (Kanban) │ • Camera View │
│ • Smart Checkout        │ • Cash Float & Settle   │ • Live Event Odometer   │ • Scan Result │
│ • UPI Split-Pay Modal   │                         │ • Promoter Cash Ledger  │ • Wristband   │
│ • Digital Pass Wallet   │                         │ • Guest Directory       │   Fast-Pair   │
│ • My Tickets & Profile  │                         │ • Agency Marketplace    │               │
│                         │                         │ • RBAC Permissions      │               │
│                         │                         │ • Settlements & Payouts │               │
└─────────────────────────┴─────────────────────────┴─────────────────────────┴───────────────┘
```

---

## 2. The Four Inviolable Architectural Pillars

| Pillar | Bharat Ground Reality | Existing Platform Failure | The Tick8’s Engineering Solution |
| :--- | :--- | :--- | :--- |
| **1. Zero-Network Gate Defense** | 3,000–10,000 students assemble at grounds; cellular towers jam (**0 kbps** throughput). | Cloud-dependent scanners freeze; gates stall with HTTP timeout errors and queue unrest. | **3-Tier Mesh (Cloud WebSocket → Local AES-256 SQLite → P2P BLE Gossip Mesh):** Scans validate in **<150ms** across all gate nodes within an 80m radius with zero cellular connection. |
| **2. Hybrid POS & Cash Escrow** | Over **60% of students** buy tickets with physical cash via coaching peers and campus friends. | Eventpadi requires manual typing; BookMyShow rejects cash; zero promoter theft protection. | **Dual-Flow POS Engine:** Promoters share trackable digital links or collect cash on-device with daily float caps (₹10,000) and cryptographic OTP handoff settlements. |
| **3. 0% Cost to Host** | Student fests and local cultural events operate on shoestring budgets. | Eventpadi charges **₦500,000 (~₹32,000+) upfront**; BookMyShow takes **10–15% commission**. | **100% Free for Hosts.** Platform is funded via a transparent **5%–8% attendee convenience fee**, plus high-margin turnkey creative/technical agency services and physical RFID wristbands. |
| **4. Anti-Fraud & Gate Shrinkage** | 18%–35% gate shrinkage from forwarded WhatsApp ticket screenshots and passbacks. | Static QR codes can be screenshotted and shared across unlimited attendees. | **Dynamic TOTP Rotating QR:** QR regenerates every 15s with roll-number watermark. Bouncers fast-pair tamper-evident serialized Tyvek/RFID wristbands in 0.5s. |

---

## 3. The Hybrid Point-of-Sale (POS) & Affiliate Engine

This core architecture transforms campus student ambassadors into an organized, trackable sales force:

```
                          ┌────────────────────────────────────────┐
                          │   ORGANIZER PROMOTER MANAGEMENT HUB    │
                          │   - Sets Target Quotas (e.g., 50 tix)  │
                          │   - Sets Commission (e.g., 10%)        │
                          │   - Sets Max Cash Float (₹10,000)      │
                          └───────────────────┬────────────────────┘
                                              │
                      ┌───────────────────────┴───────────────────────┐
                      │                                               │
                      ▼                                               ▼
         ┌─────────────────────────┐                     ┌─────────────────────────┐
         │         FLOW 1          │                     │         FLOW 2          │
         │   THE AFFILIATE MODEL   │                     │  THE DIGITAL POS MODEL  │
         │ (Trackable Digital Link)│                     │  (On-Device In-Person)  │
         └────────────┬────────────┘                     └────────────┬────────────┘
                      │                                               │
                      ▼                                               ▼
          Shared via WhatsApp / SMS                       Buyer Standing in Front
          Buyer clicks & pays online                      Promoter opens app, types info
          (Razorpay / UPI / Cards)                                    │
                      │                                 ┌─────────────┴─────────────┐
                      │                                 ▼                           ▼
                      │                         [ Physical Cash ]            [ On-Screen QR ]
                      │                         Logged against float         Buyer scans UPI QR
                      │                                 │                           │
                      ▼                                 └─────────────┬─────────────┘
          Sale instantly credited                                     ▼
          to promoter's quota & badge                     Instant WhatsApp Digital Pass
          Organizer tracks on Dashboard                   Dispatched directly to Buyer!
```

---

## 4. Complete Application Catalog (25 Pages Across 4 Apps)

### Application Suite 1: Consumer Web App (PWA) — 7 Pages
1. **Hyperlocal Discovery Homepage (`/`):** Engineered with 100% fidelity to `Context/Homepage/` (`Homepage.pdf`, `homepage_mockup.png`, parts 1–4). Features deep Obsidian base (`#090D16`), Electric Mint accents (`#00FFA3`), top navigation dock (`tick8's` logo, `📍 Sasaram, BR ⌄`, `⌘K` global search, `Host an Event`, `Book Tickets ⚡` CTA, profile avatar), sticky category subnav (`DANDIYA`, `FESTS`, `SPORTS`, `THEATER`, `MUSIC`, `COMEDY` | `MY TICKETS`, `OFFERS`), 3D Coverflow stage with concert crowd pyrotechnics banner and "BOOK TICKETS" pill button, "Explore Events." 6-card glassmorphic grid with transparent 3D green isometric icon slots (*Music, Nightlife, Comedy, Theatre, Food & Drinks, Social Mixers* — awaiting user design assets with glowing SVG fallbacks), "Artists in your District" carousel with glowing double neon mint rings (*Aarav Sharma, Sukhvinder Singh, Kabir Mehta, Rohit Roy, Adit Sen, VJ Aryan ✨*), "All Events 🟢" 4-column card grid with filter chips (`Filters ⌄`, `Today`, `Tomorrow`, `This Weekend`, `Under 10 km`, `Comedy`, `Standups`), tabular price indicators (`₹399 onwards`), centered "LOAD MORE" button, and 5-column footer with App Download QR card ("Scan to Download", "Available on iOS & Android") and 6 mint social buttons.
2. **Global Search & Explore (`/search`):** Instant search (<20ms) powered by Supabase PostgreSQL 17 FTS + `pg_trgm` fuzzy matching and client-side instant filtering (100% credit-card-free; zero VPS), GPS distance slider (5km–50km), and interactive map/grid view.
3. **Event Detail Page (`/events/:slug`):** 16:9 banner video teaser, doors-open countdown clock, hourly agenda, Google Maps venue navigation, performer bios, and live social proof.
4. **Smart Checkout (`/checkout/:eventId`):** Interactive seat odometer, automatic group volume discounts (*Buy 4+ → 20% OFF*), coaching roll-number verification, and transparent fee breakdown.
5. **Native UPI Split-Payment Modal:** 30-minute Redis seat lock, contact picker to dispatch WhatsApp deep-links, and live visual checkmarks as friends approve via PhonePe/GPay.
6. **Digital Pass & Ticket Wallet (`/tickets/:ticketId`):** 15-second rotating TOTP QR code, student roll-number watermark, PWA offline service worker caching, and 1-tap Apple/Google Wallet export.
7. **User Profile & Ticket History (`/profile`):** Active and past passes, GST-compliant tax invoices, and saved squads.

### Application Suite 2: Promoter POS & Campus Ambassador App — 4 Pages
8. **Promoter Dashboard & Leaderboard (`/promoter/dashboard`):** Target quota dial (*34 / 50 Tickets Sold*), earnings metrics (*Cash in Hand*, *Commission Earned*, *Total Volume*), and campus rankings.
9. **Affiliate Digital Link Generator (`/promoter/links`):** 1-tap custom referral link generator with pre-formatted WhatsApp promotional messages and live click/conversion counters.
10. **Digital POS In-Person Checkout (`/promoter/pos`):** 10-second rapid form (Name, Phone, Roll Number, Tier); supports physical cash (logged to float) or on-screen dynamic UPI QR; auto-dispatches passes to buyer WhatsApp.
11. **Cash Float & Daily Settlement (`/promoter/settlement`):** Visual meter of cash held vs limit (₹10,000), cash drop-off audit modal, and 6-digit OTP verification handshake with the host.

### Application Suite 3: Organizer Command Center (Web OS) — 9 Pages
12. **Host Workspace & Setup (`/organizer/workspaces`):** Multi-tenant workspace management, organization branding, bank IFSC automated verification, and scoped API keys (HMAC-SHA256).
13. **8-Step Event Creation & Studio Suite (`/organizer/events/new`):** Logistics, multi-ratio media studio (16:9, 4:3, 2.39:1, 2.75:1), performer riders, custom questionnaires, bouncer PIN provisioning, sponsor tiers, and the **1-Click Police/SDO Compliance Engine** (auto-drafts administrative NOC letters).
14. **Project Plan OS (248-Task Command Room) (`/organizer/events/:id/plan`):** 5-column Kanban board across 9 Departmental Workstreams (*Registration, Speakers, Sponsors, Exhibitors, Marketing, Accreditation, Logistics, Production, Post-Event*), automated risk warnings, and circular event readiness dial.
15. **Live Event Day Odometer (`/organizer/events/:id/live`):** Ingress speed meters (attendees/min per gate), zone occupancy percentages, and instant duplicate scan alert modals.
16. **Promoter Management & Central Cash Ledger (`/organizer/events/:id/promoters`):** Real-time visibility into physical cash held in the field by ambassadors with OTP clearing terminal.
17. **Attendee & Guest Management Drawer (`/organizer/events/:id/attendees`):** Searchable guest directory, multi-day accreditation check-ins (Day 1, 2, 3), and 1-click WhatsApp pass re-dispatch.
18. **Turnkey Agency Marketplace ("Hire Us") (`/organizer/marketplace`):** In-house agency bookings (motion graphics, WhatsApp bots, drone aftermovies, bouncers) + local vendor directory + white-label venue SaaS pitching.
19. **Organization Settings & Granular RBAC Matrix (`/organizer/settings/team`):** Scoped permissions across Zones, Messages, Transactions, and Financial Settlements.
20. **Financial Settlements & Payouts (`/organizer/finances`):** Breakdown of online UPI gateway funds vs physical cash collected; 0% host cost verification; automated NEFT/IMPS remittance logs.

### Application Suite 4: Gate Security & Bouncer Scanner App — 5 Pages
21. **Bouncer PIN Login (`/scanner/login`):** 4-digit temporary PIN entry on a large numpad; designated gate selection (Gate 1 North, Gate 2 VIP, Backstage).
22. **Offline Manifest Sync & Mesh Status (`/scanner/sync`):** Pre-event AES-256 encrypted SQLite manifest download (<3MB for 3,500+ records) and live BLE peer node status.
23. **Live Scanner Viewfinder (`/scanner/viewfinder`):** High-contrast pitch-black night UI, sub-150ms scan speed, and 1-tap torch toggle.
24. **Scan Result Feedback (`/scanner/result`):**
    - 🟢 **Green Strobe:** Valid pass + Name, Tier (VIP/General), and Seat Zone.
    - 🔴 **Crimson Strobe + Siren Alarm:** Duplicate pass attempt with exact gate and timestamp of initial scan.
    - 🟡 **Amber Alert:** Wrong gate redirection.
    - 🔵 **Blue Notice:** Inspect physical coaching identity card.
25. **Physical Credential Fast-Pairing (`/scanner/wristband`):** 1-tap binding of serialized Tyvek or RFID wristbands to attendee records in 0.5s.

---

## 5. Technical Topology & Recommended Codebase Architecture

### 5.1 Monorepo Structure (Turborepo + pnpm)
```
tick8s/
├── apps/
│   ├── web-consumer/           # Next.js 16 (React 19) App Router: Discovery, Checkout, PWA Wallet
│   ├── web-organizer/          # Next.js 16 (React 19): Command Center, 8-Step Studio, Kanban PM OS
│   ├── pwa-promoter/           # Next.js 16 / Vite PWA: Mobile POS Terminal, Cash Float Hub
│   └── mobile-scanner/         # Flutter / Dart: Offline SQLite Cipher & BLE Gossip Mesh
├── packages/
│   ├── database/               # Supabase PostgreSQL schema (Kysely/Prisma migrations & seeds)
│   ├── api-core/               # Fastify 5 / Node.js 24 LTS microservices & controllers
│   ├── crypto/                 # HMAC-SHA256, 15s Dynamic TOTP, AES-256 Manifest Cipher
│   ├── ui/                     # Shared Tailwind CSS v4 design tokens, Chamfered Cards, Glow Badges
│   └── types/                  # Shared TypeScript interfaces, Zod schemas, OpenAPI specs
├── docker-compose.yml          # PostgreSQL 17 + Redis Local Emulator (Card-Free Local Dev)
└── turbo.json
```

### 5.2 System Container Architecture
```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                          TICK8'S™ DISTRIBUTED SYSTEM TOPOLOGY                               │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│   [ CLIENT TIERS — HOSTED ON VERCEL FREE HOBBY TIER ]                                       │
│   • Consumer Web App (PWA): Next.js 16, React 19, Tailwind CSS v4, Zustand 5, Lucide Icons  │
│   • Organizer Web Dashboard: Next.js 16, App Router, Kanban Workstreams, RBAC Matrix        │
│   • Promoter Mobile POS PWA: Next.js 16 PWA, Offline LocalStorage Ledger                    │
│   • Native Bouncer App: Flutter / Dart (Standalone APK), Local SQLite, BLE Mesh             │
│                                                                                             │
│   [ AUTH & IDENTITY TIER — CLERK FREE TIER (10K MAU) ]                                      │
│   • Clerk Auth v7: Passwordless Phone/SMS OTP, Multi-Tenant Organizations & Webhooks        │
│                                                                                             │
│   [ API GATEWAY & BACKEND SERVICES — HOSTED ON RENDER FREE TIER ]                           │
│   • Fastify 5 / Node.js 24 LTS API Microservice (High-throughput, Zod 4 validation)         │
│   • Scoped JWT & HMAC Request Verification, Webhook Handlers (Clerk, Razorpay)              │
│   • Keepalive Cron Ping (Prevents Render 15-min idle spin-down during event hours)          │
│                                                                                             │
│   [ CACHE, LOCKS & RATE LIMITING — UPSTASH SERVERLESS REDIS FREE TIER ]                     │
│   • Upstash Redis REST/TCP: 30-min Seat Reservation Locks, Promoter Daily Cash Floats       │
│   • @upstash/ratelimit v2: DDoS Protection & Checkout Concurrency Guard                     │
│                                                                                             │
│   [ PRIMARY DATA & OBJECT STORAGE — SUPABASE FREE TIER ]                                    │
│   • Supabase PostgreSQL 16/17: Managed DB with Row-Level Security (RLS) Multi-Tenancy       │
│   • Supabase Storage: Buckets for Multi-Ratio Banners (16:9, 4:3, 2.39:1) & Police NOC PDFs │
│   • Supabase Realtime: Postgres Replication Engine for Live Odometer Feeds                  │
│                                                                                             │
│   [ ZERO-CREDIT-CARD INFRASTRUCTURE — NO ORACLE CLOUD / NO VPS ]                             │
│   • Search: Supabase PostgreSQL 17 FTS (tsvector, GIN index, pg_trgm) + Client-Side Filter   │
│   • Media Processing: Client-Side Browser Canvas / Web Workers (Direct Supabase Storage 1GB) │
│   • Cold Backups: GitHub Actions Scheduled Cron Nightly pg_dump (Encrypted GPG Artifacts)    │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 5.3 Zero-Cost Production Cloud Infrastructure & Free-Tier Blueprint

Tick8’s is architected to operate at **₹0 upfront cloud expenditure**, exploiting generous production-grade free tiers across leading cloud infrastructure providers:

| Layer / Role | Cloud Provider | Free Tier Allocation | Architectural Purpose & Implementation in Tick8’s |
| :--- | :--- | :--- | :--- |
| **Frontend Hosting** | **Vercel** (Hobby) | Unlimited deployments, 100GB bandwidth, Edge CDN, Global SSL | Deploys all 3 web applications (`web-consumer`, `web-organizer`, `pwa-promoter`) using Next.js 16 App Router with instant edge invalidation and mobile PWA service workers. |
| **Backend API Engine**| **Render** (Free Web Service)| 512MB RAM, shared vCPU, automatic HTTPS, Git CI/CD | Hosts the high-throughput Fastify 5 / Node.js 24 LTS microservices (`packages/api-core`). Includes a 14-minute cron keepalive ping to eliminate spin-down latency during operational festival hours. |
| **Database & Media** | **Supabase** (Free Tier) | 500MB PostgreSQL 16 DB, 1GB File Storage, Supavisor Pooler | Primary relational datastore with strict Row-Level Security (RLS). Storage buckets store multi-ratio event posters and generated Police/SDO NOC PDFs. |
| **Auth & Identity** | **Clerk** (Free Tier) | 10,000 Monthly Active Users (MAU), Phone/SMS OTP, Roles | Manages user identity, passwordless mobile phone OTP logins, and multi-tenant organization switching. Syncs user profiles into Supabase via HMAC webhooks. |
| **Cache & Distributed Locks** | **Upstash** (Serverless Redis) | 10,000 commands/day, 256MB memory, global low-latency | Provides distributed Redis locks (`Redlock`) for 30-minute seat reservations, live promoter cash float tracking, and checkout rate-limiting via `@upstash/ratelimit`. |
| **Search, Media & Cold Backups** | **Zero-Card Free-Tier Stack** (Supabase FTS + Client Canvas + GitHub Actions) | Supabase 500MB DB (FTS + pg_trgm), 1GB Storage, GitHub Actions (2,000 CI/CD mins/mo) | **STRICTLY NO ORACLE CLOUD / NO VPS**: Oracle Cloud Always Free is completely excluded because it mandates a credit card for account verification that the developer does not possess. All workloads run card-free: search via Supabase PostgreSQL FTS & `pg_trgm`, banner transcoding in browser canvas, and cold backups via GitHub Actions cron. |

### 5.4 Verified Production Tech Stack & Version Manifest (Late 2026)

All core dependencies and tools have been cross-checked against active releases to ensure zero obsolescence, high compatibility, and optimal build performance:

| Category | Technology / Package | Target Version | Key Architectural Advantage in Tick8’s |
| :--- | :--- | :--- | :--- |
| **Runtime Environment** | **Node.js** | `v24.18.0` (Active LTS) | Native V8 performance improvements, enhanced built-in crypto performance for HMAC-SHA256, and native fetch stability. |
| **Package Manager & Monorepo** | **pnpm** + **Turborepo** | `pnpm ^12.16.1` • `turbo ^2.11.10` | Strict content-addressable dependency isolation, sub-second monorepo cache hits, and unified pipeline builds across apps and packages. |
| **Frontend Framework** | **Next.js** | `^16.4.3` | App Router server actions, React 19 compiler optimization, zero-waterfall streaming SSR, and edge PWA service workers. |
| **UI Library & Components** | **React** + **Lucide** | `react ^19.3.1` • `lucide-react ^1.66.0` | React 19 concurrent features, transitions for instant category filtering, and lightweight iconography. |
| **Styling Engine** | **Tailwind CSS** | `^4.3.3` | CSS-first `@theme` architecture without legacy config overhead; native lightning-fast CSS parsing and chamfered geometric clip-paths. |
| **Client State Management** | **Zustand** | `^5.0.16` | Lightweight (<1kB) client store for cart state, offline ticket storage, and optimistic UI updates. |
| **Backend Framework** | **Fastify** | `^5.12.7` | Industry-leading low-overhead Node.js server (>35k req/sec), native schema compilation, and modular plugin encapsulation. |
| **Authentication SDK** | **Clerk** | `@clerk/nextjs ^7.9.23` • `@clerk/backend ^3.26.5` | Turnkey phone SMS OTP authentication, automatic session token refresh, and multi-tenant organization switching. |
| **Database Client** | **Supabase JS** | `@supabase/supabase-js ^2.118.0` | Real-time Postgres change subscriptions, typed query builders, Supavisor connection pooling, and storage bucket management. |
| **Cache & Locks** | **Upstash Redis** | `@upstash/redis ^1.40.0` • `@upstash/ratelimit ^2.2.0` | Stateless HTTP/REST Redis client eliminating TCP socket connection limits in serverless and Render environments. |
| **Validation & Types** | **TypeScript** + **Zod** | `typescript ^7.0.2` • `zod ^4.6.7` | End-to-end type safety with instant request/response schema parsing and fast runtime validation. |

### 5.5 Harvested Open-Source GitHub Repositories & Functional Modules

To eliminate ~590+ hours of complex low-level engineering while maintaining our 100% proprietary dark glassmorphism / electric mint aesthetic, Tick8's integrates the battle-tested, permissively-licensed (MIT / Apache-2.0 / BSD) open-source GitHub repositories identified and verified in [`HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md):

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


---

## 6. Complete Production Database Schema (PostgreSQL 16 DDL)

Below is the complete, production-ready DDL schema with multi-tenant isolation, ENUMs, relational constraints, and performance indexes:

```sql
-- ============================================================================
-- TICK8'S™ MASTER PRODUCTION DDL SCHEMA (v3.1 ENTERPRISE & HYPERLOCAL)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ENUMS
CREATE TYPE event_lifecycle_status AS ENUM ('DRAFT', 'UPCOMING', 'LIVE', 'DOORS_OPEN', 'MEMORIES', 'SETTLED', 'ARCHIVED');
CREATE TYPE task_kanban_status AS ENUM ('PENDING', 'IN_PROGRESS', 'OVERDUE', 'BLOCKED', 'COMPLETED');
CREATE TYPE task_severity_level AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW');
CREATE TYPE payment_gateway_rail AS ENUM ('RAZORPAY_UPI', 'CASHFREE_SPLIT', 'PROMOTER_CASH', 'COMPLIMENTARY');
CREATE TYPE ticket_scan_status AS ENUM ('VALID', 'SCANNED', 'REVOKED', 'DUPLICATE_ATTEMPT');

-- 1. ORGANIZATIONS (Multi-Tenant Workspaces)
CREATE TABLE organizations (
    org_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    billing_plan VARCHAR(50) DEFAULT 'FREE_TIER',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. ROLES & RBAC PERMISSIONS
CREATE TABLE organization_roles (
    role_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(org_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions JSONB NOT NULL DEFAULT '{}'::jsonb, -- e.g. {"zones": ["VIEW","EDIT"], "finances": ["VIEW"]}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organization_members (
    member_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(org_id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    role_id UUID REFERENCES organization_roles(role_id),
    email VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. SCOPED DEVELOPER API KEYS
CREATE TABLE organization_api_keys (
    key_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(org_id) ON DELETE CASCADE,
    key_prefix VARCHAR(16) NOT NULL,
    secret_hash VARCHAR(255) NOT NULL,
    scopes TEXT[] NOT NULL DEFAULT '{"read:events","write:tickets"}',
    revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE
);

-- 4. EVENTS & LOGISTICS
CREATE TABLE events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(org_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    about_markdown TEXT,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    venue_name VARCHAR(255) NOT NULL,
    venue_address TEXT NOT NULL,
    google_maps_url TEXT,
    start_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_hours NUMERIC(4,2),
    banner_16_9_url TEXT,
    banner_4_3_url TEXT,
    banner_2_39_url TEXT,
    banner_2_75_url TEXT,
    status event_lifecycle_status DEFAULT 'DRAFT',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. PROJECT MANAGEMENT WORKSTREAMS & TASKS (248-Task OS)
CREATE TABLE project_workstreams (
    stream_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(event_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- Registration, Logistics, Accreditation, Production, etc.
    owner_id UUID REFERENCES organization_members(member_id),
    progress_percent INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_tasks (
    task_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(event_id) ON DELETE CASCADE,
    stream_id UUID REFERENCES project_workstreams(stream_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assignee_id UUID REFERENCES organization_members(member_id),
    status task_kanban_status DEFAULT 'PENDING',
    severity task_severity_level DEFAULT 'MEDIUM',
    due_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 6. SMART TICKET TIERS & GROUP PRICING
CREATE TABLE ticket_tiers (
    tier_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(event_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    badge_style VARCHAR(50) DEFAULT 'BLUE',
    base_price NUMERIC(10,2) NOT NULL,
    seat_capacity INT NOT NULL,
    seats_sold INT DEFAULT 0,
    min_group_purchase INT DEFAULT 1,
    max_group_purchase INT DEFAULT 10,
    group_discount_percentage NUMERIC(5,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. PROMOTER CASH HUB & FLOAT ESCROW
CREATE TABLE promoters (
    promoter_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(event_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    referral_code VARCHAR(50) UNIQUE NOT NULL,
    max_daily_float NUMERIC(10,2) DEFAULT 10000.00,
    current_cash_held NUMERIC(10,2) DEFAULT 0.00,
    commission_rate_percent NUMERIC(5,2) DEFAULT 10.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE promoter_cash_ledger (
    entry_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    promoter_id UUID REFERENCES promoters(promoter_id) ON DELETE CASCADE,
    amount_collected NUMERIC(10,2) NOT NULL,
    promoter_commission NUMERIC(10,2) NOT NULL,
    net_host_payable NUMERIC(10,2) NOT NULL,
    reconciled_with_host BOOLEAN DEFAULT FALSE,
    host_reconciliation_otp VARCHAR(6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. TICKETS & ZERO-NETWORK SCANNER MANIFEST
CREATE TABLE tickets (
    ticket_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(event_id) ON DELETE CASCADE,
    tier_id UUID REFERENCES ticket_tiers(tier_id),
    promoter_id UUID REFERENCES promoters(promoter_id),
    attendee_name VARCHAR(255) NOT NULL,
    attendee_phone VARCHAR(20) NOT NULL,
    attendee_roll_no VARCHAR(100),
    attendee_institution VARCHAR(255),
    totp_secret VARCHAR(64) NOT NULL,
    digital_signature TEXT NOT NULL,
    scan_status ticket_scan_status DEFAULT 'VALID',
    scanned_at TIMESTAMP WITH TIME ZONE,
    scanned_gate VARCHAR(100),
    scanned_by_bouncer VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. GATE SCANNERS & BOUNCER PROVISIONING
CREATE TABLE gate_scanners (
    scanner_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(event_id) ON DELETE CASCADE,
    bouncer_name VARCHAR(100) NOT NULL,
    temporary_pin_hash VARCHAR(255) NOT NULL,
    gate_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- PERFORMANCE INDEXES (SUB-20MS QUERIES & SYNCS)
CREATE INDEX idx_tickets_event_scan ON tickets(event_id, scan_status);
CREATE INDEX idx_tickets_phone ON tickets(attendee_phone);
CREATE INDEX idx_tasks_event_stream ON project_tasks(event_id, stream_id, status);
CREATE INDEX idx_promoter_ledger ON promoter_cash_ledger(promoter_id, reconciled_with_host);
```

---

## 7. Concrete Backend Implementation Specifications

### 7.1 Fastify TypeScript Ticket & Cash Issuance Controller
This controller manages atomic inventory allocation, Redis daily float validation, cryptographic signing, and asynchronous WhatsApp pass delivery:

```typescript
import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import crypto from 'node:crypto';
import { db } from '../db/client';
import { redis } from '../cache/redis';
import { generateTOTPSecret, signTicketPayload } from '../crypto/ticketSigner';
import { dispatchWhatsAppPass } from '../integrations/whatsappMeta';

const CashPassSchema = z.object({
  eventId: z.string().uuid(),
  tierId: z.string().uuid(),
  attendeeName: z.string().min(2),
  attendeePhone: z.string().regex(/^\+91[6-9]\d{9}$/),
  attendeeRollNo: z.string().optional(),
  attendeeInstitution: z.string().optional(),
  cashCollected: z.number().positive(),
});

export const promoterRoutes: FastifyPluginAsync = async (server) => {
  server.post('/issue-cash-pass', async (req: FastifyRequest, reply: FastifyReply) => {
    const promoter = req.user as { id: string; maxDailyFloat: number; commissionRate: number };
    const body = CashPassSchema.parse(req.body);

    // 1. Audit Daily Float Limits via Redis
    const currentFloat = await redis.get(`promoter:float:${promoter.id}`) || '0';
    if (parseFloat(currentFloat) + body.cashCollected > promoter.maxDailyFloat) {
      return reply.status(403).send({
        error: 'FLOAT_LIMIT_EXCEEDED',
        message: 'Promoter daily cash float exceeded. Reconcile physical cash with host to resume.'
      });
    }

    // 2. Atomic Transaction: Allocate Ticket & Update Ledger
    const result = await db.transaction(async (trx) => {
      // Check Tier Availability & Lock Inventory (SELECT ... FOR UPDATE)
      const tier = await trx('ticket_tiers')
        .where({ tier_id: body.tierId, event_id: body.eventId })
        .forUpdate()
        .first();

      if (!tier || tier.seats_sold >= tier.seat_capacity) {
        throw new Error('TIER_SOLD_OUT');
      }

      // Generate Cryptographic Seeds & Signatures
      const totpSecret = generateTOTPSecret();
      const ticketId = crypto.randomUUID();
      const digitalSig = signTicketPayload(ticketId, body.eventId, totpSecret);

      // Insert Ticket Record
      const [ticket] = await trx('tickets').insert({
        ticket_id: ticketId,
        event_id: body.eventId,
        tier_id: body.tierId,
        promoter_id: promoter.id,
        attendee_name: body.attendeeName,
        attendee_phone: body.attendeePhone,
        attendee_roll_no: body.attendeeRollNo,
        attendee_institution: body.attendeeInstitution,
        totp_secret: totpSecret,
        digital_signature: digitalSig,
        scan_status: 'VALID'
      }).returning('*');

      // Increment Seats Sold
      await trx('ticket_tiers')
        .where({ tier_id: body.tierId })
        .increment('seats_sold', 1);

      // Record in Promoter Cash Ledger
      const commission = (body.cashCollected * promoter.commissionRate) / 100;
      await trx('promoter_cash_ledger').insert({
        promoter_id: promoter.id,
        amount_collected: body.cashCollected,
        promoter_commission: commission,
        net_host_payable: body.cashCollected - commission,
        reconciled_with_host: false
      });

      return { ticket, commission };
    });

    // 3. Update Redis In-Memory Float
    await redis.incrbyfloat(`promoter:float:${promoter.id}`, body.cashCollected);

    // 4. Async Dispatch WhatsApp Digital Pass
    await dispatchWhatsAppPass({
      phone: body.attendeePhone,
      attendeeName: body.attendeeName,
      ticketId: result.ticket.ticket_id,
      totpSecret: result.ticket.totp_secret,
      eventId: body.eventId
    });

    return reply.status(201).send({
      status: 'SUCCESS',
      ticketId: result.ticket.ticket_id,
      commissionEarned: result.commission
    });
  });
};
```

---

## 8. Dynamic TOTP QR Algorithm & Gate Validation Rules

### 8.1 Cryptographic QR Generator (15-Second Window)
To eliminate WhatsApp screenshot forwarding and ticket shrinkage, passes generate an RFC 6238 TOTP QR code:

```typescript
import crypto from 'node:crypto';

export function generateDynamicQRPayload(ticketId: string, totpSecret: string): string {
  const timeStep = Math.floor(Date.now() / 1000 / 15); // 15-second rotation window
  const rawPayload = `${ticketId}:${timeStep}`;
  const hmac = crypto
    .createHmac('sha256', totpSecret)
    .update(rawPayload)
    .digest('hex')
    .substring(0, 16); // 16-char fast-scan token

  return `${ticketId}:${timeStep}:${hmac}`;
}
```

### 8.2 Gate Validation Logic (Clock-Skew Tolerant)
When the bouncer's camera decodes `${ticketId}:${timeStep}:${hmac}`:
1. Scanner computes current time step: $S_0 = \lfloor T_{\text{now}} / 15 \rfloor$ and previous step: $S_{-1} = S_0 - 1$ (grace window for network/device clock drift).
2. Look up `totpSecret` in the local AES-256 SQLite manifest by `ticketId`.
3. Compute expected hashes for $S_0$ and $S_{-1}$.
4. If hash matches and ticket is marked `VALID` $\rightarrow$ **Mark `SCANNED` locally, play chime, broadcast over BLE mesh.**
5. If hash matches an older step ($< S_{-1}$) $\rightarrow$ **Reject with `"Expired Screenshot Detected"`**.
6. If ticket is already marked `SCANNED` $\rightarrow$ **Trigger Crimson Strobe & Siren Alarm with original gate/timestamp.**

---

## 9. Native Bouncer App: Offline BLE Gossip Mesh (Flutter / Dart)

When cellular connection fails at crowded gates, scanner phones establish a peer-to-peer Bluetooth Low Energy mesh:

```dart
import 'dart:convert';
import 'package:flutter/services.dart';
import 'package:nearby_connections/nearby_connections.dart';
import 'package:sqflite/sqflite.dart';

class GateMeshManager {
  final Strategy strategy = Strategy.P2P_STAR;
  final String eventId;
  final String scannerId;
  final Database localDb;
  final Set<String> localScannedIds = {};

  GateMeshManager({required this.eventId, required this.scannerId, required this.localDb});

  Future<void> initializeMesh() async {
    // 1. Start Advertising Scanner Node on BLE / Wi-Fi Direct
    await Nearby().startAdvertising(
      scannerId,
      strategy,
      onConnectionInitiated: (endpointId, connectionInfo) async {
        await Nearby().acceptConnection(endpointId, onPayLoadRecieve: (endid, payload) {
          if (payload.type == PayloadType.BYTES) {
            _handleIncomingMeshPacket(payload.bytes!);
          }
        });
      },
      onConnectionResult: (endpointId, status) {},
      onDisconnected: (endpointId) {},
      serviceId: "com.tick8s.gate.$eventId",
    );

    // 2. Start Discovery for Nearby Gate Scanners
    await Nearby().startDiscovery(
      scannerId,
      strategy,
      onEndpointFound: (endpointId, name, serviceId) async {
        await Nearby().requestConnection(
          scannerId,
          endpointId,
          onConnectionInitiated: (id, info) async {
            await Nearby().acceptConnection(id, onPayLoadRecieve: (id, payload) {
              if (payload.type == PayloadType.BYTES) {
                _handleIncomingMeshPacket(payload.bytes!);
              }
            });
          },
          onConnectionResult: (id, status) {},
          onDisconnected: (id) {},
        );
      },
      onEndpointLost: (endpointId) {},
      serviceId: "com.tick8s.gate.$eventId",
    );
  }

  void broadcastScannedTicket(String ticketId, String gateName) {
    localScannedIds.add(ticketId);
    final packet = jsonEncode({
      'type': 'TICKET_SCANNED',
      'ticketId': ticketId,
      'gate': gateName,
      'timestamp': DateTime.now().toIso8601String(),
      'originScanner': scannerId,
    });

    Nearby().sendBytesPayload(
      // Broadcast to all connected scanner nodes within radio range (80m)
      endpointId: 'ALL',
      bytes: Uint8List.fromList(utf8.encode(packet)),
    );
  }

  void _handleIncomingMeshPacket(Uint8List bytes) async {
    final data = jsonDecode(utf8.decode(bytes));
    if (data['type'] == 'TICKET_SCANNED') {
      final ticketId = data['ticketId'];
      localScannedIds.add(ticketId);
      // Immediately lock out ticket in local SQLite manifest
      await localDb.update(
        'manifest_tickets',
        {'scan_status': 'SCANNED', 'scanned_gate': data['gate']},
        where: 'ticket_id = ?',
        whereArgs: [ticketId],
      );
    }
  }
}
```

---

## 10. Core API Request & Response Contracts

### 10.1 Promoter On-the-Spot Cash Pass Issuance
```http
POST /v1/promoter/issue-cash-pass HTTP/1.1
Host: api.tick8s.com
Authorization: Bearer [PROMOTER_JWT_TOKEN]
Content-Type: application/json

{
  "event_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "tier_id": "4a2c5e8b-1a3f-4e7c-9b12-8c9d0e1f2a3b",
  "attendee_name": "Rohan Kumar",
  "attendee_phone": "+919876543210",
  "attendee_roll_no": "SAS-2026-0842",
  "attendee_institution": "Genesis Coaching Institute, Sasaram",
  "cash_collected": 199.00
}
```
**Response (201 Created):**
```json
{
  "status": "SUCCESS",
  "ticket_id": "e3b0c442-98fc-1c14-9afb-f4c599684804",
  "serialized_badge_code": "GEN-VIP-0842",
  "whatsapp_dispatch_status": "DELIVERED",
  "promoter_ledger": {
    "cash_in_hand": 1850.00,
    "commission_earned": 19.90,
    "float_limit_remaining": 8150.00
  }
}
```

### 10.2 Zero-Network Bouncer Manifest Download
```http
POST /v1/gate/bouncer/login HTTP/1.1
Host: api.tick8s.com
Content-Type: application/json

{
  "event_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "gate_pin": "7492",
  "device_fingerprint": "SAMSUNG-SM-A546E-ANDROID-14"
}
```
**Response (200 OK):**
```json
{
  "session_token": "tk8_bouncer_sec_8f94e2...",
  "event_name": "Genesis 2026 - Annual Fest",
  "gate_assigned": "Gate 1 (North Entry)",
  "manifest_crypto": {
    "manifest_version": 14,
    "total_records": 3480,
    "hmac_key": "9a38f71b9c24e5a...",
    "download_url": "https://cdn.tick8s.com/manifests/manifest_9b1deb4d_v14.db.aes"
  }
}
```

---

## 11. Frontend Design System & UI Specifications

### 11.1 Color Tokens & Brand Variants
| Variant | Background Hex | Accent / Logo Hex | Description |
| :--- | :--- | :--- | :--- |
| **Teal (Primary Dark)** | `#090D16` / `#0A0F1D` | `#00FFA3` (Electric Mint) | Primary neon cyberpunk theme for consumer PWA and organizer OS |
| **White (Monochrome Dark)** | `#000000` (Jet Black) | `#FFFFFF` (Pure White) | High-contrast dark display |
| **Black (Clean Light)** | `#FFFFFF` (Pure White) | `#000000` (Bold Black) | Official administrative NOC PDF generation & print tickets |

### 11.2 Typography
- **Display & Interface:** `Plus Jakarta Sans` (400, 500, 600, 700, 800)
- **Monospace, Badges & Code:** `JetBrains Mono` (400, 500, 600)

### 11.3 Tailwind Theme Extension Config (`tailwind.config.ts`)
```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tick8s: {
          bg: '#090D16',
          surface: '#0F131F',
          border: '#1B2336',
          mint: '#00FFA3',
          'mint-glow': 'rgba(0, 255, 163, 0.15)',
          text: '#F0F4FC',
          muted: '#8896B3',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'mint-glow': '0 0 20px rgba(0, 255, 163, 0.35)',
        'card-dark': '0 8px 32px rgba(0, 0, 0, 0.45)',
      },
    },
  },
};
export default config;
```

### 11.4 Chamfered Card CSS Blueprint
```css
.tick8s-card {
  background: #0f131f;
  border: 1px solid #1b2336;
  clip-path: polygon(
    0 12px,
    12px 0,
    calc(100% - 12px) 0,
    100% 12px,
    100% calc(100% - 12px),
    calc(100% - 12px) 100%,
    12px 100%,
    0 calc(100% - 12px)
  );
  transition: all 0.2s ease;
}

.tick8s-card:hover {
  border-color: #00ffa3;
  box-shadow: 0 0 16px rgba(0, 255, 163, 0.25);
}
```

---

## 12. Phased Engineering Sprint Roadmap

> **Implementation Standard**: All sprints integrate the permissive open-source modules cataloged in [`HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md) to accelerate feature delivery without writing low-level primitives from scratch.

```
SPRINT 1: ZERO-COST CLOUD PROVISIONING, AUTH & DATABASE (WEEKS 1 - 2)
  • Set up Turborepo (apps/web-consumer, apps/web-organizer, apps/pwa-promoter, apps/mobile-scanner, packages).
  • Provision free-tier cloud accounts (Supabase, Clerk, Vercel, Render, Upstash — strictly 100% card-free; Oracle Cloud / VPS omitted).
  • Deploy PostgreSQL 16 on Supabase; run production DDL schema migrations with Supavisor pooler (port 6543).
  • Apply TigerBeetle double-entry cash ledger migration (`financial_accounts`, `financial_transfers`).
  • Configure Upstash Serverless Redis for 30-min seat reservation locks and promoter float tracking.
  • Configure Clerk for Passwordless Phone/SMS OTP Auth & set up Webhooks to sync users into Supabase.
  • Deploy Fastify microservices skeleton on Render free tier with a 14-min keepalive cron job.
  • Connect Vercel free hobby tier for automated continuous deployment of Next.js 16 apps.

SPRINT 2: CORE ORDER & HYBRID POS ENGINE (WEEKS 3 - 4)
  • Build Fastify 5 Ticket Controller integrating node-redlock + bullmq for 10-15m seat capacity reservation holds.
  • Integrate Razorpay / Cashfree UPI Intent & Webhooks via razorpay-node HMAC verification.
  • Build Promoter Mobile POS In-Person Form with on-screen dynamic UPI QR using node-qrcode.
  • Implement Promoter Daily Float tracking in Upstash Redis with OTP reconciliation handshakes.

SPRINT 3: CONSUMER DISCOVERY PWA & SMART CHECKOUT (WEEKS 5 - 6)
  • Scaffold Next.js 16 (React 19) Consumer PWA using Tailwind CSS v4 tokens and chamfered geometry.
  • Build the official Neon Homepage (Hero carousel, 3D category matrix, artist carousel, event grid).
  • Implement Supabase PostgreSQL FTS + pg_trgm typo-tolerant geospatial search with GPS distance slider and client-side filter cache.
  • Author Smart Checkout with group volume discounts and 30-minute UPI Split-Pay Modal.

SPRINT 4: 15S TOTP DYNAMIC QR & GATE SCANNER CLIENT (WEEKS 7 - 8)
  • Implement RFC 6238 15s rotating TOTP QR generator in packages/crypto using hectorm/otpauth.
  • Build the Flutter Bouncer Scanner App with camera viewfinder and mobile_scanner.
  • Implement offline AES-256 SQLite manifest download and local validation (<10ms).
  • Mount flutter-nearby-connections for peer-to-peer BLE 5.0 gossip mesh (<150ms cross-gate lock).

SPRINT 5: ORGANIZER COMMAND CENTER & KANBAN OS (WEEKS 9 - 10)
  • Build the 248-Task Project Plan OS (5-column Kanban board) using Atlassian/pragmatic-drag-and-drop & dnd-kit.
  • Implement the 8-Step Studio Suite with the 1-Click Police/SDO NOC Generator using diegomura/react-pdf.
  • Implement the Algorithmic Circular Event Readiness Dial.
  • Build the Live Event Day Odometer and Gate Ingress Velocity Gauges.

SPRINT 6: SASARAM PILOT & GENESIS 2026 DEPLOYMENT (WEEKS 11 - 12)
  • Field deployment at Genesis Annual Fest in Sasaram (3,500 attendees).
  • Onboard 20 student coordinators with the Promoter App.
  • Validate multi-gate BLE mesh and Tyvek wristband pairing under simulated network blackout.
```

---

*This master document contains all necessary strategic, functional, and engineering specifications required to build, test, and deploy Tick8’s.*
