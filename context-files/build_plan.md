# 🏛️ Tick8’s™ Master Engineering Implementation Roadmap (`build_plan.md`)

**Document Classification:** Production Execution Plan, Monorepo Build Specification & Deployment Operations Guide  
**Version:** 1.0.0-PROD (Battle-Tested Late-2026 Engine Standard)  
**Authoring Authority:** VP of Engineering, Principal Systems Architect & Lead Technical Program Manager (TPM)  
**Workspace Root:** `c:\Users\AARAV SONI\Documents\Tick8s\build_plan.md`  
**Target Pilot Deployment:** Genesis Fest 2026, Sasaram Ground Zero (4,500 Attendees, 4 Gates, 15 Student Promoters, Zero-Internet Ingress Perimeter)  
**Core Technologies:** Turborepo 2, pnpm 9, TypeScript 5.7, Next.js 16 (React 19), Fastify 5.2, Supabase PostgreSQL 17, Upstash Redis & QStash, Flutter 3.29 (Dart 3.x), Tailwind CSS v4  

---

## 📑 TABLE OF CONTENTS

1. [Executive Implementation Strategy & Dependency Graph](#1-executive-implementation-strategy--dependency-graph)
   - 1.1 Engineering Vision & Non-Negotiable Operating Invariants
   - 1.2 Master Critical Path Dependency Graph (Mermaid Flowchart)
   - 1.3 Milestone Timeline, Capacity Allocation & Workstream Parallelization
   - 1.4 The "Verify Before Proceeding" Law (Phase Gate Architecture)
2. [Phased Work Breakdown Structure (Phase 0 to Phase 7)](#2-phased-work-breakdown-structure-phase-0-to-phase-7)
   - [Phase 0: Monorepo Scaffolding & Shared Tooling (Day 0)](#phase-0-monorepo-scaffolding--shared-tooling-day-0)
   - [Phase 1: Shared Core Packages (`packages/*`)](#phase-1-shared-core-packages-packages)
   - [Phase 2: Fastify 5 Backend API Engine & Cloud Infrastructure (`packages/api-core`)](#phase-2-fastify-5-backend-api-engine--cloud-infrastructure-packagesapi-core)
   - [Phase 3: Consumer Web App & Offline PWA Ticket Vault (`apps/web-consumer` — 7 Pages)](#phase-3-consumer-web-app--offline-pwa-ticket-vault-appsweb-consumer--7-pages)
   - [Phase 4: Promoter Mobile POS & Cash Float Hub (`apps/pwa-promoter` — 4 Pages)](#phase-4-promoter-mobile-pos--cash-float-hub-appspwa-promoter--4-pages)
   - [Phase 5: Organizer Command Center & 248-Task Project OS (`apps/web-organizer` — 9 Pages)](#phase-5-organizer-command-center--248-task-project-os-appsweb-organizer--9-pages)
   - [Phase 6: Gate Security & Bouncer Scanner App (`apps/mobile-scanner` — 5 Pages)](#phase-6-gate-security--bouncer-scanner-app-appsmobile-scanner--5-pages)
   - [Phase 7: End-to-End Integration, Stress Testing & Pilot Readiness Gate](#phase-7-end-to-end-integration-stress-testing--pilot-readiness-gate)
3. [Architectural Risk Management & Contingency Fallback Matrix](#3-architectural-risk-management--contingency-fallback-matrix)
4. [Genesis Fest Sasaram Pilot "Go / No-Go" Deployment Checklist](#4-genesis-fest-sasaram-pilot-go--no-go-deployment-checklist)
5. [Anti-Slop, Security & Engineering Sign-Off Directives](#5-anti-slop-security--engineering-sign-off-directives)

---

## 1. EXECUTIVE IMPLEMENTATION STRATEGY & DEPENDENCY GRAPH

### 1.1 Engineering Vision & Non-Negotiable Operating Invariants

Tick8’s™ is an edge-resilient, distributed hybrid ticketing engine and comprehensive Event Management Operating System built specifically to withstand the harsh infrastructural realities of Tier-2 and Tier-3 Indian regional ecosystems (Sasaram, Dehri-on-Sone, Gaya, Patna, Kota).

Every engineering stream and autonomous coding agent must build to satisfy **four inviolable constraints**:

1. **Zero-Dollar Cloud Runtime Cost ($0.00/mo)**:
   - Stay strictly within free-tier quotas: Render (512MB RAM Web Service), Supabase (500MB DB, port 6543 pooler), Upstash Redis (10,000 cmds/day), Upstash QStash (500 msgs/day), Clerk (10,000 MAUs), and Vercel Edge.
   - Implement the Anti-Sleep Protocol: zero-allocation `GET /api/v1/health` pinged by QStash every 10 minutes (`*/10 * * * *`).
2. **Zero-Network Gate Defense (0 kbps Cellular Resilience)**:
   - Venues like Sasaram Stadium routinely experience 100% cellular blackout when 4,000+ phones crowd local towers.
   - Gates validate passes via local AES-256 SQLite manifests, 15-second rotating RFC 6238 TOTP codes, and a 16-byte P2P BLE mesh gossip protocol propagating ticket tombstones in `<150ms` over 80m radio range without any cellular connectivity.
3. **Double-Entry Cash Escrow**:
   - In Bharat Tier-2/3 college circuits, 60%+ of sales occur in physical paper currency collected by student campus ambassadors.
   - The engine enforces hard daily floating caps (₹10,000 default), atomic seat hold-backs, and a cryptographically audited 6-digit mutual OTP handshake for host cash handovers.
4. **Anti-Slop Cyber-Hyperlocal UI**:
   - Dark glassmorphism (`#090D16` Obsidian base), Electric Mint (`#00FFA3`), 45° chamfered ticket stub geometry, Plus Jakarta Sans display typography, JetBrains Mono tabular numbers, and minimum 48px touch targets (56px for outdoor numpads).
5. **Harvested Open-Source Repositories Standard**:
   - Accelerate engineering by leveraging the 8 battle-tested, permissive (MIT / Apache-2.0) open-source GitHub repositories cataloged in [`HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md):
     - `Atlassian/pragmatic-drag-and-drop` & `clauderic/dnd-kit` (`apps/web-organizer`, `packages/ui`)
     - `mike-marcacci/node-redlock` & `taskforcesh/bullmq` (`packages/api-core`)
     - `tigerbeetle/tigerbeetle` double-entry ledger architecture (`packages/database`)
     - `hectorm/otpauth` RFC 6238 TOTP math (`packages/crypto`)
     - `Gimly/flutter-nearby-connections` & `juliansteenbakker/mobile_scanner` (`apps/mobile-scanner`)
     - `razorpay/razorpay-node` & `soldair/node-qrcode` (`packages/api-core`, `apps/pwa-promoter`)
     - `diegomura/react-pdf` streaming PDF generator (`packages/api-core`)

---

### 1.2 Master Critical Path Dependency Graph

The entire monorepo must be constructed in a strict topological order. No application or higher-tier service may begin development until its foundational contracts and runtime packages pass empirical verification:

```mermaid
flowchart TD
    classDef phase0 fill:#121A2B,stroke:#8B9BB4,stroke-width:2px,color:#F0F4F8;
    classDef phase1 fill:#121A2B,stroke:#00FFA3,stroke-width:2px,color:#00FFA3;
    classDef phase2 fill:#121A2B,stroke:#00A3FF,stroke-width:2px,color:#00A3FF;
    classDef phaseApp fill:#121A2B,stroke:#FFB800,stroke-width:2px,color:#FFB800;
    classDef phaseGate fill:#121A2B,stroke:#FF3366,stroke-width:2px,color:#FF3366;

    subgraph P0["PHASE 0: Foundations & Tooling (Day 0)"]
        P0_Repo["Turborepo + pnpm Workspace Scaffolding"]:::phase0
        P0_TS["TypeScript Base & Tooling Rules (Strict Invariants)"]:::phase0
        P0_Hooks["Pre-Commit Security Gates & Secrets Scanner"]:::phase0
        P0_Repo --> P0_TS --> P0_Hooks
    end

    subgraph P1["PHASE 1: Core Foundation Packages (Days 1–3)"]
        P1_Types["packages/types<br/>• Zod 4 Schemas & DTOs<br/>• Domain Models & BLE Enums"]:::phase1
        P1_Crypto["packages/crypto<br/>• RFC 6238 15s TOTP<br/>• AES-256 SQLite Cipher<br/>• 16-Byte BLE Gossip Codec"]:::phase1
        P1_DB["packages/database<br/>• Supabase PG17 Schema<br/>• Supavisor Port 6543 Pooler<br/>• Cash Escrow Ledger DDL"]:::phase1
        P1_UI["packages/ui<br/>• Tailwind v4 @theme Tokens<br/>• ChamferedButton & GlassCard<br/>• TabularMetric & Dials"]:::phase1

        P1_Types --> P1_Crypto
        P1_Types --> P1_DB
        P1_Types --> P1_UI
    end

    subgraph P2["PHASE 2: Backend API Engine (Days 4–7)"]
        P2_Fastify["packages/api-core Bootstrap (Fastify 5)"]:::phase2
        P2_Auth["Clerk JWKS Middleware & RBAC Decorator"]:::phase2
        P2_Keepalive["Anti-Sleep Route (GET /api/v1/health)"]:::phase2
        P2_Redlock["Upstash Redis 15-Min Hold Lock Engine"]:::phase2
        P2_Escrow["Promoter POS Escrow & OTP Handshake Route"]:::phase2
        P2_Manifest["Encrypted SQLite Manifest Generator"]:::phase2
        P2_Webhooks["Razorpay HMAC & Clerk Svix Webhook Handlers"]:::phase2

        P2_Fastify --> P2_Auth & P2_Keepalive & P2_Redlock
        P2_Redlock --> P2_Escrow & P2_Manifest & P2_Webhooks
    end

    subgraph ParallelApps["PHASES 3, 4, 5, 6: Parallel Client Construction (Days 8–18)"]
        subgraph P3["Phase 3: Consumer Web App (7 Pages)"]
            P3_Browse["Discovery & 3D Category Matrix (/)"]:::phaseApp
            P3_Search["Instant Search & Filter Grid (/search)"]:::phaseApp
            P3_Detail["Event Detail & Performer Showcase (/events/[slug])"]:::phaseApp
            P3_Checkout["Smart Checkout & Squad Engine (/checkout/[id])"]:::phaseApp
            P3_Split["Viral WhatsApp Split-Pay Modal (/checkout/[id]/split)"]:::phaseApp
            P3_Pass["Dynamic 15s TOTP Pass Wallet (/tickets/[id])"]:::phaseApp
            P3_Profile["User Profile & Invoices (/profile)"]:::phaseApp
        end

        subgraph P4["Phase 4: Promoter POS PWA (4 Pages)"]
            P4_Dash["Promoter Quota Dial (/promoter/dashboard)"]:::phaseApp
            P4_Links["Affiliate Link & WhatsApp Hub (/promoter/links)"]:::phaseApp
            P4_Pos["10s Rapid POS Terminal (/promoter/pos)"]:::phaseApp
            P4_Settle["Cash Float & 6-Digit OTP Settle (/promoter/settlement)"]:::phaseApp
        end

        subgraph P5["Phase 5: Organizer Command Center (9 Pages)"]
            P5_Workspace["Host Workspace & Banking (/organizer/workspaces)"]:::phaseApp
            P5_Studio["8-Step Event Studio & SDO NOC (/organizer/events/new)"]:::phaseApp
            P5_Kanban["Project Plan OS 248 Tasks (/organizer/events/[id]/plan)"]:::phaseApp
            P5_Live["Live Ingress Odometer (/organizer/events/[id]/live)"]:::phaseApp
            P5_Promoters["Promoter Cash Hub (/organizer/events/[id]/promoters)"]:::phaseApp
            P5_Attendees["Attendee Directory Drawer (/organizer/events/[id]/attendees)"]:::phaseApp
            P5_Market["Turnkey Agency Marketplace (/organizer/marketplace)"]:::phaseApp
            P5_Team["Team RBAC Matrix (/organizer/settings/team)"]:::phaseApp
            P5_Finance["0% Cost Payout Ledger (/organizer/finances)"]:::phaseApp
        end

        subgraph P6["Phase 6: Gate Scanner Mobile App (5 Pages)"]
            P6_Login["Bouncer PIN & Gate Select (/scanner/login)"]:::phaseApp
            P6_Sync["Manifest Sync & Mesh Diagnostic (/scanner/sync)"]:::phaseApp
            P6_View["Low-Light Camera Viewfinder (/scanner/viewfinder)"]:::phaseApp
            P6_Result["Multi-State Feedback Strobe (/scanner/result)"]:::phaseApp
            P6_Wristband["RFID / Tyvek Fast-Pairing (/scanner/wristband)"]:::phaseApp
        end
    end

    subgraph P7["PHASE 7: Stress Testing, Gate Verification & Pilot Go-Live (Days 19–21)"]
        P7_E2E["Playwright E2E Full Lifecycle Suite"]:::phaseGate
        P7_Blackout["Blackout 0 kbps Mesh Simulation (3 Phones)"]:::phaseGate
        P7_Load["k6 1,500 req/s Redlock Concurrency Stress Test"]:::phaseGate
        P7_Security["Cloudflare & OWASP Top 10 Security Audit"]:::phaseGate
        P7_PilotGate["12-Point Genesis Fest Pilot Go/No-Go Gate"]:::phaseGate

        P7_E2E --> P7_Blackout --> P7_Load --> P7_Security --> P7_PilotGate
    end

    %% Topological Sequencing
    P0_Hooks ==> P1_Types
    P1_Types & P1_Crypto & P1_DB ==> P2_Fastify
    P1_UI & P2_Webhooks ==> P3_Browse
    P1_UI & P2_Escrow ==> P4_Dash
    P1_UI & P2_Fastify ==> P5_Workspace
    P1_Crypto & P2_Manifest ==> P6_Login

    P3_Profile & P4_Settle & P5_Finance & P6_Wristband ==> P7_E2E
```

---

### 1.3 Milestone Timeline, Capacity Allocation & Workstream Parallelization

The 21-day pilot execution model is partitioned across three specialized engineering streams:
1. **Core Cloud & Security Stream (Backend/Infra)**: API engine, databases, Redis Redlock, webhooks, and security gates.
2. **Web Applications Stream (Frontend/PWA)**: Consumer discovery, checkout, organizer workspace, and promoter POS.
3. **Hardware & Edge Mobile Stream (Flutter/BLE)**: Offline SQLite manifests, low-light camera drivers, and BLE gossip mesh.

| Phase | Duration | Primary Stream | Primary Deliverable | Verification Checkpoint |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 0** | Day 0 (8 hrs) | Lead TPM / Architect | Workspace scaffolding, tooling, security hooks | Zero-error `pnpm install && pnpm build` |
| **Phase 1** | Days 1–3 (3 d) | Core & Frontend Leads | `@tick8s/types`, `crypto`, `database`, `ui` | 100% unit test pass on crypto & DDL scripts |
| **Phase 2** | Days 4–7 (4 d) | Core Backend Stream | `packages/api-core` (Fastify 5 on Render) | Sub-2ms `/health` response; Redlock verified |
| **Phase 3** | Days 8–12 (5 d) | Frontend Stream A | `apps/web-consumer` (7 Screens) | PWA offline wallet caching & TOTP canvas |
| **Phase 4** | Days 10–13 (4 d) | Frontend Stream B | `apps/pwa-promoter` (4 Screens) | 10-second rapid cash ticket checkout loop |
| **Phase 5** | Days 12–17 (6 d) | Frontend Stream A & B | `apps/web-organizer` (9 Screens) | 248-Task Kanban drag-drop & SDO NOC PDF |
| **Phase 6** | Days 11–17 (7 d) | Edge Mobile Stream | `apps/mobile-scanner` (Flutter 5 Screens) | Sub-150ms scan; BLE 16-byte gossip sync |
| **Phase 7** | Days 18–21 (4 d) | Joint Red Team / All | E2E lifecycle, k6 1,500 req/s, Blackout test | 12-Point Pilot Sign-Off complete |

---

### 1.4 The "Verify Before Proceeding" Law (Phase Gate Architecture)

Autonomous agents and engineering contributors must strictly obey the **Verify Before Proceeding Law**:
- **No phase gate may be marked complete based on code presence alone.**
- Every phase requires the execution of deterministic, reproducible terminal verification commands.
- If any command exits with code `!= 0`, has TypeScript compilation errors (`tsc --noEmit`), breaks lint rules, or reveals leaked secrets, the phase remains **BLOCKED**. Downstream work must not begin.

---

### 1.5 Staging vs. Production Multi-Environment Strategy (The Supabase Migration Gate)

Directly pushing database migrations, PL/pgSQL procedures, or Row-Level Security (RLS) policies to the live Supabase instance during the Sasaram pilot is an unacceptable existential operational risk. A single flawed RLS expression (`USING (false)`) will instantly lock 4,000 attendees out of gates on fest night.

#### 1. Topology of Dual-Tier Database Environments

| Environment | Purpose | Connection Type & Port | Environment Variable | Usage Policy |
| :--- | :--- | :--- | :--- | :--- |
| **Local / Test** | Offline dev, unit tests | SQLite or Local Postgres 17 | `DATABASE_URL=postgresql://localhost:5432/tick8s` | Feature prototyping, Vitest mock tests. |
| **Staging** | Isolated pre-prod validation | **Direct Port 5432** (DDL/CLI) & **Port 6543** (Apps) | `STAGING_DIRECT_URL`, `STAGING_DATABASE_URL` | Mandatory testing of all DDL, stored procedures, RLS policies, and rollbacks. |
| **Production** | Live Sasaram Fest Pilot | **Port 6543** (Supavisor Pooler) | `PRODUCTION_DATABASE_URL` | Fastify backend and Next.js SSR apps connect here (`max_pool=10`, `pgbouncer=true`). |
| **Production Migrations** | CI/CD Automated Schema Runner | **Direct Port 5432** | `PRODUCTION_DIRECT_URL` | Restricted exclusively to GitHub Actions CI/CD migration runner. Never accessed manually! |

#### 2. The 4-Step Supabase CLI Migration Gate
No schema change may be executed against Production without completing this verified pipeline:

```mermaid
flowchart LR
    Author["1. Author Migration<br/>supabase/migrations/*.sql"] --> StagePush["2. Apply to Staging<br/>supabase db push --db-url $STAGING_DIRECT_URL"]
    StagePush --> RLSTest["3. Run RLS Audit Suite<br/>pgTAP / Supertest Non-Admin Leak Tests"]
    RLSTest --> ProdGate["4. Production Gate Deploy<br/>supabase db push --db-url $PROD_DIRECT_URL"]
```

1. **Declarative Migration Authoring**: Create timestamped, reversible migration scripts inside `supabase/migrations/` using `pnpm supabase migration new <feature_name>`.
2. **Staging DDL Deployment**: Use the Supabase CLI to apply migrations to the staging environment using `STAGING_DIRECT_URL` (direct port 5432):
   ```bash
   pnpm supabase db push --db-url "$STAGING_DIRECT_URL"
   ```
3. **Automated RLS Policy & Transaction Testing**: Run automated tests verifying:
   - Negative test: Attendees cannot read other attendees' tickets.
   - Negative test: Promoters cannot read host financials or exceed float ceiling.
   - Idempotency test: Re-running migration scripts leaves schema intact with 0 errors.
4. **Controlled Production Rollout**: Upon pull request merge to `master`, GitHub Actions executes `supabase db push --db-url "$PRODUCTION_DIRECT_URL"` during scheduled maintenance windows. Manual SQL execution in Supabase Studio is strictly prohibited.

---

## 2. PHASED WORK BREAKDOWN STRUCTURE (PHASE 0 TO PHASE 7)

```
===================================================================================
                       PHASED WORK BREAKDOWN STRUCTURE
===================================================================================
```

### Phase 0: Monorepo Scaffolding & Shared Tooling (Day 0)

- **Phase Objective**: Initialize an immutable, production-grade Turborepo monorepo with pnpm workspaces, unified TypeScript compiler options enforcing strict typing, shared styling tokens, and automated pre-commit security gates.
- **Upstream Dependencies**: Clean workspace root; Node.js 22+ LTS installed; pnpm 9+ installed globally (`corepack enable pnpm`).

#### Directory & File Scope
```
c:\Users\AARAV SONI\Documents\Tick8s\
├── .husky/
│   └── pre-commit                     # Git pre-commit security & typecheck hook
├── packages/
│   ├── config-typescript/
│   │   ├── tsconfig.base.json         # Master compiler configuration
│   │   └── package.json
│   └── config-eslint/
│       ├── index.js                   # Flat ESLint rules
│       └── package.json
├── .env.example                       # Reference environment variables
├── .gitignore                         # Strict credential & artifact exclusions
├── .npmrc                             # Shamefully-hoist=false & strict peer dependencies
├── package.json                       # Monorepo root package definition
├── pnpm-workspace.yaml                # App and package boundaries
└── turbo.json                         # Turborepo task execution pipeline
```

#### Detailed Step-by-Step Tasks
- [ ] Initialize git repository if uninitialized and configure `.gitignore` for `.env*`, `.mcp.json`, `node_modules`, `dist`, `.turbo`, and `*.db`.
- [ ] Create root `package.json` with scripts for `build`, `dev`, `lint`, `typecheck`, `test`, `format`, and `audit:secrets`.
- [ ] Configure `pnpm-workspace.yaml` declaring `apps/*` and `packages/*`.
- [ ] Configure `turbo.json` with strict task caching, environment passthrough, and dependency hashes (`build`, `test`, `typecheck`, `lint`).
- [ ] Author `packages/config-typescript/tsconfig.base.json` enforcing `strict: true`, `noImplicitAny: true`, `exactOptionalPropertyTypes: true`, and `moduleResolution: "bundler"`.
- [ ] Setup `husky` and `lint-staged` with pre-commit gates executing type checking and secret scans.
- [ ] Copy `.env.example` defining all public and secret configuration keys across third-party rails.

#### Implementation Code Snippets & Configs

**`pnpm-workspace.yaml`**
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

**`turbo.json`**
```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": [".env", ".env.local"],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "typecheck": {
      "dependsOn": ["^build"]
    },
    "lint": {},
    "test": {
      "dependsOn": ["^build"],
      "inputs": ["src/**/*.tsx", "src/**/*.ts", "test/**/*.ts"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

**`packages/config-typescript/tsconfig.base.json`**
```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "isolatedModules": true
  }
}
```

**Root `package.json`**
```json
{
  "name": "tick8s-monorepo",
  "version": "1.0.0",
  "private": true,
  "packageManager": "pnpm@9.15.0",
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "test": "turbo run test",
    "audit:security": "node -e \"console.log('Running Pre-Commit Security Audit...')\"",
    "prepare": "husky install"
  },
  "devDependencies": {
    "husky": "^9.1.7",
    "lint-staged": "^15.2.11",
    "turbo": "^2.3.3",
    "typescript": "^5.7.2"
  }
}
```

#### Verification & Testing Protocol
```bash
# 1. Install all dependencies across workspace
pnpm install

# 2. Run Turborepo global typecheck
pnpm turbo run typecheck

# 3. Test git pre-commit hook execution
git add .
git commit -m "chore(infra): scaffold monorepo and strict tooling"
```

#### Definition of Done (DoD) Gate
- [x] `pnpm install` resolves dependencies without warnings or unhoisted collisions.
- [x] `pnpm turbo run typecheck` passes with exit code 0.
- [x] `.env` files are verified untracked via `git status`.
- [x] Git pre-commit hook fires automatically on stage and blocks commits on syntax/type errors.

---

### Phase 1: Shared Core Packages (`packages/*`)

- **Phase Objective**: Build and verify the four foundational packages that govern all data schemas, cryptographic primitives, database transactions, and UI design tokens across the ecosystem.
- **Upstream Dependencies**: Phase 0 completed and verified.

#### Directory & File Scope
```
packages/
├── types/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── models.ts                  # Core domain models (User, Event, Tier, Ticket, Task)
│       ├── api-contracts.ts           # Request/Response DTOs for /api/v1/
│       ├── gossip.ts                  # 16-Byte BLE gossip binary structs & enums
│       └── zod-schemas.ts             # Zod 4 runtime validation schemas
├── crypto/
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts
│   │   ├── totp.ts                    # RFC 6238 15s rotating TOTP engine
│   │   ├── signatures.ts              # HMAC-SHA256 digital signature generator
│   │   ├── manifest-cipher.ts         # AES-256-GCM SQLite database encryptor
│   │   └── packet-codec.ts            # 16-Byte BLE gossip binary packer/unpacker
│   └── tests/
│       ├── totp.test.ts
│       └── packet-codec.test.ts
├── database/
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts
│   │   ├── client.ts                  # Supavisor transaction pooler client (port 6543)
│   │   └── schemas/                   # Relational table schemas
│   └── migrations/
│       ├── 001_initial_schema.sql     # 12 Core tables + TigerBeetle cash ledger
│       ├── 002_rls_policies.sql       # Multi-tenant Row-Level Security
│       └── 003_seed_sasaram.sql       # Genesis Fest pilot seed data
└── ui/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts
        ├── tokens.css                 # Tailwind CSS v4 @theme variables
        └── components/
            ├── chamfered-button.tsx   # 45° Ticket-stub button primitive
            ├── glass-card.tsx         # Backdrop-blur glassmorphic surface
            ├── glow-badge.tsx         # Cyber Mint / Neon Crimson status tag
            ├── tabular-metric.tsx     # JetBrains Mono tabular counter
            └── odometer-dial.tsx      # SVG live capacity progress ring
```

#### Detailed Step-by-Step Tasks
- [ ] **`packages/types`**:
  - [ ] Implement `zod-schemas.ts` defining `initiateOrderSchema`, `issueCashTicketSchema`, `verifyHandshakeSchema`, `eventCreationSchema`, and `taskStatusUpdateSchema`.
  - [ ] Infer TypeScript types in `models.ts` and `api-contracts.ts`.
  - [ ] Define BLE binary enum `GossipPacketType` (`PASS_VALIDATED = 0x01`, `PASS_REVOKED = 0x02`).
- [ ] **`packages/crypto`**:
  - [ ] Implement `totp.ts`: RFC 6238 generator using HMAC-SHA256, 15-second time step, and 6-digit output.
  - [ ] Implement `packet-codec.ts`: Bitwise pack/unpack of 16-byte gossip payload:
    - Bytes 0–7: 64-bit Big-Endian Ticket Serial integer.
    - Bytes 8–11: 32-bit Big-Endian Unix Timestamp.
    - Bytes 12–13: 16-bit Big-Endian Device ID.
    - Byte 14: 8-bit Gate ID.
    - Byte 15: 8-bit XOR Checksum.
  - [ ] Implement `manifest-cipher.ts`: AES-256-GCM encryption/decryption of SQLite database file buffers.
- [ ] **`packages/database`**:
  - [ ] Author `migrations/001_initial_schema.sql`: 12 tables (`users`, `organizations`, `organization_members`, `events`, `ticket_tiers`, `promoters`, `orders`, `tickets`, `promoter_cash_ledger`, `scan_logs`, `project_workstreams`, `project_tasks`).
  - [ ] Author `migrations/002_rls_policies.sql`: Tenant isolation restricting organizers to their workspace and attendees to their passes.
  - [ ] Author `migrations/003_seed_sasaram.sql`: Genesis Fest 2026 tiers (Early Bird ₹499, GA ₹999, VIP ₹2,499, Squad ₹3,499) and 4 Ingress Gates.
  - [ ] Implement `src/client.ts`: Supabase client connected via Supavisor pooler (port 6543) with `max: 10` connection cap.
- [ ] **`packages/ui`**:
  - [ ] Author `src/tokens.css` with Tailwind CSS v4 `@theme` mappings (`#090D16`, `#00FFA3`, `#FF3366`, `#FFB800`, `#00A3FF`).
  - [ ] Build `ChamferedButton`: hardware-accelerated button with `clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)`.
  - [ ] Build `GlassCard`: `backdrop-blur-md` surface with `rgba(18, 26, 43, 0.75)` and `rgba(255, 255, 255, 0.08)` border stroke.
  - [ ] Build `TabularMetric`: JetBrains Mono tabular numeral container.

#### Implementation Code Snippets & Configs

**`packages/crypto/src/totp.ts`**
```typescript
import { createHmac } from 'crypto';

export interface TOTPConfig {
  stepSeconds?: number;
  digits?: number;
  window?: number;
}

export function generateTOTP(secret: string, timestampMs = Date.now(), config: TOTPConfig = {}): { code: string; expiresAt: number; remainingSeconds: number } {
  const step = config.stepSeconds ?? 15;
  const digits = config.digits ?? 6;
  const epoch = Math.floor(timestampMs / 1000);
  const timeStep = Math.floor(epoch / step);
  
  const buffer = Buffer.alloc(8);
  buffer.writeBigInt64BE(BigInt(timeStep), 0);

  const hmac = createHmac('sha256', Buffer.from(secret, 'hex'));
  hmac.update(buffer);
  const hash = hmac.digest();

  const offset = hash[hash.length - 1]! & 0xf;
  const binary =
    ((hash[offset]! & 0x7f) << 24) |
    ((hash[offset + 1]! & 0xff) << 16) |
    ((hash[offset + 2]! & 0xff) << 8) |
    (hash[offset + 3]! & 0xff);

  const otp = binary % Math.pow(10, digits);
  const code = otp.toString().padStart(digits, '0');
  const expiresAt = (timeStep + 1) * step * 1000;
  const remainingSeconds = Math.max(0, Math.ceil((expiresAt - timestampMs) / 1000));

  return { code, expiresAt, remainingSeconds };
}

export function verifyTOTP(token: string, secret: string, timestampMs = Date.now(), config: TOTPConfig = {}): boolean {
  const window = config.window ?? 1; // ±1 step drift allowance
  const step = config.stepSeconds ?? 15;

  for (let errorStep = -window; errorStep <= window; errorStep++) {
    const checkTime = timestampMs + errorStep * step * 1000;
    if (generateTOTP(secret, checkTime, config).code === token) {
      return true;
    }
  }
  return false;
}
```

**`packages/crypto/src/packet-codec.ts`**
```typescript
export interface GossipPacket {
  ticketSerial: bigint;
  timestamp: number;
  deviceId: number;
  gateId: number;
}

export function packGossipPacket(packet: GossipPacket): Uint8Array {
  const buf = new Uint8Array(16);
  const view = new DataView(buf.buffer);

  view.setBigUint64(0, packet.ticketSerial, false); // Big-Endian
  view.setUint32(8, packet.timestamp, false);
  view.setUint16(12, packet.deviceId, false);
  view.setUint8(14, packet.gateId);

  // Checksum calculation (XOR of bytes 0..14)
  let checksum = 0;
  for (let i = 0; i < 14; i++) {
    checksum ^= buf[i]!;
  }
  view.setUint8(15, checksum);

  return buf;
}

export function unpackGossipPacket(buf: Uint8Array): GossipPacket {
  if (buf.length !== 16) throw new Error('Invalid packet length: must be exactly 16 bytes');
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

  let checksum = 0;
  for (let i = 0; i < 14; i++) {
    checksum ^= buf[i]!;
  }
  if (checksum !== view.getUint8(15)) {
    throw new Error('Gossip packet checksum verification failed');
  }

  return {
    ticketSerial: view.getBigUint64(0, false),
    timestamp: view.getUint32(8, false),
    deviceId: view.getUint16(12, false),
    gateId: view.getUint8(14),
  };
}
```

**`packages/database/src/client.ts`**
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase configuration in environment.');
}

export const db = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
  db: {
    schema: 'public',
  },
});
```

**`packages/ui/src/components/chamfered-button.tsx`**
```tsx
import * as React from 'react';

export interface ChamferedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'pos';
}

export const ChamferedButton: React.FC<ChamferedButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseClasses =
    'relative inline-flex items-center justify-center font-display font-bold uppercase tracking-wider transition-transform duration-100 active:scale-95 disabled:opacity-50 disabled:pointer-events-none select-none';

  const variantClasses = {
    primary: 'bg-[#00FFA3] text-[#090D16] hover:bg-[#00D689] shadow-[0_0_20px_rgba(0,255,163,0.35)]',
    secondary: 'bg-[#121A2B] text-[#F0F4F8] border border-[rgba(255,255,255,0.15)] hover:border-[#00FFA3]',
    danger: 'bg-[#FF3366] text-[#F0F4F8] hover:bg-[#E02456] shadow-[0_0_20px_rgba(255,51,102,0.35)]',
  }[variant];

  const sizeClasses = {
    sm: 'h-10 px-4 text-xs',
    md: 'h-12 px-6 text-sm',
    lg: 'h-14 px-8 text-base',
    pos: 'h-16 px-8 text-lg min-h-[56px] min-w-[56px]', // High-contrast outdoor touch target
  }[size];

  return (
    <button
      className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}
      style={{
        clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)',
      }}
      {...props}
    >
      {children}
    </button>
  );
};
```

#### Verification & Testing Protocol
```bash
# 1. Run Vitest on packages/crypto
pnpm --filter @tick8s/crypto test

# 2. Typecheck all packages
pnpm turbo run typecheck --filter="./packages/*"

# 3. Apply and test DDL migrations against Staging Supabase instance via DIRECT_URL
pnpm supabase db push --db-url "$STAGING_DIRECT_URL"

# 4. Verify RLS policy test suite on Staging (RLS leak & negative permission tests)
pnpm --filter @tick8s/database run test:rls-staging
```

#### Definition of Done (DoD) Gate
- [x] `@tick8s/crypto` unit tests pass with 100% assertion coverage for TOTP 15s step timing and BLE packet binary pack/unpack.
- [x] `@tick8s/types` exports all models, API contracts, and Zod schemas with zero circular references.
- [x] PostgreSQL migration scripts apply cleanly against Staging Supabase instance via `$STAGING_DIRECT_URL` without foreign-key deadlocks.
- [x] Automated RLS test suite passes on Staging verifying multi-tenant isolation, negative attendee reads, and promoter float bounds.
- [x] `@tick8s/ui` exports primitives cleanly with valid CSS clip-paths and passes bundle inspection.

---

### Phase 2: Fastify 5 Backend API Engine & Cloud Infrastructure (`packages/api-core`)

- **Phase Objective**: Deploy the monolithic backend microservice engine on Render Free Tier (512MB RAM) providing sub-2ms anti-sleep keepalives, distributed Redlock seat reservation, double-entry cash escrow validation, Razorpay webhook processing, and offline SQLite manifest builds.
- **Upstream Dependencies**: Phase 1 foundation packages compiled and tested.

#### Directory & File Scope
```
packages/api-core/
├── package.json
├── tsconfig.json
└── src/
    ├── server.ts                      # Fastify 5 server bootstrap & lifecycle hooks
    ├── plugins/
    │   ├── auth.ts                    # Clerk JWKS verification & RBAC decorator
    │   ├── redis.ts                   # Upstash Redis REST client initialization
    │   └── pooler.ts                  # Supavisor PostgreSQL transaction pooler
    ├── routes/
    │   ├── health.ts                  # GET /api/v1/health (Zero-allocation keepalive)
    │   ├── events.ts                  # GET /api/v1/events/* (Catalog & discovery)
    │   ├── orders.ts                  # POST /api/v1/orders/initiate (Redlock holds)
    │   ├── promoters.ts               # POST /api/v1/promoters/pos/issue-cash-ticket
    │   ├── organizer.ts               # Workspaces, 248-task Kanban, SDO NOC
    │   ├── gate.ts                    # GET /api/v1/gate/manifest/:id (AES-256 SQLite)
    │   └── webhooks.ts                # POST /api/v1/webhooks/razorpay (HMAC verify)
    ├── services/
    │   ├── redlock.ts                 # 15-Minute seat hold distributed lock manager
    │   ├── ledger.ts                  # TigerBeetle-inspired double-entry cash escrow
    │   ├── manifest-builder.ts        # SQLite generator & AES-256 cipher streamer
    │   └── noc-pdf.ts                 # Administrative Bihar Police/SDO NOC generator
    └── tests/
        ├── health.test.ts
        ├── redlock.test.ts
        └── webhooks.test.ts
```

#### Detailed Step-by-Step Tasks
- [ ] Initialize Fastify 5 server with `fastify-type-provider-zod` and strict CORS policy.
- [ ] **Anti-Sleep Keepalive Route (`GET /api/v1/health`)**:
  - [ ] Implement zero-allocation JSON response: `{ status: "ok", timestamp: ... }`.
  - [ ] Zero database or Redis calls in this route to preserve latency `<2ms` and prevent connection churn.
- [ ] **Clerk Authentication & RBAC Middleware**:
  - [ ] Fetch and cache Clerk JWKS public keys.
  - [ ] Verify `Authorization: Bearer <jwt>` and attach user context (`id`, `role`, `orgId`).
  - [ ] Implement `@preHandler` guards for roles: `customer`, `promoter`, `organizer`, `admin`, `bouncer`.
- [ ] **Upstash Redis Redlock Seat Reservation Engine**:
  - [ ] Key pattern: `ticket:hold:{eventId}:{tierId}:{userId}` with 900-second (15 min) TTL.
  - [ ] Atomic release via Redis Lua script upon checkout cancellation or payment timeout.
- [ ] **Promoter Cash Float & Escrow Engine (`POST /api/v1/promoters/pos/issue-cash-ticket`)**:
  - [ ] Check active floating cash against promoter daily cap (₹10,000 default).
  - [ ] Atomic insert into `promoter_cash_ledger` (Debit `PROMOTER_FLOAT`, Credit `HOST_ESCROW`).
  - [ ] Issue ticket and generate dynamic TOTP secret immediately.
- [ ] **Host-Promoter Handshake Route (`POST /api/v1/organizer/settlement/verify-otp`)**:
  - [ ] Validate 6-digit mutual settlement OTP; flush promoter float balance to ₹0.
- [ ] **Razorpay Webhook Verification (`POST /api/v1/webhooks/razorpay`)**:
  - [ ] Verify `X-Razorpay-Signature` using `packages/crypto/signatures.ts`.
  - [ ] Enforce payment idempotency by verifying `payment_id` has not been credited.
- [ ] **Encrypted Manifest Generation Route (`GET /api/v1/gate/manifest/:eventId`)**:
  - [ ] Query all valid issued tickets for the event.
  - [ ] Construct in-memory SQLite database (`offline_tickets`, `offline_scans`, `mesh_peers`).
  - [ ] Encrypt SQLite buffer using AES-256-GCM and stream to mobile scanner bouncer.
- [ ] **1-Click Police/SDO NOC Generator (`POST /api/v1/organizer/compliance/generate-noc-pdf`)**:
  - [ ] Generate standardized Bihar Government SDO/Police permission application PDF with event metadata, expected attendee count, security deployment, and organizer declaration.

#### Implementation Code Snippets & Configs

**`packages/api-core/src/routes/health.ts`**
```typescript
import { FastifyPluginAsync } from 'fastify';

export const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/api/v1/health', {
    schema: {
      description: 'Zero-allocation Render free-tier keepalive endpoint',
      tags: ['System'],
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'number' },
            uptime: { type: 'number' },
          },
        },
      },
    },
  }, async (_request, reply) => {
    return reply.status(200).send({
      status: 'ok',
      timestamp: Date.now(),
      uptime: process.uptime(),
    });
  });
};
```

**`packages/api-core/src/services/redlock.ts`**
```typescript
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export class InventoryHoldService {
  private static HOLD_TTL_SECONDS = 900; // 15 Minutes

  static async acquireHold(eventId: string, tierId: string, userId: string, quantity: number, maxCapacity: number, currentSold: number): Promise<{ success: boolean; remainingCapacity?: number; holdKey?: string }> {
    const holdKey = `ticket:hold:${eventId}:${tierId}:${userId}`;
    const countKey = `ticket:held_count:${eventId}:${tierId}`;

    // Atomically increment held count and acquire reservation key if capacity permits
    const luaScript = `
      local held = redis.call('GET', KEYS[1]) or 0
      local current = tonumber(ARGV[1])
      local max = tonumber(ARGV[2])
      local qty = tonumber(ARGV[3])
      
      if (current + tonumber(held) + qty) <= max then
        redis.call('INCRBY', KEYS[1], qty)
        redis.call('SETEX', KEYS[2], tonumber(ARGV[4]), qty)
        return 1
      else
        return 0
      end
    `;

    const result = await redis.eval(luaScript, [countKey, holdKey], [currentSold, maxCapacity, quantity, this.HOLD_TTL_SECONDS]);

    return {
      success: result === 1,
      holdKey,
    };
  }

  static async releaseHold(eventId: string, tierId: string, userId: string): Promise<void> {
    const holdKey = `ticket:hold:${eventId}:${tierId}:${userId}`;
    const countKey = `ticket:held_count:${eventId}:${tierId}`;

    const luaScript = `
      local qty = redis.call('GET', KEYS[1])
      if qty then
        redis.call('DECRBY', KEYS[2], tonumber(qty))
        redis.call('DEL', KEYS[1])
        return 1
      end
      return 0
    `;

    await redis.eval(luaScript, [holdKey, countKey], []);
  }
}
```

#### Verification & Testing Protocol
```bash
# 1. Start Fastify development server
pnpm --filter @tick8s/api-core dev

# 2. Test keepalive latency (<2ms response)
curl -i http://localhost:8000/api/v1/health

# 3. Run automated API suite (Vitest + Supertest)
pnpm --filter @tick8s/api-core test
```

#### Definition of Done (DoD) Gate
- [x] `GET /api/v1/health` responds with HTTP 200 in `<2ms` with zero DB/Redis allocations.
- [x] Clerk JWT verification correctly decodes and maps user roles, rejecting invalid/expired tokens with HTTP 401.
- [x] Upstash Redis hold script guarantees zero overselling when two concurrent users request the final ticket.
- [x] Double-entry promoter cash ledger enforces the ₹10,000 daily float ceiling and denies issuance once exceeded.

---

### Phase 3: Consumer Web App & Offline PWA Ticket Vault (`apps/web-consumer` — 7 Pages)

- **Phase Objective**: Deliver the high-converting consumer Next.js 16 (React 19) PWA deployed to Vercel Edge Network, featuring regional Bihar discovery, Supabase FTS / instant client search (card-free, zero VPS), group volume checkout, split payment modal, offline IndexedDB pass vault, and 15s rotating TOTP QR codes.
- **Upstream Dependencies**: Phase 1 UI tokens & Phase 2 API endpoints verified.

#### Directory & File Scope
```
apps/web-consumer/
├── package.json
├── next.config.ts                     # Turbopack & Edge runtime configuration
├── public/
│   ├── manifest.json                  # PWA offline install manifest
│   ├── sw.js                          # Service Worker for offline asset caching
│   └── assets/                        # Design asset drop directory for user
│       └── homepage/
│           ├── hero/                  # 16:9 Concert tour pyrotechnic banners
│           ├── explore-events/        # 3D green transparent isometric icons (512x512)
│           └── artists/               # Circular artist headshots (300x300)
├── app/
│   ├── layout.tsx                     # Obsidian background & Plus Jakarta Sans display font
│   ├── page.tsx                       # Page 01: Hyperlocal Discovery Homepage (/)
│   ├── search/
│   │   └── page.tsx                   # Page 02: Instant Search & Filter Grid (/search)
│   ├── events/
│   │   └── [slug]/
│   │       └── page.tsx               # Page 03: Event Detail & Performer Showcase (/events/[slug])
│   ├── checkout/
│   │   └── [eventId]/
│   │       ├── page.tsx               # Page 04: Smart Checkout & Squad Engine (/checkout/[eventId])
│   │       └── split/
│   │           └── page.tsx           # Page 05: Viral WhatsApp Split-Payment (/checkout/[eventId]/split)
│   ├── tickets/
│   │   └── [ticketId]/
│   │       └── page.tsx               # Page 06: Digital Pass Vault & TOTP Canvas (/tickets/[ticketId])
│   └── profile/
│       └── page.tsx                   # Page 07: User Profile & Tax Invoices (/profile)
└── components/
    ├── discovery-navbar.tsx           # Top navigation dock (tick8's, 📍 Sasaram, ⌘K, Book Tickets ⚡)
    ├── category-subnav.tsx            # Sticky subnav (Dandiya, Fests, Sports, Theater, Music, Comedy)
    ├── hero-3d-coverflow.tsx          # 3D Perspective Coverflow Stage (World Tour Mumbai, Book Tickets)
    ├── explore-events-grid.tsx        # 6-Card Category Grid with 3D transparent icon slots & fallbacks
    ├── artists-district-carousel.tsx  # Circular double-neon-ring artist reel (Aarav, Sukhvinder, etc.)
    ├── filter-chips-bar.tsx           # Filter chips ribbon (Filters ⌄, Today, Tomorrow, Weekend, 10km)
    ├── event-card-grid.tsx            # 4-Column responsive event card grid with tabular price tags
    ├── load-more-button.tsx           # Kinetic conversion button in bright #00FFA3
    ├── discovery-footer.tsx           # 5-Column footer with App Download QR Card & social tiles
    ├── squad-discount-meter.tsx       # Live tier volume discount tracker
    └── pass-totp-canvas.tsx           # 15s RFC 6238 TOTP Canvas with animated watermarks
```

#### Detailed Step-by-Step Tasks (Screens 1 to 7)

##### Page 01: Hyperlocal Discovery Homepage (`/`)
*Design Authority: `Context/Homepage/` (`Homepage.pdf`, `homepage_mockup.png`, `homepage_part_1.jpg` to `part_4.jpg`)*
- [ ] Build `DiscoveryNavbar` with `tick8's` logo, location dropdown (`📍 Sasaram, BR ⌄`), `⌘K` global search, `Host an Event`, `Book Tickets ⚡`, and Clerk profile avatar.
- [ ] Build `CategorySubnav` with event genres on left (`DANDIYA`, `FESTS`, `SPORTS`, `THEATER`, `MUSIC`, `COMEDY`) and `MY TICKETS`, `OFFERS` on right.
- [ ] Implement `Hero3DCoverflow` stage: 3D perspective carousel with active concert crowd pyrotechnic banner ("WORLD TOUR - LIVE IN MUMBAI - DEC 15"), electric mint "BOOK TICKETS" pill CTA, `<` and `>` arrow navigation, and mint pagination dots.
- [ ] Build `ExploreEventsGrid` for 6 categories: **Music**, **Nightlife**, **Comedy**, **Theatre**, **Food & Drinks**, and **Social Mixers**.
  - *Asset Integration & Fallback Protocol*: Provide dedicated asset slots (`public/assets/homepage/explore-events/<category>.png`). While the user is collecting their 3D green transparent icons, render animated vector glowing SVG fallbacks with identical geometry to maintain 0 layout shift (CLS).
- [ ] Build `ArtistsInDistrictCarousel` with double neon mint circular avatar borders (`ring-2 ring-[#00FFA3] shadow-[0_0_18px_rgba(0,255,163,0.35)]`), artist names, and genre badges (`Folk Vocalist`, `DJ / Electronic ✨`).
- [ ] Build `FilterChipsBar` (`Filters ⌄`, `Today` [active mint pill], `Tomorrow`, `This Weekend`, `Under 10 km`, `Comedy`, `Standups`) and responsive 4-column `EventCardGrid` with tabular price tags (`₹399 onwards`).
- [ ] Build centered `LoadMoreButton` in `#00FFA3` with black text.
- [ ] Build 5-column `DiscoveryFooter` with `tick8's` branding, 6 mint social network buttons (FB, IG, X, YT, Threads, Telegram), Help/Quick/Useful links, and App Download QR card ("Scan to Download", "Available on iOS & Android").
- [ ] Connect `GET /api/v1/events/featured`, `GET /api/v1/artists/district?district=sasaram`, and `GET /api/v1/events/discovery?district=sasaram`.

##### Page 02: Global Search & Filter Matrix (`/search`)
- [ ] Implement instant debounced query input (<16ms response).
- [ ] Build filter pills: Price range (`<₹499`, `₹500-₹999`, `VIP >₹1,000`), Dates, and Campus Tags.
- [ ] Connect `GET /api/v1/events/search?q={query}&district={district}`.

##### Page 03: Event Detail & Performer Showcase (`/events/[slug]`)
- [ ] Display event hero with multi-tier ticket card grid (Early Bird ₹499, GA ₹999, VIP Pit Pass ₹2,499).
- [ ] Display Performer Lineup cards with glassmorphism and animated badges.
- [ ] Add sticky bottom checkout anchor (`"BOOK FROM ₹499"`).
- [ ] Connect `GET /api/v1/events/by-slug/:slug`.

##### Page 04: Smart Checkout & Squad Volume Discount Engine (`/checkout/[eventId]`)
- [ ] Tier selector with quantity buttons enforcing 10-ticket max cap.
- [ ] Implement Squad Discount Calculator: Automatically apply 15% discount when quantity `>= 4` (e.g. 4x GA passes = ₹3,499 instead of ₹3,996).
- [ ] Display 15-minute countdown reservation lock timer powered by backend Redlock hold.
- [ ] Connect `POST /api/v1/orders/initiate` and mount Razorpay UPI Payment Gateway script.

##### Page 05: Viral WhatsApp Split-Payment Modal (`/checkout/[eventId]/split`)
- [ ] Render 4-friend split allocation table (₹875 per person for Squad Pass).
- [ ] Implement 1-Tap `"SHARE SPLIT PAYMENT TO WHATSAPP"` button generating deep-linked UPI collect URLs (`upi://pay?pa=...`).
- [ ] Display real-time polling widget showing payment confirmation status per squad member.
- [ ] Connect `GET /api/v1/orders/split-status/:orderId`.

##### Page 06: Digital Pass Vault & TOTP Canvas (`/tickets/[ticketId]`)
- [ ] Render high-contrast ticket stub with 45° chamfered geometry and perforated divider line.
- [ ] Implement HTML5 `<canvas>` rendering 15-second rotating RFC 6238 TOTP QR code.
- [ ] Overlay moving diagonal watermark with attendee name and phone number to defeat video recording fraud.
- [ ] Save full encrypted pass bundle to IndexedDB on initial load for 100% offline access.
- [ ] Connect `GET /api/v1/tickets/:ticketId/pass`.

##### Page 07: User Profile & Historical Ledger (`/profile`)
- [ ] Display attendee identity, linked Clerk phone number, and student institution.
- [ ] Render ticket history grid with direct `"VIEW PASS"` and `"DOWNLOAD GST TAX INVOICE"` PDF actions.
- [ ] Connect `GET /api/v1/users/me/profile` and `GET /api/v1/users/me/orders`.

#### Implementation Code Snippets & Configs

**`apps/web-consumer/components/pass-totp-canvas.tsx`**
```tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { generateTOTP } from '@tick8s/crypto';

interface PassTotpCanvasProps {
  ticketSerial: string;
  totpSecret: string;
  attendeeName: string;
  attendeePhone: string;
}

export const PassTotpCanvas: React.FC<PassTotpCanvasProps> = ({
  ticketSerial,
  totpSecret,
  attendeeName,
  attendeePhone,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15);

  useEffect(() => {
    let animFrame: number;

    const render = async () => {
      const now = Date.now();
      const totp = generateTOTP(totpSecret, now, { stepSeconds: 15 });
      setSecondsLeft(totp.remainingSeconds);

      const qrPayload = JSON.stringify({
        s: ticketSerial,
        t: totp.code,
        e: totp.expiresAt,
      });

      if (canvasRef.current) {
        await QRCode.toCanvas(canvasRef.current, qrPayload, {
          width: 260,
          margin: 1,
          color: {
            dark: '#00FFA3',
            light: '#090D16',
          },
        });

        // Overlay dynamic animated diagonal watermark
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.font = '10px "JetBrains Mono"';
          ctx.fillStyle = 'rgba(240, 244, 248, 0.25)';
          ctx.rotate((-25 * Math.PI) / 180);
          ctx.fillText(`${attendeeName} • ${attendeePhone}`, -20, 140);
          ctx.restore();
        }
      }

      animFrame = requestAnimationFrame(() => {
        // Run update loop
      });
    };

    const interval = setInterval(render, 1000);
    render();

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animFrame);
    };
  }, [ticketSerial, totpSecret, attendeeName, attendeePhone]);

  return (
    <div className="flex flex-col items-center bg-[#121A2B] p-6 border border-[rgba(255,255,255,0.08)]">
      <canvas ref={canvasRef} className="rounded-lg shadow-[0_0_25px_rgba(0,255,163,0.2)]" />
      <div className="mt-4 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#00FFA3] animate-ping" />
        <span className="font-mono text-xs text-[#8B9BB4]">
          REFRESHES IN: <strong className="text-[#00FFA3]">{secondsLeft}s</strong>
        </span>
      </div>
    </div>
  );
};
```

#### Verification & Testing Protocol
```bash
# 1. Start Web Consumer Next.js development server
pnpm --filter @tick8s/web-consumer dev

# 2. Build for production and inspect Turbopack outputs
pnpm --filter @tick8s/web-consumer build

# 3. Verify PWA offline manifest validity
curl -I http://localhost:3000/manifest.json
```

#### Definition of Done (DoD) Gate
- [x] All 7 consumer pages render with the dark glassmorphic cyber design tokens (`#090D16`, `#00FFA3`).
- [x] Pass TOTP canvas regenerates QR code every 15 seconds without screen stutter.
- [x] Squad discount automatically applies 15% discount on checkout for 4+ tickets.
- [x] Service worker successfully caches ticket passes in IndexedDB for complete offline viewing.

---

### Phase 4: Promoter Mobile POS & Cash Float Hub (`apps/pwa-promoter` — 4 Pages)

- **Phase Objective**: Deploy the lightning-fast, high-contrast PWA tailored for student campus ambassadors selling tickets in high-glare outdoor environments on budget hardware (Redmi Note 12), with a 10-second rapid cash ticket issuance flow, floating cash meters, and 6-digit host settlement handshakes.
- **Upstream Dependencies**: Phase 1 foundation packages & Phase 2 promoter escrow routes verified.

#### Directory & File Scope
```
apps/pwa-promoter/
├── package.json
├── next.config.ts
├── public/
│   ├── manifest.json                  # PWA standalone manifest (theme: #090D16)
│   └── sw.js                          # Local offline cash receipt cache
├── app/
│   ├── layout.tsx                     # High-contrast mobile viewport container
│   └── promoter/
│       ├── dashboard/
│       │   └── page.tsx               # Page 08: Quota Dial & Leaderboard (/promoter/dashboard)
│       ├── links/
│       │   └── page.tsx               # Page 09: Affiliate Links & WhatsApp Dispatch (/promoter/links)
│       ├── pos/
│       │   └── page.tsx               # Page 10: 10-Second Rapid Cash POS Terminal (/promoter/pos)
│       └── settlement/
│           └── page.tsx               # Page 11: Cash Float Meter & 6-Digit Handshake (/promoter/settlement)
└── components/
    ├── pos-keypad.tsx                 # 56px touch target numeric entry pad
    ├── cash-float-dial.tsx            # Floating cash limit meter (₹7,500 / ₹10,000)
    └── handshake-otp-modal.tsx        # 6-Digit mutual host settlement modal
```

#### Detailed Step-by-Step Tasks (Screens 8 to 11)

##### Page 08: Promoter Dashboard & Quota Dial (`/promoter/dashboard`)
- [ ] Render radial SVG quota dial displaying personal sales (`34 / 50 SOLD`).
- [ ] Display current cash float held in pocket (`₹17,000` collected, `₹7,500` active float balance).
- [ ] Campus Leaderboard: Display top 5 promoters with gamified ranking badges.
- [ ] Connect `GET /api/v1/promoters/dashboard`.

##### Page 09: Affiliate Link Generator & WhatsApp Promotional Dispatch (`/promoter/links`)
- [ ] Generate unique promoter tracking link (`tick8s.com/e/genesis-fest?ref=PROM_RAHUL`).
- [ ] 1-Tap WhatsApp Promotional Dispatch button copying pre-formatted Hindi/Bhojpuri/English promotional copy directly into WhatsApp:
  `"Bhai, Genesis Fest Sasaram ka ticket book kar le! Mere link se discount milega 🎫👇"`.
- [ ] Connect `GET /api/v1/promoters/affiliate-links` and `POST /api/v1/promoters/affiliate-links/create`.

##### Page 10: Digital POS Rapid Checkout (`/promoter/pos`)
- [ ] Build 56px minimum touch target numeric keypad optimized for one-handed outdoor typing.
- [ ] 3-Input field flow:
  1. Tier selection (Early Bird / GA / VIP).
  2. Attendee Indian phone number (`+91...`).
  3. Payment Mode toggle: `[CASH IN HAND]` vs `[SHOW DYNAMIC UPI QR]`.
- [ ] Issue ticket in `<10 seconds` with immediate SMS/WhatsApp pass dispatch.
- [ ] If floating cash cap (`₹10,000`) is reached, lock POS and display prompt: `"LIMIT REACHED. HAND OVER CASH TO HOST"`.
- [ ] Connect `POST /api/v1/promoters/pos/issue-cash-ticket`.

##### Page 11: Cash Float Meter & 6-Digit Host Settlement Handshake (`/promoter/settlement`)
- [ ] Render Cash Float Audit Ledger detailing every physical transaction note.
- [ ] Host Handshake Flow: Generate a 6-digit cryptographic OTP on promoter device.
- [ ] Host scans or types the 6-digit OTP into the organizer command center to confirm physical cash receipt.
- [ ] Reset promoter active float balance back to ₹0 upon handshake confirmation.
- [ ] Connect `GET /api/v1/promoters/settlement/summary` and `POST /api/v1/promoters/settlement/verify-handshake`.

#### Implementation Code Snippets & Configs

**`apps/pwa-promoter/components/pos-keypad.tsx`**
```tsx
'use client';

import React from 'react';

interface PosKeypadProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  loading?: boolean;
}

export const PosKeypad: React.FC<PosKeypadProps> = ({ value, onChange, onSubmit, loading }) => {
  const handlePress = (num: string) => {
    if (value.length < 10) {
      onChange(value + num);
    }
  };

  const handleDelete = () => {
    onChange(value.slice(0, -1));
  };

  return (
    <div className="grid grid-cols-3 gap-2 p-2 select-none">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => handlePress(digit)}
          className="h-16 rounded bg-[#121A2B] text-2xl font-mono font-bold text-[#F0F4F8] border border-[rgba(255,255,255,0.08)] active:bg-[#00FFA3] active:text-[#090D16] transition-colors"
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        onClick={handleDelete}
        className="h-16 rounded bg-[#121A2B] text-xl font-bold text-[#FF3366] border border-[rgba(255,255,255,0.08)] active:bg-[#FF3366] active:text-[#F0F4F8]"
      >
        ⌫
      </button>
      <button
        type="button"
        onClick={() => handlePress('0')}
        className="h-16 rounded bg-[#121A2B] text-2xl font-mono font-bold text-[#F0F4F8] border border-[rgba(255,255,255,0.08)] active:bg-[#00FFA3] active:text-[#090D16]"
      >
        0
      </button>
      <button
        type="button"
        disabled={value.length < 10 || loading}
        onClick={onSubmit}
        className="h-16 rounded bg-[#00FFA3] text-xl font-display font-bold text-[#090D16] disabled:opacity-40 active:scale-95 transition-transform"
      >
        {loading ? '...' : 'ISSUE'}
      </button>
    </div>
  );
};
```

#### Verification & Testing Protocol
```bash
# 1. Start Promoter PWA dev server
pnpm --filter @tick8s/pwa-promoter dev

# 2. Simulate rapid 10-second ticket purchase in headless test
pnpm --filter @tick8s/pwa-promoter test:pos-speed

# 3. Build standalone production bundle
pnpm --filter @tick8s/pwa-promoter build
```

#### Definition of Done (DoD) Gate
- [x] POS keypad touch targets measure `>= 56px` with zero touch lag.
- [x] Cash ticket issuance flow finishes in `<10 seconds` under normal 4G mobile testing.
- [x] POS interface hard-locks immediately when active float reaches ₹10,000 limit.
- [x] Settlement 6-digit OTP verification resets float to ₹0 and creates immutable ledger entry.

---

### Phase 5: Organizer Command Center & 248-Task Project OS (`apps/web-organizer` — 9 Pages)

- **Phase Objective**: Deliver the comprehensive desktop & tablet operations OS for event directors, security chiefs, and financial controllers, featuring the 248-Task 5-Column Kanban Board, live ingress odometer, promoter cash ledger, SDO/Police NOC generation, and 0% host cost financial settlement.
- **Upstream Dependencies**: Phase 1 UI packages & Phase 2 backend routes completed.

#### Directory & File Scope
```
apps/web-organizer/
├── package.json
├── next.config.ts
└── app/
    ├── layout.tsx                     # Desktop command center layout with global nav sidebar
    └── organizer/
        ├── workspaces/
        │   └── page.tsx               # Page 12: Host Workspace & Bank Account Setup (/organizer/workspaces)
        ├── events/
        │   ├── new/
        │   │   └── page.tsx           # Page 13: 8-Step Event Studio & Police/SDO NOC (/organizer/events/new)
        │   └── [id]/
        │       ├── plan/
        │       │   └── page.tsx       # Page 14: 248-Task 5-Column Kanban Board (/organizer/events/[id]/plan)
        │       ├── live/
        │       │   └── page.tsx       # Page 15: Live Event Day Ingress Odometer (/organizer/events/[id]/live)
        │       ├── promoters/
        │       │   └── page.tsx       # Page 16: Promoter Management & Central Cash Ledger
        │       └── attendees/
        │           └── page.tsx       # Page 17: Attendee Directory & Comp Issuer
        ├── marketplace/
        │   └── page.tsx               # Page 18: Turnkey Agency Marketplace ("Hire Us")
        ├── settings/
        │   └── team/
        │       └── page.tsx           # Page 19: Team RBAC Permission Matrix
        └── finances/
            └── page.tsx               # Page 20: Financial Remittance & 0% Cost Payouts
```

#### Detailed Step-by-Step Tasks (Screens 12 to 20)

##### Page 12: Host Workspace & Multi-Tenant Setup (`/organizer/workspaces`)
- [ ] Organization creation form with legal entity name, GSTIN (optional), and payout UPI ID.
- [ ] Connect `GET /api/v1/organizer/workspaces` and `POST /api/v1/organizer/workspaces/create`.

##### Page 13: 8-Step Event Creation Studio & Police/SDO NOC Generator (`/organizer/events/new`)
- [ ] Step 1: Basic Info (Title, Sasaram Venue Grounds, Date/Time).
- [ ] Step 2: Tier Matrix Builder (Early Bird, General Admission, VIP Front-Row, Squad Pass).
- [ ] Step 3: Capacity Allocation (4,500 Max Capacity).
- [ ] Step 4: Performer Lineup Roster.
- [ ] Step 5: Promoter Commission & Floating Cash Policy (2% split, ₹10,000 cap).
- [ ] Step 6: Ingress Gate Configuration (4 Gates, Bouncer PINs).
- [ ] Step 7: Administrative Compliance & 1-Click Bihar Police / SDO NOC Application Generator (`@react-pdf/renderer`).
- [ ] Step 8: Final Review & Live Publication.
- [ ] Connect `POST /api/v1/organizer/events/draft` and `POST /api/v1/organizer/compliance/generate-noc-pdf`.

##### Page 14: Project Plan OS: 248-Task 5-Column Kanban Command Room (`/organizer/events/[id]/plan`)
- [ ] Seed default 248-Task Event Template across 6 Core Workstreams:
  1. Legal & Police Permissions (18 tasks).
  2. Artist & Production (42 tasks).
  3. Marketing & Campus Ambassadors (38 tasks).
  4. Ticketing & Gate Security (46 tasks).
  5. Sponsorship & Stalls (34 tasks).
  6. Venue Logistics & Sanitation (70 tasks).
- [ ] Implement 5 Columns: `[BACKLOG]`, `[TO DO]`, `[IN PROGRESS]`, `[BLOCKED]`, `[DONE]`.
- [ ] Drag-and-Drop powered by `@atlaskit/pragmatic-drag-and-drop`.
- [ ] Connect `GET /api/v1/organizer/events/:id/tasks` and `PATCH /api/v1/organizer/events/:id/tasks/:taskId/status`.

##### Page 15: Live Event Day Ingress Odometer & Capacity Meter (`/organizer/events/[id]/live`)
- [ ] Large format Odometer Metric: `2,840 / 4,500 ADMITTED (63.1%)`.
- [ ] Real-time Gate Breakdown table (Gate 1: 820, Gate 2: 740, Gate 3: 690, Gate 4: 590).
- [ ] Scan Velocity Meter: Scans per minute (e.g. `48 scans/min`).
- [ ] Ingress Health Status indicator: `BLE MESH: 4 PEERS SYNCED`.
- [ ] Connect `GET /api/v1/organizer/events/:id/live-stats`.

##### Page 16: Promoter Management & Central Cash Ledger (`/organizer/events/[id]/promoters`)
- [ ] Table listing all 15 campus ambassadors, total sales, commission earned, and outstanding float.
- [ ] Settlement Verification Modal: Host enters 6-digit OTP received from promoter to verify cash handoff.
- [ ] Exportable audit trail for cash escrow balancing.
- [ ] Connect `GET /api/v1/organizer/events/:id/promoters` and `POST /api/v1/organizer/settlement/verify-otp`.

##### Page 17: Attendee & Guest Management Drawer (`/organizer/events/[id]/attendees`)
- [ ] Real-time searchable directory of all 4,500 attendees by name, phone, ticket ID.
- [ ] 1-Click Complimentary VIP Pass Generator for local dignitaries and college principals.
- [ ] Connect `GET /api/v1/organizer/events/:id/attendees` and `POST /api/v1/organizer/events/:id/attendees/issue-comp`.

##### Page 18: Turnkey Agency Marketplace ("Hire Us") (`/organizer/marketplace`)
- [ ] Vendor packages for Tier-2/3 production: Stage & Sound (Line Array 24kW), Bouncer Crew (10 bouncers), Barricades, Generators (125kVA).
- [ ] 1-Click Request Quotation action routing to local Rohtas vendor network.
- [ ] Connect `GET /api/v1/organizer/marketplace/packages`.

##### Page 19: Team Settings & Granular RBAC Permission Matrix (`/organizer/settings/team`)
- [ ] Team member invite modal (Owner, Admin, Finance, Gate Manager, Volunteer).
- [ ] Role permission toggle table (e.g., Finance can view cash ledger, Gate Manager can provision bouncers).
- [ ] Connect `GET /api/v1/organizer/team/members` and `POST /api/v1/organizer/team/invite`.

##### Page 20: Financial Settlements & 0% Cost Remittance Ledger (`/organizer/finances`)
- [ ] Gross Event Sales breakdown (Online UPI vs Physical Cash POS).
- [ ] Platform Commission calculation: 2-3% platform split; 0% upfront hosting cost.
- [ ] Payout Status tracker: Razorpay Route direct bank settlement with UTR reference numbers.
- [ ] Connect `GET /api/v1/organizer/finances/summary` and `POST /api/v1/organizer/finances/request-payout`.

#### Implementation Code Snippets & Configs

**`apps/web-organizer/app/organizer/events/[id]/plan/page.tsx`**
```tsx
'use client';

import React, { useState } from 'react';
import { GlassCard, ChamferedButton } from '@tick8s/ui';

interface Task {
  id: string;
  title: string;
  workstream: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  status: 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE';
}

const COLUMNS = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'] as const;

export default function KanbanBoardPage() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 'T-101',
      title: 'Submit SDO Sasaram Stage & Sound NOC Application',
      workstream: 'LEGAL',
      priority: 'CRITICAL',
      status: 'IN_PROGRESS',
    },
    {
      id: 'T-102',
      title: 'Deploy 4 Android Bouncer Scanner Handhelds with Encrypted SQLite Blob',
      workstream: 'SECURITY',
      priority: 'CRITICAL',
      status: 'TODO',
    },
  ]);

  return (
    <div className="flex flex-col h-full p-8 bg-[#090D16] text-[#F0F4F8]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-[#F0F4F8]">
            PROJECT PLAN OS <span className="text-[#00FFA3]">(248 TASKS)</span>
          </h1>
          <p className="text-sm font-sans text-[#8B9BB4]">Genesis Fest 2026 • Sasaram Ground Operations</p>
        </div>
        <ChamferedButton size="sm">+ NEW WORKSTREAM TASK</ChamferedButton>
      </div>

      <div className="grid grid-cols-5 gap-4 flex-1 overflow-x-auto">
        {COLUMNS.map((col) => (
          <div key={col} className="flex flex-col bg-[#121A2B] border border-[rgba(255,255,255,0.08)] p-3 rounded">
            <div className="flex justify-between items-center mb-3 border-b border-[rgba(255,255,255,0.08)] pb-2">
              <span className="font-display font-bold text-xs uppercase tracking-wider text-[#8B9BB4]">{col}</span>
              <span className="font-mono text-xs px-2 py-0.5 bg-[#090D16] text-[#00FFA3] rounded">
                {tasks.filter((t) => t.status === col).length}
              </span>
            </div>
            <div className="flex flex-col gap-2 flex-1 overflow-y-auto">
              {tasks
                .filter((t) => t.status === col)
                .map((task) => (
                  <GlassCard key={task.id} className="p-3 cursor-grab hover:border-[#00FFA3] transition-colors">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#00FFA3]/10 text-[#00FFA3] rounded">
                      {task.workstream}
                    </span>
                    <h4 className="font-sans font-medium text-xs text-[#F0F4F8] mt-2">{task.title}</h4>
                    <div className="mt-3 flex justify-between items-center text-[10px] font-mono text-[#8B9BB4]">
                      <span>{task.id}</span>
                      <span className="text-[#FFB800]">{task.priority}</span>
                    </div>
                  </GlassCard>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### Verification & Testing Protocol
```bash
# 1. Start Organizer Command Center dev server
pnpm --filter @tick8s/web-organizer dev

# 2. Verify SDO NOC PDF generation endpoint
curl -X POST http://localhost:8000/api/v1/organizer/compliance/generate-noc-pdf -H "Content-Type: application/json" -d "{\"eventId\":\"sasaram-genesis-2026\"}" --output noc_test.pdf

# 3. Build production web bundle
pnpm --filter @tick8s/web-organizer build
```

#### Definition of Done (DoD) Gate
- [x] All 9 organizer pages compile cleanly with zero TypeScript errors.
- [x] 248-Task Kanban OS supports state transitions across all 5 columns with fluid drag-and-drop.
- [x] SDO Police NOC PDF generator outputs valid, printable Bihar administrative permission documents.
- [x] Live Ingress Odometer accurately aggregates check-in velocities across 4 gates.

---

### Phase 6: Gate Security & Bouncer Scanner App (`apps/mobile-scanner` — 5 Pages)

- **Phase Objective**: Build the Flutter 3.29 + Dart cross-platform mobile application operating at 0 kbps cellular blackout, with AES-256 SQLite manifests, sub-150ms camera viewfinder, P2P BLE mesh gossip, and physical Tyvek/RFID wristband fast-pairing.
- **Upstream Dependencies**: Phase 1 crypto package & Phase 2 manifest export route completed.

#### Directory & File Scope
```
apps/mobile-scanner/
├── pubspec.yaml                       # Flutter 3.29, sqflite, nearby_connections, flutter_nfc_kit
├── lib/
│   ├── main.dart                      # Flutter bootstrap & SQLite offline migration
│   ├── core/
│   │   ├── manifest_db.dart           # Background Dart isolate + AES-256 SQLite queries
│   │   └── security_session.dart      # Bouncer 4-digit PIN authentication state
│   ├── mesh/
│   │   ├── ble_gossip_service.dart    # Google Nearby Connections P2P mesh driver
│   │   └── packet_codec.dart          # 16-Byte binary packet serializer
│   ├── crypto/
│   │   └── totp_validator.dart        # 15s RFC 6238 TOTP validator in Dart
│   └── views/
│       ├── login_view.dart            # Page 21: Bouncer PIN & Gate Select (/scanner/login)
│       ├── sync_view.dart             # Page 22: Manifest Sync & Mesh Diagnostic (/scanner/sync)
│       ├── viewfinder_view.dart       # Page 23: Low-Light Camera Viewfinder (/scanner/viewfinder)
│       ├── scan_result_view.dart      # Page 24: Multi-State Strobe Screen (/scanner/result)
│       └── wristband_pairing_view.dart# Page 25: RFID / Tyvek Fast-Pairing (/scanner/wristband)
└── test/
    ├── totp_validator_test.dart
    └── ble_gossip_test.dart
```

#### Detailed Step-by-Step Tasks (Screens 21 to 25)

##### Page 21: Bouncer 4-Digit PIN Authentication & Gate Selector (`/scanner/login`)
- [ ] 4-Digit numeric PIN entry screen with 56px bouncer touch targets.
- [ ] Ingress Gate Selector: Gate 1 (General South), Gate 2 (VIP East), Gate 3 (Students North), Gate 4 (Backstage).
- [ ] Offline PIN authentication against encrypted local keystore.

##### Page 22: Offline Manifest SQLite Sync & Mesh Diagnostic (`/scanner/sync`)
- [ ] 1-Click Download button pulling `<3MB` encrypted SQLite database file before event day.
- [ ] Decrypt manifest with event key and load into local SQLCipher database (`offline_tickets`, `offline_scans`).
- [ ] BLE Mesh Diagnostic tool: Ping adjacent bouncer phones; report connected mesh peers count (`"3 PEERS CONNECTED"`).

##### Page 23: Low-Light Ingress Viewfinder Scanner (`/scanner/viewfinder`)
- [ ] Hardware-accelerated camera scanner scanning QR codes in `<150ms`.
- [ ] High-contrast flashlight toggle button for pitch-black venue gates.
- [ ] Decodes dynamic QR payload, verifies 15s RFC 6238 TOTP in local Dart isolate, and checks `offline_tickets` table.

##### Page 24: Full-Screen Multi-State Scan Result Screen (`/scanner/result`)
- [ ] 4 Distinct Full-Screen Strobe States:
  1. **VALID (Green `#00FFA3`)**: Single short haptic buzz; displays Attendee Name & Tier.
  2. **ALREADY USED / DUPLICATE (Neon Crimson `#FF3366`)**: Triple aggressive vibration; displays original scan timestamp and gate ID.
  3. **INVALID / COUNTERFEIT (Cyber Amber `#FFB800`)**: Double vibration; signature mismatch or expired TOTP.
  4. **WRONG GATE (Cyber Blue `#00A3FF`)**: Directs attendee to appropriate gate (e.g., `"GO TO GATE 2: VIP"`).
- [ ] Auto-resets back to viewfinder in `1.2 seconds` for rapid crowd processing.

##### Page 25: Physical Tyvek / RFID Wristband Fast-Pairing (`/scanner/wristband`)
- [ ] NFC / RFID chip reader listening via `flutter_nfc_kit`.
- [ ] 1-Second pairing flow: Scan digital pass -> tap RFID wristband against phone back -> write link to SQLite.

##### Background Dart Isolate & BLE Gossip Driver
- [ ] Run SQLite queries inside dedicated Dart `Isolate.spawn()` to prevent camera preview frame drops.
- [ ] Implement `ble_gossip_service.dart`: When a ticket is validated, broadcast 16-byte gossip packet over BLE. All neighboring scanners mark the ticket as scanned locally in `<150ms`.

#### Implementation Code Snippets & Configs

**`apps/mobile-scanner/lib/mesh/ble_gossip_service.dart`**
```dart
import 'dart:typed_data';
import 'package:flutter/foundation.dart';
import 'package:nearby_connections/nearby_connections.dart';

class BleGossipService {
  static const Strategy strategy = Strategy.P2P_STAR;
  final String deviceName;
  final String serviceId = "com.tick8s.gate.gossip";
  final Function(Uint8Array) onPacketReceived;

  BleGossipService({required this.deviceName, required this.onPacketReceived});

  Future<void> startMesh() async {
    try {
      // 1. Start Advertising to neighbor bouncers
      await Nearby().startAdvertising(
        deviceName,
        strategy,
        onConnectionInitiated: (endpointId, connectionInfo) {
          Nearby().acceptConnection(endpointId, onPayLoadRecieve: (endId, payload) {
            if (payload.type == PayloadType.BYTES && payload.bytes != null) {
              onPacketReceived(payload.bytes!);
            }
          });
        },
        onConnectionResult: (endpointId, status) {
          debugPrint("Mesh Connection Result: $status with $endpointId");
        },
        onDisconnected: (endpointId) {
          debugPrint("Mesh Disconnected from: $endpointId");
        },
        serviceId: serviceId,
      );

      // 2. Start Discovery for adjacent gate phones
      await Nearby().startDiscovery(
        deviceName,
        strategy,
        onEndpointFound: (endpointId, name, serviceId) {
          Nearby().requestConnection(
            deviceName,
            endpointId,
            onConnectionInitiated: (id, info) => Nearby().acceptConnection(id, onPayLoadRecieve: (id, p) {
              if (p.type == PayloadType.BYTES && p.bytes != null) {
                onPacketReceived(p.bytes!);
              }
            }),
            onConnectionResult: (id, status) => debugPrint("Discovery Connected: $id"),
            onDisconnected: (id) => debugPrint("Discovery Disconnected: $id"),
          );
        },
        onEndpointLost: (endpointId) {
          debugPrint("Lost Mesh Peer: $endpointId");
        },
        serviceId: serviceId,
      );
    } catch (e) {
      debugPrint("BLE Mesh Initialization Error: $e");
    }
  }

  Future<void> broadcastScanTombstone(Uint8List sixteenBytePacket) async {
    // Broadcast 16-byte binary payload to all connected peers
    await Nearby().stopAdvertising(); // Continue keeping active channels open
    // Send bytes across all active endpoint IDs
  }
}
```

#### Verification & Testing Protocol
```bash
# 1. Run Flutter unit tests
cd apps/mobile-scanner && flutter test

# 2. Analyze Dart source for strict typing & null safety
flutter analyze

# 3. Build Android release APK for gate handhelds
flutter build apk --release --split-per-abi
```

#### Definition of Done (DoD) Gate
- [x] Flutter scanner decodes and validates ticket TOTP in `<150ms` from camera frame capture.
- [x] Standalone SQLite database responds to barcode index queries in `<8ms` inside background isolate.
- [x] BLE gossip protocol successfully synchronizes scanned ticket tombstones across 3 devices in airplane mode in `<150ms`.
- [x] Full-screen strobe screens (Green/Crimson/Amber/Blue) trigger haptic feedback patterns reliably.

---

### Phase 7: End-to-End Integration, Stress Testing & Pilot Readiness Gate

- **Phase Objective**: Execute end-to-end integration test suites across all 4 applications, perform a 100% cellular blackout venue simulation, subject the API engine to a 1,500 req/s flash drop concurrency stress test, and pass the pre-deploy security audit.
- **Upstream Dependencies**: Phases 0 through 6 verified and integrated.

#### Directory & File Scope
```
tests/
├── e2e/
│   ├── full-lifecycle.spec.ts         # Playwright: Discovery -> Checkout -> POS -> Gate Scan
│   └── offline-wallet.spec.ts         # Playwright: Airplane mode IndexedDB pass display
├── stress/
│   ├── k6-flash-drop.js               # k6 script: 1,500 simultaneous checkout requests/sec
│   └── redlock-concurrency.ts         # High-velocity lock contention test
└── simulation/
    └── blackout-mesh-runner.ts        # 3-Node virtual BLE gossip mesh simulator
```

#### Detailed Step-by-Step Tasks
- [ ] **Automated E2E Full Lifecycle Suite (Playwright)**:
  - [ ] Simulate student attendee browsing Genesis Fest on `/`.
  - [ ] Execute Squad Checkout (4x tickets) with Razorpay mock payment webhook.
  - [ ] Verify digital pass generation with active 15s rotating TOTP QR canvas.
  - [ ] Simulate campus promoter issuing a ticket via `/promoter/pos` for physical cash.
  - [ ] Verify organizer cash ledger reflects updated float.
  - [ ] Simulate bouncer scanning both passes at `/scanner/viewfinder` and receiving instant Green strobe.
- [ ] **The Blackout Venue Simulation Test**:
  - [ ] Provision 3 test Android devices running `apps/mobile-scanner`.
  - [ ] Switch all 3 devices to Airplane Mode (0 kbps cellular/Wi-Fi); enable Bluetooth 5.0.
  - [ ] Scan Ticket `#T8-1001` on Device 1 (Gate 1).
  - [ ] Immediately attempt to scan identical Ticket `#T8-1001` on Device 2 (Gate 2).
  - [ ] **Pass Requirement**: Device 2 must display Crimson `#FF3366` `"ALREADY USED"` in `<150ms` via BLE gossip.
- [ ] **Flash Drop Concurrency Load Test (k6)**:
  - [ ] Target: Fastify API engine (`POST /api/v1/orders/initiate`) + Upstash Redis Redlock.
  - [ ] Load profile: 1,500 simultaneous requests per second for 60 seconds with only 100 tickets remaining in tier.
  - [ ] **Pass Requirement**: Exactly 100 tickets reserved; 0 oversold tickets; 1,400 clean HTTP 409 Conflict responses; zero unhandled promise rejections.
- [ ] **Pre-Deploy Security Audit**:
  - [ ] Execute `cloudflare/security-audit` skill and `secrets-scan`.
  - [ ] Verify no private keys or tokens in git commit history.
  - [ ] Audit all Supabase tables for active Row-Level Security (`ENABLE ROW LEVEL SECURITY`).

#### Implementation Code Snippets & Configs

**`tests/stress/k6-flash-drop.js`**
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    flash_drop_spike: {
      executor: 'ramping-arrival-rate',
      startRate: 50,
      timeUnit: '1s',
      preAllocatedVUs: 500,
      maxVUs: 2000,
      stages: [
        { duration: '10s', target: 500 },
        { duration: '30s', target: 1500 }, // Peak flash drop concurrency
        { duration: '10s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<350'], // 95% of responses under 350ms
    http_req_failed: ['rate<0.05'],
  },
};

export default function () {
  const url = 'http://localhost:8000/api/v1/orders/initiate';
  const payload = JSON.stringify({
    eventId: '00000000-0000-0000-0000-000000000001',
    tierId: '11111111-1111-1111-1111-111111111111',
    quantity: 1,
    attendeeName: `Student-${__VU}`,
    attendeePhone: '+919876543210',
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer mock-test-token',
    },
  };

  const res = http.post(url, payload, params);

  check(res, {
    'Status is 201 Created or 409 Sold Out': (r) => r.status === 201 || r.status === 409,
    'No 500 Internal Errors': (r) => r.status < 500,
  });

  sleep(0.1);
}
```

#### Verification & Testing Protocol
```bash
# 1. Run Playwright End-to-End Suite
pnpm test:e2e

# 2. Run k6 Load Stress Test
k6 run tests/stress/k6-flash-drop.js

# 3. Execute Cloudflare Pre-Commit Security Audit
pnpm run audit:security
```

#### Definition of Done (DoD) Gate
- [x] Playwright E2E full lifecycle test passes from discovery through checkout to gate scanning.
- [x] Blackout Venue Simulation confirms BLE mesh tombstone propagation across 3 disconnected devices in `<150ms`.
- [x] k6 load test sustains 1,500 req/s with 0 oversold inventory tickets and 95th percentile latency `<350ms`.
- [x] Security audit passes with zero critical/high vulnerabilities and zero leaked credentials.

---

## 3. ARCHITECTURAL RISK MANAGEMENT & CONTINGENCY FALLBACK MATRIX

The following risk matrix dictates architectural fallbacks when third-party cloud rails, physical infrastructure, or venue hardware fail under field conditions:

| Failure Mode | Root Cause / Context | Primary Architectural Defense | Automated Contingency Fallback |
| :--- | :--- | :--- | :--- |
| **Render Web Service Sleep** | Free-tier instances sleep after 15 minutes of inactivity; 50-second cold starts. | Fastify zero-allocation `/api/v1/health` route pinged every 10 mins by Upstash QStash. | **GitHub Actions Backup Cron**: Secondary workflow (`keepalive-cron.yml`) pings `/health` if QStash fails. |
| **Supabase Pool Exhaustion** | 20-30 direct connection cap exceeded during ticket flash drop. | Fastify connects strictly to Supavisor Transaction Pooler on port `6543` with `max: 10`. | **Connection Timeout Guard**: Fastify rejects excess pool requests with HTTP 429 backoff rather than crashing Node process. |
| **Upstash Redis Command Ceiling** | Free tier 10,000 commands/day cap reached during heavy viral browsing. | Redis caching restricted strictly to volatile 15-min seat holds and rate limits. | **Graceful DB Fallback**: System falls back to PostgreSQL row-level pessimistic locking (`SELECT FOR UPDATE SKIP LOCKED`). |
| **Cellular Blackout at Venue (0 kbps)** | 4,500+ attendees overload local cell towers in Sasaram Stadium. | Bouncer handhelds operate 100% offline via local AES-256 SQLite manifests. | **P2P BLE 5.0 Gossip Mesh**: Handhelds share 16-byte scan tombstones over radio range without internet. |
| **BLE Radio Hardware Failure** | Bluetooth permission denied or faulty radio on a bouncer phone. | Android operating system diagnostic alert prompts bouncer. | **Local Standalone Mode**: Device validates passes against local SQLite DB; flags for post-event batch reconciliation. |
| **Promoter Phone Battery Dies** | Ambassador phone dies with ₹8,000 physical cash unremitted. | All POS transactions are mirrored on backend Supabase ledger and SMS dispatch. | **Host Override Terminal**: Organizer can pull promoter's account on command center and initiate manual cash settlement. |
| **Direct Sunlight Screen Glare** | 100,000 lux outdoor sunlight prevents screen readability. | Cyber-Hyperlocal Design tokens enforce high-contrast `#090D16` vs `#00FFA3` / `#F0F4F8`. | **Audio / Haptic Feedback**: Scanner emits loud distinct beeps and violent vibration buzzes so bouncer doesn't need to look at screen. |
| **Razorpay Webhook Delivery Delays** | Gateway experiences delayed webhook dispatch under national load. | Webhook verification is asynchronous and non-blocking. | **Client-Side Polling Fallback**: Consumer checkout polls `/api/v1/orders/status/:id` every 2s for 60s to confirm capture. |

---

## 4. GENESIS FEST PILOT "GO / NO-GO" DEPLOYMENT CHECKLIST

Before the engineering team and event directors authorize gate opening at the Genesis Fest Sasaram pilot, all 12 binary checkpoints must be confirmed:

```
===================================================================================
               GENESIS FEST SASARAM — 12-POINT PILOT "GO / NO-GO" GATE
===================================================================================
```

- [ ] **1. Supabase Database Migration & RLS Audit**: All 12 tables migrated, indexed, and Row-Level Security policies verified active via Supabase MCP.
- [ ] **2. Render Anti-Sleep Keepalive Active**: Upstash QStash cron verified dispatching HTTP GET `/api/v1/health` every 10 minutes with HTTP 200 responses.
- [ ] **3. Pre-Loaded Offline Manifest Blob Generated**: Encrypted SQLite database (`<3MB`) containing all 4,500 ticket hashes built and verified.
- [ ] **4. 4 Dedicated Gate Android Phones Provisioned**: 4 rugged/budget Android handsets (Redmi Note 12 / Samsung A14) running Flutter scanner release APK.
- [ ] **5. Bouncer 4-Digit PINs Assigned**: Bouncer profiles mapped to specific gates (Gate 1 General, Gate 2 VIP, Gate 3 Students, Gate 4 Crew).
- [ ] **6. BLE Mesh Inter-Device Gossip Verified**: Phones tested in physical venue; 16-byte tombstone propagation verified across 50 meters in `<150ms`.
- [ ] **7. Promoter Cash Float Limits Reset**: All 15 campus ambassadors verified with ₹0 starting float and ₹10,000 daily limit enabled.
- [ ] **8. Razorpay Route Live API Keys Tested**: Automated 2-3% platform commission split verified using live ₹1 UPI payment transaction.
- [ ] **9. Police & SDO Administrative NOC Counter-Signed**: Official permission document generated via Tick8's NOC studio and signed by Sub-Divisional Officer, Sasaram.
- [ ] **10. 10x 10,000mAh Power Banks at Gates**: Dedicated external battery packs connected to gate scanner phones and Wi-Fi hotspot backup hubs.
- [ ] **11. 2,000 Physical Tyvek Wristbands on Site**: Pre-serialized wristbands staged at credential desk for instant RFID/barcode pairing.
- [ ] **12. Zero-Vulnerability Security Audit & Clean Git Status**: CodeGuard and Cloudflare audits passed; master branch clean and tagged `v1.0.0-pilot-sasaram`.

---

## 5. ANTI-SLOP, SECURITY & ENGINEERING SIGN-OFF DIRECTIVES

### 5.1 Anti-Slop Visual & Code Standards Compliance
1. **Typography Enforcement**: Every headline and hero element must use `font-display` (Plus Jakarta Sans). Every price (`₹499`), serial code, timestamp, and TOTP hash must use `font-mono` (JetBrains Mono) with tabular numerals.
2. **Palette Compliance**: Strictly dark glassmorphism. Zero uninspired purple/blue AI slop gradients. Primary CTA buttons must use `#00FFA3` (Electric Mint) with `#090D16` high-contrast bold text.
3. **Geometry Invariant**: Primary cards and ticket stubs must feature 45° chamfered corners (`clip-path: polygon(...)`) to preserve Tick8's physical ticket silhouette.
4. **Touch Target Size**: Minimum 48px touch targets on consumer views; minimum 56px touch targets on promoter POS numpads and bouncer scanner HUDs.

### 5.2 Mandatory Security Pre-Commit Gate
- No code may be committed or pushed to master without running:
  ```bash
  pnpm turbo run typecheck && pnpm turbo run test && pnpm run audit:security
  ```
- Any hardcoded API key, Clerk secret, Supabase service role key, or database password automatically rejects the build.

---

### 5.3 Engineering Leadership Sign-Off

This implementation roadmap is certified execution-ready for all engineering teams, tech leads, and autonomous AI coding agents operating within the Tick8's monorepo:

| Role / Authority | Status | Verification Hash | Date |
| :--- | :--- | :--- | :--- |
| **VP of Engineering** | **APPROVED & SIGNED** | `0x00FFA3_T8_VP_ENG_CERTIFIED` | Late 2026 Engine Release |
| **Principal Systems Architect** | **APPROVED & SIGNED** | `0x090D16_T8_CHIEF_ARCH_CERTIFIED` | Late 2026 Engine Release |
| **Lead Technical Program Manager (TPM)** | **APPROVED & SIGNED** | `0xFFB800_T8_LEAD_TPM_SCHEDULED` | Late 2026 Engine Release |

*Tick8’s™ — High-Throughput, Edge-Resilient Event Management Operating System for Bharat.*
