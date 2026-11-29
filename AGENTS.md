# 🏛️ Tick8's Platform — Master AI Agent Operating System (AGENTS.md)

> **Universal Standard & Operational Authority**: This document governs all autonomous AI coding agents, subagents, and LLM assistants operating within the **Tick8's** codebase (Google Antigravity, Gemini, Claude Code, Cursor, Windsurf, Codex).
> 
> **The First-Action Precedence Rule**: Any AI assistant initializing a session or receiving a prompt in this repository MUST parse this document FIRST before inspecting code, proposing architectures, or executing tool operations.

---

## ⚡ 1. Project Identity & Architecture Blueprint

### 1.1 Product Mission
**Tick8's** is a high-throughput, hyperlocal event ticketing platform and comprehensive Event Management Operating System engineered specifically for Tier-2 and Tier-3 regional ecosystems in India. It replaces manual cash ticketing, unstructured WhatsApp coordination, and predatory 10-15% aggregator commissions with:
- **Zero-Cost Platform Architecture**: Complete zero-dollar runtime cost using optimized free-tier cloud infrastructure.
- **Micro-Commission Splits**: Transparent 2-3% platform commission split automatically via UPI / Razorpay Route.
- **Offline Mesh QR Validation**: Zero-internet gate scanning using cryptographic Ed25519 signed QR tokens and Flutter Nearby Connections peer-to-peer sync.
- **Event Management OS**: Real-time Kanban department workstreams, inventory hold locks, promoter referral attribution, and automated GST-compliant vendor payouts.

### 1.2 Monorepo Technical Stack

| Tier / Layer | Technology | Version | Hosting / Environment | Free-Tier Strategy & Limits |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Application** | Next.js (App Router, Turbopack, React 19) | 16.0.x | Vercel Edge Network | Free Tier: Unlimited bandwidth within fair use, sub-50ms edge rendering. |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, transitions.dev | v4.0.x | Client / Vercel Edge | Hardware-accelerated CSS transforms (`transform`, `opacity`). |
| **Backend API Engine** | Fastify 5 + TypeScript + Zod | 5.2.x | Render Web Service | Free Tier: 512MB RAM, kept awake via Upstash QStash cron pings. |
| **Primary Database** | PostgreSQL 17 + pgvector | 17.11 | Supabase (ap-south-1 Mumbai) | Free Tier: 500MB DB, 1GB Storage, connection pooled on port 6543. |
| **Distributed Cache & Locking** | Redis (Serverless) | Upstash Redis REST | Upstash (Global / EU) | Free Tier: 10,000 commands/day. Redlock 15-min ticket holds. |
| **Background Jobs & Keepalive** | Upstash QStash | v2 REST API | Upstash Serverless | Free Tier: 500 msgs/day. Render health ping every 10 mins. |
| **Authentication & RBAC** | Clerk Core + JWKS Verification | Latest (v5) | Clerk Serverless | Free Tier: 10,000 Monthly Active Users (Phone OTP + OAuth). |
| **Offline Gate Scanner** | Flutter 3.29 + Nearby Connections | Dart 3.x | Android / iOS Native | P2P Bluetooth/Wi-Fi Direct mesh verification; zero cloud API dependency. |
| **Search / Transcode / Backups** | Supabase FTS + Client Canvas + GitHub Actions | Native / Browser / CI | Serverless & Cloud | 100% Free, ZERO credit card needed. Oracle Cloud / VPS is strictly prohibited (developer has no credit card). |

