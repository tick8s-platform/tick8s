# Tick8’s™ — Master GitHub Repository Scraper & Code Discovery Prompt

Use this master prompt with your autonomous search/scraper AI agent (e.g., Perplexity, Claude 3.7 / GPT-4o with Web Search, GitHub Copilot, or custom GitHub API search agents). It is engineered to discover production-tested, open-source repositories (MIT/Apache-2.0) that provide the underlying functional mechanics for Tick8's core subsystems so you do not have to code the complex business logic from scratch.

---

```markdown
# MISSION: Open-Source Code Discovery & Component Harvester for Tick8's™ OS

You are an expert Principal Open-Source Scout and Senior Systems Architect. Your objective is to search GitHub, open-source developer communities, and package registries to discover high-quality, production-tested, permissive-licensed (MIT / Apache-2.0 / BSD) open-source repositories, components, and codebases.

I am building **Tick8’s™**, a mobile-first, edge-resilient hyperlocal event management operating system and hybrid ticketing platform. 
**Important Constraint:** The visual UI/UX design is 100% proprietary (dark glassmorphism, electric mint `#00FFA3`, chamfered geometric cards). I DO NOT need UI design templates or generic landing pages. Instead, I need **functional mechanics, battle-tested business logic, database controllers, state machines, and algorithmic engines** that I can extract and integrate into my custom frontend and backend to accelerate development.

### Our Target Tech Stack:
- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS v4, Zustand 5, Lucide Icons
- **Backend:** Fastify 5 / Node.js 24 LTS, TypeScript, Zod, Clerk v7 (Auth)
- **Database & Cache:** Supabase (PostgreSQL 16 with RLS), Upstash Serverless Redis
- **Offline / Mobile:** Flutter / Dart (or React Native Expo) with SQLite SQLCipher, Google Nearby Connections (BLE/Wi-Fi Direct)

---

### REQUIRED SEARCH CATEGORIES & MODULES

Search GitHub exhaustively and provide the top 3–5 best repositories for each of the following 7 core functional pillars:

#### 1. Drag-and-Drop Project Management OS & Kanban Engine
- **What I need:** A robust 5-column Kanban task board with departmental workstream filtering, sub-tasks, drag-and-drop state updates, task severity tagging, and progress calculation logic.
- **Keywords:** `kanban nextjs react dnd-kit`, `linear clone open source`, `task management board react typescript`, `focalboard react components`, `planka react`, `plane-so/plane frontend components`.
- **Desired extraction:** Core drag-and-drop context, column reordering hooks, task status mutation logic, and progress meter math.

#### 2. High-Concurrency Ticket Reservation & Inventory Hold Engine
- **What I need:** Distributed locking mechanisms for ticket capacity (`SELECT FOR UPDATE` or Redis `Redlock`), temporary seat reservation with automatic 10-to-30 minute expiry/release workers, group volume discount calculation algorithms, and idempotency key handling.
- **Keywords:** `ticket booking engine nodejs redis`, `seat reservation distributed lock redlock`, `event ticketing platform open source`, `pretix booking logic`, `attendize ticket hold`, `bullmq ticket expiration worker`.
- **Desired extraction:** Redis reservation lock scripts, inventory hold TTL managers, volume discount rate calculators, and transaction controllers.

#### 3. Mobile Point-of-Sale (POS) & Float Ledger Management
- **What I need:** Mobile POS in-person checkout flow, double-entry cash ledger accounting, daily float limit enforcement logic, and OTP-based handoff/reconciliation handshake controllers.
- **Keywords:** `mobile pos react typescript`, `cash ledger double entry accounting nodejs`, `open source pos terminal`, `medusajs pos plugin`, `retail cash float reconciliation`.
- **Desired extraction:** Cash ledger data models, float limit tracking logic, offline cash queueing in IndexedDB, and balance handoff reconciliation routines.

#### 4. Dynamic TOTP Rotating QR Code & Offline Cryptographic Verification
- **What I need:** RFC 6238 Time-based One-Time Password (TOTP) QR code generator with 15-second rotation windows, HMAC-SHA256 payload signing, and scanner-side clock-skew validation algorithms ($S_0, S_{-1}$ grace window).
- **Keywords:** `totp dynamic qr code generator typescript`, `rfc 6238 totp nodejs`, `dynamic qr ticket verification`, `otpauth typescript`, `authenticator dynamic qr`.
- **Desired extraction:** 15s step hashing function, payload packing/unpacking routines, and scanner verification logic.