### 1.3 Harvested Open-Source Repositories (Mandatory Code Reuse)
As established in [`context-files/HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md), all agents MUST adopt and build upon these 13 battle-tested, permissively-licensed (MIT / Apache-2.0 / BSD) open-source GitHub repositories for core mechanics instead of writing complex plumbing from scratch:
- **Kanban OS Workstreams**: `Atlassian/pragmatic-drag-and-drop` & `clauderic/dnd-kit` (`apps/web-organizer`, `packages/ui`)
- **Seat Hold & Lock Engine**: `mike-marcacci/node-redlock` & `taskforcesh/bullmq` (`packages/api-core`)
- **Promoter Cash Float Ledger**: `tigerbeetle/tigerbeetle` double-entry ledger architecture (`packages/database`)
- **15s Dynamic TOTP Pass**: `hectorm/otpauth` (`packages/crypto`)
- **Zero-Network Gate BLE Mesh**: `Gimly/flutter-nearby-connections` & `juliansteenbakker/mobile_scanner` (`apps/mobile-scanner`)
- **Dynamic UPI QR & Webhooks**: `razorpay/razorpay-node` & `soldair/node-qrcode` (`packages/api-core`, `apps/pwa-promoter`)
- **1-Click Police NOC PDF**: `diegomura/react-pdf` (`packages/api-core`)
- **In-Memory Edge Search (<1ms)**: `oramasearch/orama` (`apps/web-consumer`)
- **Client-Side Banner Studio**: `DominicTobias/react-image-crop` & `Donaldcwl/browser-image-compression` (`apps/web-organizer`)
- **0 kbps Offline Pass Vault**: `dexie/Dexie.js` (`apps/web-consumer`)
- **Gate Bouncer Sensory HUD**: `fluttercommunity/vibration` & `bluefireteam/audioplayers` (`apps/mobile-scanner`)
- **Indian GSTIN & SAC 9996**: `nikhilb/gstin-validator` (`packages/api-core`)
*(All UI skins must strictly adhere to Section 3 Cyber-Hyperlocal Design Tokens).*

---

## 🔒 2. Zero-Cost Free-Tier Operational Commandments

Every agent working on this codebase MUST enforce these operational rules to prevent downtime, cold-start latency, and cloud bills:

1. **Render Free-Tier Keepalive (Anti-Sleep Protocol)**:
   - Render free-tier web services sleep after 15 minutes of inactivity, causing 50-second cold starts.
   - **Commandment**: Fastify MUST expose an ultra-lightweight `GET /health` route returning `{ status: "ok", timestamp: ... }`. Upstash QStash is scheduled to send an HTTP GET ping every 10 minutes (`*/10 * * * *`). Never introduce heavy database queries or external API calls inside `/health`.
2. **Supabase Connection Starvation Prevention**:
   - Supabase free tier enforces strict connection caps (typically 20-30 direct Postgres connections).
   - **Commandment**: Never connect Fastify or Next.js directly to port 5432. All ORM and backend clients MUST connect via the Supabase Transaction Pooler (port `6543`) with `pg_isready` timeouts and connection pooling max size configured to `10`.
3. **Clerk to Supabase Data Synchronization**:
   - Clerk handles identity; Supabase handles relational business logic.
   - **Commandment**: Never query Clerk APIs synchronously inside high-traffic database read loops. Instead, handle the Clerk `user.created` webhook in Fastify, verify the webhook signature with Svix, and upsert the user record into the Supabase `public.users` table with their assigned role (`customer`, `organizer`, `promoter`, `admin`).
4. **Upstash Redis Command Conservation**:
   - The free tier provides 10,000 commands/day.
   - **Commandment**: Only use Redis for volatile distributed operations:
     - 15-minute ticket reservation locks (`ticket:hold:{event_id}:{ticket_type_id}:{user_id}`).
     - Rate-limiting high-risk endpoints (checkout, OTP verification) at 100 req/min.
     - Never use Redis as a persistent store or secondary database.
5. **Strict Zero-Credit-Card Infrastructure Mandate (No Oracle Cloud / No VPS)**:
   - The developer does NOT possess a credit card. Oracle Cloud Infrastructure (OCI) Always Free and standard VPS hosting providers require credit card verification.
   - **Commandment**: Never introduce or assume the presence of Oracle Cloud or any VPS server in this codebase. All workloads must use 100% free, credit-card-free alternatives:
     - **Search & Discovery**: Supabase PostgreSQL 17 Full-Text Search (`tsvector`, `tsquery`, GIN index, `pg_trgm` extension) + client-side instant filtering.
     - **Media Transcoding**: Browser client-side HTML5 Canvas / Web Workers (`canvas.toBlob()`) before direct upload to Supabase Storage.
     - **Cold Database Backups**: Automated GitHub Actions scheduled cron workflows running encrypted `pg_dump` jobs.

---

## 🎨 3. Anti-Slop Visual Design Standard: "Taste-Skill" Protocol

Agents are strictly forbidden from outputting generic, uninspired AI templates (standard purple/blue gradients, centered Inter typography, identical 3-card grids, or bloated rounded borders).

All UI code must adhere to the **Tick8's Cyber-Hyperlocal Design System**:

```
===================================================================================
                       TICK8'S VISUAL DESIGN TOKENS
===================================================================================
Display Font:         "Plus Jakarta Sans", sans-serif (Weights: 600, 700, 800)
Monospace Font:       "JetBrains Mono", monospace (Weights: 400, 600) - For Codes, Timestamps, Prices
Body Font:            "Inter", -apple-system, sans-serif (Weights: 400, 500)
-----------------------------------------------------------------------------------
Primary Accent:       #00FFA3 (Electric Mint / Cyber Emerald) - High-energy conversion
Background Base:      #090D16 (Deep Obsidian Void)
Card Surface:         rgba(18, 26, 43, 0.75) with backdrop-blur-md
Border Stroke:        rgba(255, 255, 255, 0.08) with subtle mint glow on hover
Text Primary:         #F0F4F8 (Ghost White)
Text Muted:           #8B9BB4 (Slate Muted)
Text Accent:          #00FFA3
Warning / Hold:       #FFB800 (Cyber Amber)
Danger / Sold Out:    #FF3366 (Neon Crimson)
Geometry:             Chamfered 45° angled corners for ticket badges, QR viewports, and primary CTAs
===================================================================================
```

### The 5 Mandatory Design Rules:
1. **Typography Rule**: Every heading, banner, and hero element MUST use `font-display` (Plus Jakarta Sans). All ticket prices, serial numbers, QR hashes, countdown timers, and event seat codes MUST use `font-mono` (JetBrains Mono) with tabular numbers.
2. **Palette Rule**: Strictly dark glassmorphism. Absolutely zero purple-to-indigo generic gradients. All primary buttons use `#00FFA3` background with `#090D16` high-contrast bold text.
3. **Chamfered Geometry**: Primary cards and ticket stubs must feature chamfered edges (`clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)` or SVGs) to establish our distinct ticket-stub physical silhouette.
4. **Micro-Motion**: Entrances must be staggered by 60ms using spring physics via `transitions-dev`. Avoid harsh linear transitions.
5. **Real-Asset Verification**: Never render empty gray boxes. Use verified SVGs, high-res Unsplash cultural/event imagery, or dynamic QR code canvases.

---

## 🛡️ 4. The Mandatory Security Audit Gate (Pre-Push & Pre-Deploy)

> [!CAUTION]
> **MANDATORY GATE FOR ALL AGENTS**:
> Never push to GitHub or trigger deployments to Vercel/Render without running the Security Audit Suite!

Before committing code, creating a Pull Request, or pushing to `origin/master`:
1. **Run CodeGuard & Cloudflare Security Audit**:
   - Check all modified files using `security-audit` (`cloudflare/security-audit-skill`) and `codeguard`.
2. **Scan for Secret Leakage**:
   - Run `secrets-scan` to ensure no API keys, Clerk secret keys, Supabase service-role keys, or database passwords are hardcoded or committed to git.
   - Verify `git status` shows `.env`, `.env.local`, `.mcp.json`, and `context-files/keys.txt` remain strictly untracked.
3. **Verify OWASP Top 10 Compliance**:
   - Enforce parameterized SQL queries or ORM queries; zero raw string concatenation in SQL.
   - Verify every Fastify route has an explicit Zod input schema.
   - Verify every public route rate-limited via `@upstash/ratelimit`.
   - Ensure Clerk JWT verification is enforced on all protected endpoints.
4. **TypeScript Strictness**:
   - Run type checks (`npm run typecheck` or `npx tsc --noEmit`). Zero `any` types permitted.

---

## 🔌 5. Configured MCP (Model Context Protocol) Server Protocol

The repository is equipped with project-level MCP tools configured in `.mcp.json`. Use the appropriate tool for every task:

| MCP Server | Invocation Mode | Primary Purpose & Agent Responsibilities |
| :--- | :--- | :--- |
| **`github`** | Local Node via NPX | Managing PRs, branch synchronization, reviewing diffs, and issue tracking without Docker. |
| **`agentation`** | Local Node (`localhost:4747`) | Live on-page visual feedback loop. The agent retrieves user feedback via `agentation_get_all_pending`, fixes the code, and resolves via `agentation_resolve`. |
| **`21st`** | Remote SSE | Searching production-ready React / Tailwind components, UI patterns, and themes. |
| **`ui-skills`** | Remote HTTP | Querying accessibility guidelines (WCAG 2.1), mobile responsive breakpoints, and layout standards. |
| **`whatfontis`** | Local Node via NPX | Reverse-engineering typography and fonts from screenshots or graphic assets. |
| **`supabase`** | Remote SSE | Querying Supabase project (`mqfhbzkulazdpatkwjux`), validating schemas, and applying migrations. |
| **`vercel`** | Remote SSE | Monitoring deployment status, inspecting build errors, and managing edge functions. |

---

## 🧭 6. Master Skill Orchestration Decision Matrix

The workspace has **242 production-tested agent skills** installed in `.agents/skills/`. Agents MUST route user intents according to this matrix:

```mermaid
flowchart TD
    UserPrompt["User Prompt / Intent"] --> Classify{Intent Classification}
    
    Classify -->|"UI, Frontend, Styling"| DesignPath["Design & UX Cluster"]
    Classify -->|"System Architecture, DB, API"| ArchPath["System Design Cluster"]
    Classify -->|"Security, Auth, Webhooks"| SecPath["Enterprise Security Cluster"]
    Classify -->|"Git, Testing, QA, Refactor"| ToolPath["Productivity & Quality Cluster"]
    
    DesignPath --> D1["anti-slop-antislop / design-taste-frontend"]
    DesignPath --> D2["ui-ux-pro-max & baseline-ui"]
    DesignPath --> D3["transitions-dev & transitions-polish"]
    
    ArchPath --> A1["system-design & architecture-designer"]
    ArchPath --> A2["caching (Upstash Redis & Redlock)"]
    ArchPath --> A3["database-schema-designer (PostgreSQL 17)"]
    
    SecPath --> S1["security-audit (Cloudflare)"]
    SecPath --> S2["codeguard & owasp-top-10-web"]
    SecPath --> S3["secrets-scan & rbac-design"]
    
    ToolPath --> T1["commit-work (Conventional Commits)"]
    ToolPath --> T2["webapp-testing & qa-test-planner"]
    ToolPath --> T3["agentation (Visual Feedback)"]
```

### Detailed Skill Trigger Table

| Category | Specific Intent / Keywords | Mandatory Skill(s) to Activate | Core Task & Verification |
| :--- | :--- | :--- | :--- |
| **Frontend Design** | "Design landing page", "Build event card", "Make it look modern", "Anti-slop" | **`design-taste-frontend`**, **`anti-slop-antislop-ui`**, **`ui-ux-pro-max`** | Enforces Plus Jakarta Sans / JetBrains Mono, `#00FFA3` cyber mint, chamfered geometry, and glass cards. |
| **Mobile & Responsive** | "Responsive layout", "Mobile ticket view", "Scanner viewport" | **`anti-slop-antislop-layoutmobile`**, **`baseline-ui`** | Tests 375px, 414px, and 768px viewports; guarantees touch target sizes >= 48px. |
| **Motion & Micro-interactions** | "Add animations", "Page transitions", "Button spring effect" | **`transitions-dev`**, **`transitions-polish`**, **`fixing-motion-performance`** | Applies staggered spring physics, prevents layout jank, optimizes GPU compositing. |
| **Copywriting & Localized Text** | "Write banner copy", "Regional Hindi/English messaging" | **`anti-slop-antislop-copywriting`**, **`anti-slop-antislop-human`** | Bans artificial AI buzzwords ("unlock", "supercharge", "delve"); uses punchy, culturally resonant event copy. |
| **System Architecture** | "Design architecture", "Micro-commissions flow", "High concurrency" | **`system-design`**, **`architecture-designer`**, **`c4-architecture`** | Generates ADRs, C4 diagrams, and capacity calculations. |
| **Database & Caching** | "Database schema", "Ticket inventory hold", "Redis locking" | **`database-schema-designer`**, **`caching`**, **`consistency-coordination`** | Uses Redlock algorithm on Upstash Redis; designs normalized Postgres 17 tables with RLS. |
| **API & Endpoints** | "Create API endpoint", "Fastify route", "API contract" | **`api-design`**, **`backend-to-frontend-handoff-docs`** | Strict `/api/v1/` routes with Zod schemas, status codes, and idempotency keys. |
| **Security Auditing** | "Security review", "Audit code", "Before push", "Pre-deploy check" | **`security-audit`**, **`codeguard`**, **`owasp-top-10-web`** | Mandatory gate before every git commit/push. Resolves all CWE and OWASP issues. |
| **Secrets & Keys** | "Check keys", "Validate .env", "Secrets scan" | **`secrets-scan`** | Validates that no private credentials leak into the repo. |
| **Visual Feedback** | "I marked a bug on the page", "Check annotation", "Fix UI feedback" | `agentation` MCP | Reads annotations via `agentation_get_all_pending()`, modifies component, marks resolved. |
| **Code Cleanup & Git** | "Commit changes", "Clean code", "Reduce complexity" | **`commit-work`**, **`reducing-entropy`**, **`naming-analyzer`** | Creates Conventional Commits (`feat:`, `fix:`, `chore:`) and purges dead logic. |

---

## 🔄 7. Development & Deployment Workflow

### 7.1 Running the Stack Locally
```bash
# Install root & workspace dependencies
npm install

# Run Next.js frontend (Port 3000)
npm run dev --filter=web

# Run Fastify backend API (Port 8000)
npm run dev --filter=api

# Run Agentation Visual Feedback Server (Port 4747)
npx agentation-mcp doctor
```

### 7.2 Pre-Commit Verification Pipeline
Before executing `git commit` or `git push`:
```bash
# 1. Typecheck
npm run typecheck

# 2. Security Audit
# (Agent executes security-audit and secrets-scan internally)

# 3. Check Git Status
git status
```
*Never bypass this pipeline.*