#### 5. Offline P2P BLE / Wi-Fi Mesh Synchronization & Gate Scanner
- **What I need:** Flutter/Dart (or React Native) implementation of peer-to-peer gossip protocol over Bluetooth Low Energy / Wi-Fi Direct (using Google Nearby Connections or similar) to sync scanned ticket IDs across multiple gate nodes without cellular data, alongside local SQLite cipher validation.
- **Keywords:** `flutter nearby connections p2p mesh`, `offline mesh gossip protocol flutter`, `sqlite sqlcipher ticket scanner`, `offline first barcode scanner flutter`, `mobile_scanner flutter torch`.
- **Desired extraction:** BLE node advertising and discovery lifecycle managers, gossip broadcast packet serializers, and local SQLite duplicate-check queries.

#### 6. Native UPI Dynamic QR Code & Split-Payment Logic
- **What I need:** Native Indian UPI deep-link string builder (`upi://pay?pa=...`), dynamic on-screen UPI QR generation, Razorpay/Cashfree webhook HMAC signature verifiers, and multi-party split payout orchestration logic.
- **Keywords:** `bhim upi qr generator javascript`, `upi intent deep link builder react`, `razorpay webhook handler fastify typescript`, `cashfree split payout nodejs`.
- **Desired extraction:** Valid UPI string formatters, instant canvas QR rendering routines, and webhook idempotency wrappers.

#### 7. Automated Government & Administrative NOC PDF Document Generator
- **What I need:** Dynamic PDF generation engine that takes JSON event metadata and produces formal, print-ready administrative clearance letters, police NOC applications, and GST tax invoices.
- **Keywords:** `react-pdf formal document templates`, `pdfmake invoice generator typescript`, `headless pdf generator nodejs`, `jspdf invoice letter template`.
- **Desired extraction:** Reusable document layout primitives, auto-flowing formal letter templates, and PDF streaming endpoints.

#### 8. High-Performance 3D Coverflow Hero Stage & Fluid Carousel Engine
- **What I need:** Hardware-accelerated 3D perspective coverflow carousel for Next.js 16 / React 19 with center-active focus, angled flanking preview cards (`rotateY`, `translateZ`, `scale`), fluid inertia touch gestures, and zero layout shift. Aligned with `Context/Homepage/` (`Homepage.pdf`, `homepage_mockup.png`).
- **Keywords:** `embla-carousel react 3d coverflow`, `framer motion 3d perspective slider`, `swiper coverflow react typescript`, `react 3d card carousel touch`.
- **Desired extraction:** Touch drag lifecycle hooks, 3D transform math, loop pagination controllers, and mobile spring physics.

---

### OUTPUT FORMAT FOR EACH REPOSITORY DISCOVERED

For every repository you recommend, format your findings strictly as follows:

```
### [Module Name] Repository: {Owner/Repo-Name}
- **GitHub URL:** https://github.com/{owner}/{repo}
- **Stars / Activity:** ⭐ {Stars} | Last Commit: {Month, Year} | License: {MIT / Apache-2.0 / etc.}
- **Tech Stack:** {e.g., Next.js 15/16, Fastify/Node, PostgreSQL, Redis}
- **What Exactly to Extract:**
  - 📁 Path: `{e.g., /packages/core/src/inventory}`
  - ⚙️ Components/Hooks: `{e.g., useKanbanBoard, useInventoryLock, RedlockService}`
- **Why It Saves Time:** {2-3 sentences explaining the exact engineering complexity this repo solves}
- **Integration & Adaptation Strategy:** {How to strip its UI and adapt its logic into Tick8's Tailwind v4 / Supabase / Upstash stack}
```

---

### EXECUTION DIRECTIVES:
1. **Exclude Dead Repos:** Ignore abandoned projects untouched for >3 years unless the algorithmic logic is mathematically evergreen (e.g., RFC 6238 TOTP).
2. **Prioritize TypeScript / Clean Code:** Favor modular TypeScript, clear separation of concerns, and minimal external bloated dependencies.
3. **Verify License Compatibility:** Reject GPLv3/AGPL copyleft projects that force open-sourcing proprietary software. Strictly limit to MIT, Apache-2.0, BSD, or Unlicense.
4. **Deliver Concrete Code Paths:** Don't just give root URLs; provide specific directory and file references so my team can clone and extract directly.
```
