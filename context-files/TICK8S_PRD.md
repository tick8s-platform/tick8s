# Product Requirements Document (PRD)
# Project Name: Tick8’s™
### The Hyperlocal Event Management OS & Hybrid Ticketing Infrastructure
**Document Classification:** Production-Ready PRD • Target: Genesis Fest (Sasaram Pilot) & Bharat Tier-2/3 Expansion  
**Author:** Senior Product Management Group  
**Target Release:** v1.0 (MVP Release)  

---

## 1. Executive Summary & Product Vision

**Tick8’s™** is a mobile-first, edge-resilient event management operating system and hybrid ticketing infrastructure engineered specifically for the ground realities of **Bharat’s Tier-2, Tier-3, and student coaching hubs** (launching in Sasaram, Dehri-on-Sone, Gaya, and scaling across Patna, Varanasi, and Kota). Existing market platforms such as BookMyShow and Paytm Insider—alongside global enterprise entrants like Eventpadi—were architected exclusively for metro multiplexes and corporate conventions. They collapse in regional markets due to four fatal assumptions: ubiquitous high-speed cellular data, 100% digital payment adoption, prohibitive upfront SaaS subscription paywalls (e.g., Eventpadi's ₹32k/year license), and trained venue security crews.

Tick8’s resolves this fundamental market dislocation through a **100% Free / 0% Upfront Host Cost** architecture. The platform combines a consumer-facing dark-neon discovery Progressive Web App (PWA), an offline-first Bluetooth Low Energy (BLE) gate defense engine that operates under **0 kbps venue blackouts**, a mobile Point-of-Sale (POS) and float escrow ledger for cash-collecting student ambassadors, and an enterprise-grade organizer operations room featuring a 248-task Kanban board and automated Police/SDO compliance tools. The long-term vision is to establish Tick8’s as the ubiquitous experiential commerce and event operating rail across the 500+ underserved regional districts of India.

---

## 2. Problem Statement & Market Opportunity

### 2.1 The Five Ground-Reality Friction Points
1. **Catastrophic Venue Network Blackouts:** When 3,000 to 10,000 students gather at regional sports grounds, coaching complexes, or open lawns, cellular towers experience severe packet starvation (throughput plummets to 0 kbps). Cloud-dependent barcode scanners freeze, leading to gate stampedes, broken entry lines, and total operational failure.
2. **Dominant Physical Cash Economy & Embezzlement:** Over **62% of regional youth ticketing transactions** occur via physical paper currency handed to student peers or local xerox counters. Existing ticketing engines mandate upfront digital plastic or UPI checkouts. Organizers have zero visibility into circulating cash floats, leading to ambassador cash leakages and unverified ticket issuance.
3. **Prohibitive Platform Paywalls & Metro Take-Rates:** Local college societies, foundational coaching hubs (JEE/NEET), and cultural organizers operate on shoestring budgets. Enterprise platforms demand massive upfront licensing fees (e.g., ₦500k / ₹32,000+), while metro platforms demand 10%–15% gross ticket commissions.
4. **Gate Shrinkage & WhatsApp Pass Forgery:** Between **18% and 35% of event revenue** is lost to pass-backs and static QR screenshot forwarding over WhatsApp and Telegram groups. Standard static QR passes possess zero anti-replay defenses.
5. **Administrative Friction & Broken Local Supply Chains:** First-time student fest convenors lack formal event planning training and struggle to secure local Police / Sub-Divisional Officer (SDO) Non-Objection Certificates (NOCs), stage vendors, and disciplined bouncers.

### 2.2 Market Opportunity & Addressable Audience
- **Target Territory:** Non-metro student clusters starting in Sasaram (Rohtas District, Bihar), Dehri-on-Sone, Gaya, expanding into Eastern UP (Varanasi, Gorakhpur) and major coaching epicenters (Kota, Patna).
- **Primary Event Archetypes:** Coaching fests (e.g., *Genesis Annual Fest*, 3,500+ attendees), inter-college fests, cultural nights (Dandiya, Holi, New Year concerts), regional sports tournaments, and grassroots creator showcases (stand-up comedy, regional indie folk).

---

## 3. User Personas (Multi-Sided Ecosystem)

### 3.1 Supply Side: The Event Host / Organizer
* **Persona:** **Aarav Sharma** (21, Final-Year Student & Convenor of "Genesis Fest 2026", Sasaram)
* **Demographics & Environment:** Leads an informal student executive committee of 15 batchmates organizing a 3,500-capacity festival with ₹5,00,000 target box office.
* **Technical Proficiency:** Intermediate. Proficient with Android, WhatsApp Web, Canva, Google Sheets, and UPI; no coding background.
* **Primary Pain Points:**
  - Cannot pay upfront software fees for Eventpadi; refuses to surrender 12% to BookMyShow.
  - Stresses over managing 20 student promoters collecting physical paper cash across different coaching centers without theft.
  - Terrified of venue gate bottlenecks and cellular data dropping on event night.
  - Needs official written clearance from the local Sasaram Sub-Divisional Magistrate (SDM) and Town Police Station.
* **Key Goals:** Sell out capacity with ₹0 upfront software expenditure; balance promoter cash down to the exact rupee; enforce strict gate security; track team tasks across production and marketing.

### 3.2 Channel / Distribution Side: The Campus Ambassador / Promoter
* **Persona:** **Priya Verma** (19, Coaching Batch Coordinator & Student Influencer, Sasaram)
* **Demographics & Environment:** High social capital across 4 JEE/NEET coaching batches; carries a budget Android device (Redmi Note 12).
* **Technical Proficiency:** High mobile-native. Spends 5+ hours daily on WhatsApp, Instagram, Telegram, and PhonePe.
* **Primary Pain Points:**
  - Carries physical cash collected from classmates; fears losing cash or being falsely accused of shortages.
  - Manually writing names and issuing paper receipts takes minutes per buyer and is prone to errors.
  - Wants transparent tracking of her 10% cash commission without waiting weeks for organizers to audit paper notebooks.
* **Key Goals:** Sell her assigned quota of 50 tickets rapidly in under 10 seconds per student; track her cash-in-hand against her daily float limit; earn immediate recognition on the campus leaderboard.

### 3.3 Demand Side: The End Consumer / Student Attendee
* **Persona:** **Rahul Kumar** (18, NEET Foundation Student, Sasaram)
* **Demographics & Environment:** Lives in a student hostel; relies on budget 4G connectivity; uses UPI (PhonePe/FamApp) or cash pocket money from parents.
* **Technical Proficiency:** Mobile-first consumer. Consumes YouTube, Instagram Reels; expects instant, frictionless digital checkouts.
* **Primary Pain Points:**
  - 4G signal is non-existent at the stadium grounds; struggles to open emails or online apps to show tickets.
  - Wants to attend fests with his 4 hostel friends but hates having to collect cash from everyone upfront.
  - Distrusts suspicious local paper passes; fears buying a counterfeit ticket.
* **Key Goals:** Book passes with friends using automated group discounts; split payment seamlessly via UPI; present a ticket that loads instantly offline at the gate.

### 3.4 Operational / Security Side: The Venue Bouncer / Gate Volunteer
* **Persona:** **Suraj Yadav** (26, Local Venue Security Lead / Senior Volunteer)
* **Demographics & Environment:** Stands at outdoor gate turnstiles under dark, noisy, high-pressure queue conditions; uses an entry-level smartphone.
* **Technical Proficiency:** Low. Struggles with text-dense software; needs visual cues and one-tap operations.
* **Primary Pain Points:**
  - Gate apps freeze and display HTTP network error spinners when cellular towers congest.
  - Argues with aggressive crowds holding forwarded screenshot images of the same pass.
* **Key Goals:** Scan passes in <150ms; see an unmissable full-screen visual signal (Green vs Red); pair physical wristbands in under 1 second.

---

## 4. Core User Journeys

### 4.1 User Journey 1: Consumer Discovery, Group Volume Discount & Offline Pass presentation
```
[Step 1: Discovery]
Attendee lands on Discovery PWA (https://tick8s.com)
  ↳ District selector auto-detects "Sasaram, BR"
  ↳ Views 3D Isometric Category Matrix → Selects "Fests"
  ↳ Clicks on "Genesis Annual Fest 2026"

[Step 2: Tier Selection & Group Discount Engine]
Selects "General Pass (₹199)"
  ↳ Adjusts quantity counter to "4 Tickets"
  ↳ Dynamic pricing engine auto-triggers "Squad Pass Rule: 20% OFF (Buy 4+)"
  ↳ Base Price: ₹796 → Discounted: ₹636.80 + Platform Fee (6%): ₹38.20 → Total: ₹675.00
  ↳ User opts for "Split with Friends via UPI"

[Step 3: Viral Split-Pay Reservation]
User inputs WhatsApp numbers of 3 hostel batchmates
  ↳ Tick8's locks 4 seats in Redis cache for 30 minutes
  ↳ Background worker dispatches direct WhatsApp payment intent deep-links to all 3 friends
  ↳ Live ingress tracker UI displays real-time checkmarks as each friend approves UPI intent
  ↳ Master transaction confirms upon 100% settlement

[Step 4: Offline Pass Generation]
PWA Service Worker caches signed ticket blob to device IndexedDB
  ↳ Generates Dynamic 15-Second TOTP Rotating QR with student Roll Number watermark
  ↳ Pass displays: "Available Offline (Encrypted Vault Active)"
  ↳ User arrives at venue with 0 kbps internet → Opens PWA → QR rotates deterministically
```

### 4.2 User Journey 2: Promoter Mobile POS In-Person Cash Checkout & OTP Handshake
```
[Step 1: Point-of-Sale Access]
Student promoter (Priya) opens Tick8's Promoter PWA at coaching canteen
  ↳ Authenticates via 4-digit PIN / OTP
  ↳ Dashboard displays: Quota: 34/50 | Cash Held: ₹6,766 | Float Cap: ₹10,000

[Step 2: 10-Second Rapid Issuance]
Buyer standing in front pays ₹199 cash
  ↳ Priya inputs Buyer Name: "Rohan Kumar", Phone: "+919876543210", Roll No: "GEN-2026-0842"
  ↳ Selects Payment Mode: [PHYSICAL CASH]
  ↳ System validates: (Current Float ₹6,766 + ₹199 = ₹6,965) < ₹10,000 Max Float Limit
  ↳ Taps "Collect ₹199 & Issue Pass"

[Step 3: Atomic Transaction & WhatsApp Dispatch]
Backend acquires PostgreSQL lock (SELECT FOR UPDATE on ticket_tiers)
  ↳ Inserts ticket record with unique TOTP secret and cryptographic HMAC signature
  ↳ Increments seats_sold; inserts ₹199 into promoter_cash_ledger (Commission: ₹19.90, Host Payable: ₹179.10)
  ↳ Updates Redis float key; triggers asynchronous Meta Cloud WhatsApp bot
  ↳ Rohan immediately receives official signed PDF ticket + dynamic link on his phone

[Step 4: End-of-Day Host Float Reconciliation]
At 8:00 PM, Priya meets Lead Organizer (Aarav) to deposit physical currency
  ↳ Aarav opens Organizer OS → "Promoter Cash Ledger" → Selects "Priya Verma"
  ↳ Screen shows: "Unreconciled Physical Cash: ₹6,965"
  ↳ Priya hands over ₹6,965 paper notes; Aarav taps "Initiate Float Settlement"
  ↳ Tick8's generates an ephemeral 6-digit cryptographic OTP sent to Priya's device
  ↳ Aarav inputs the OTP into the terminal
  ↳ Float balance resets to ₹0.00; ledger records permanent audit entry; Priya's daily cap unlocks
```

---

### 4.3 User Journey 3: Emergency Event Cancellation, Bulk Revocation & Promoter Cash Liability Reversal
```
[Step 1: Organizer Emergency Cancellation Trigger]
Festival is cancelled due to severe weather / administrative order 24 hours prior
  ↳ Lead Organizer Aarav opens Command Center → "Event Actions" → Taps "Cancel Event & Issue Refunds"
  ↳ Prompts for reason: "District Magistrate flash storm alert"
  ↳ Backend triggers atomic procedure: record_event_cancellation(eventId, hostUserId, reason)
  ↳ Event status transitions to 'CANCELLED'; all 3,500 tickets atomically marked 'REVOKED'
  ↳ Ticket tier seats_sold reset to 0 to restore capacity ledger

[Step 2: Automated Split-Refund Routing (Online vs. Physical Cash)]
System immediately bifurcates refund liabilities:
  ↳ Rail A (Online UPI/Card): 2,200 online orders auto-queued in Upstash QStash calling Razorpay Route refund API
  ↳ Rail B (Physical Cash Promoters): 1,300 cash tickets partitioned by campus promoter
  ↳ System computes:
      - Total cash collected across 15 promoters (e.g., ₹2,60,000)
      - Unsettled cash float still held in promoter pockets (e.g., ₹1,80,000)
      - Settled cash already handed to host Aarav (e.g., ₹80,000)
  ↳ Generates immutable liability ledger rows in promoter_refund_liabilities
  ↳ Organizers and promoters receive automated WhatsApp/SMS broadcasts detailing refund liabilities

[Step 3: Promoter In-Person Cash Return & 6-Digit OTP Handshake]
Student Rohan meets promoter Priya at college gate to collect ₹199 cash refund:
  ↳ Rohan opens his cancelled pass in Tick8's PWA; pass displays dynamic 6-digit Refund OTP
  ↳ Priya opens Promoter POS → "Refund Settlement" → Enters Rohan's Ticket ID & 6-digit OTP
  ↳ System executes: reconcile_promoter_cash_refund(ticketId, promoterId, otp)
  ↳ Ticket status transitions from 'REVOKED' to 'REFUNDED'
  ↳ Priya's outstanding cash refund liability decrements by ₹199; float ledger atomically updates
  ↳ Double-entry transfer logged: Credit PROMOTER_CASH_IN_HAND, Debit ORGANIZER_HOST_RECEIVABLE
  ↳ Prevents double-dipping: Pass cannot be refunded twice or redeemed at the gate
```

---

## 5. Functional Requirements (MoSCoW Prioritization)

### 5.1 MoSCoW Feature Matrix

| ID | Module / Feature Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Passwordless Phone/OTP Auth** | Powered by Clerk Free Tier (10k MAU) with 6-digit SMS/WhatsApp OTP login, session JWTs, and webhooks syncing to Supabase. | **Must Have (MVP)** |
| **FR-02** | **Hyperlocal Discovery Engine & Homepage** | Geofenced event listing by District/City with exact visual fidelity to `Context/Homepage/` (Top Navbar, Category Subnav, 3D Hero Coverflow, 6 Explore Events cards, District Artist reel, All Events 4-col catalog, and App Download QR footer). | **Must Have (MVP)** |
| **FR-03** | **Smart Tier & Group Pricing** | Dynamic seat quota limits, tiered badge styles, and automatic group discounts (e.g., 4+ tix). | **Must Have (MVP)** |
| **FR-04** | **Payment Rails (UPI Intent)** | Direct app-to-app deep-linking (PhonePe, GPay, Paytm, BHIM) via Razorpay/Cashfree. | **Must Have (MVP)** |
| **FR-05** | **Dynamic TOTP Rotating QR** | Pass QR code rotates every 15s using RFC 6238 HMAC-SHA256 with roll-number watermark. | **Must Have (MVP)** |
| **FR-06** | **Promoter Mobile POS (Cash Mode)**| In-person ticket issuance with physical cash recording and floating limit enforcement via Upstash Redis. | **Must Have (MVP)** |
| **FR-07** | **Promoter Cash Ledger & Float OTP**| Central tracking of cash held by promoters with 6-digit OTP verification on cash handoff. | **Must Have (MVP)** |
| **FR-08** | **Offline AES-256 SQLite Manifest**| Native bouncer app pre-caches encrypted event ticket records (<3MB) for offline lookup. | **Must Have (MVP)** |
| **FR-09** | **Full-Screen Scan Feedback UI** | High-contrast visual/audio cues: 🟢 Valid (Green), 🔴 Duplicate (Red), 🟡 Redirect (Amber). | **Must Have (MVP)** |
| **FR-10** | **1-Click Police/SDO NOC Generator**| Auto-populates administrative clearance application letters with event dates, venue, and safety SOPs. | **Must Have (MVP)** |
| **FR-11** | **Project Plan OS (Kanban Engine)** | 5-column board (`Pending`, `In Progress`, `Overdue`, `Blocked`, `Done`) across 9 workstreams. | **Must Have (MVP)** |
| **FR-12** | **Algorithmic Readiness Dial** | Real-time circular percentage dial weighting critical-path tasks, permits, and vendor readiness. | **Must Have (MVP)** |
| **FR-13** | **Live Event Day Odometer** | Real-time check-in velocity (scans/min) and capacity utilization gauges. | **Must Have (MVP)** |
| **FR-14** | **P2P BLE Gossip Mesh Sync** | Scanners establish Bluetooth mesh to sync scanned IDs across gates without internet. | **Should Have** |
| **FR-15** | **Viral WhatsApp Split-Pay Engine**| 30-minute Upstash Redis seat lock with individual payment links sent to friends via WhatsApp. | **Should Have** |
| **FR-16** | **Physical Wristband Fast-Pairing** | 1-tap NFC / barcode binding linking serialized Tyvek wristbands to attendees in 0.5s. | **Should Have** |
| **FR-17** | **Granular Multi-Tenant RBAC Matrix**| Scoped team permissions (`View`, `Create`, `Edit`, `Delete`, `Export`) across event zones. | **Should Have** |
| **FR-18** | **Multi-Day Badge Accreditation** | Separate Day 1, Day 2, and Day 3 check-in toggles for multi-day conferences. | **Should Have** |
| **FR-19** | **Turnkey Agency Booking Menu** | 1-click booking for in-house media packages (motion graphics, WhatsApp bots, drone video). | **Could Have** |
| **FR-20** | **White-Label Venue Licensing SaaS**| Self-serve portal for banquet halls and auditoriums to run year-round ticketing. | **Could Have** |
| **FR-21** | **Interactive Reserved Seat Pickers**| Detailed SVG stadium seat selection (unnecessary for open festival grounds). | **Won't Have (MVP)**|
| **FR-22** | **International Credit Card Rails** | Stripe / PayPal / FX currency processing (strict focus on domestic UPI/RuPay). | **Won't Have (MVP)**|
| **FR-23** | **Facial Recognition Gate Biometrics**| Cost-prohibitive camera infrastructure (Tyvek + TOTP provides sufficient security). | **Won't Have (MVP)**|

### 5.2 Hyperlocal Discovery Homepage Specification (`Context/Homepage/` Reference)
The consumer discovery landing page (`apps/web-consumer/app/(discovery)/page.tsx`) must strictly adhere to the visual specification documented in `Context/Homepage/` (`Homepage.pdf`, `homepage_mockup.png`, `homepage_part_1.jpg` to `part_4.jpg`):

1. **Top Navigation Dock**:
   - Logo: Custom electric mint `tick8's` (`#00FFA3`).
   - Location Selector: Default `📍 Sasaram, BR ⌄` with modal to select Rohtas, Gaya, Patna, Dehri, Kota.
   - Global Search: `🔍 Search events, artists, fests...` with `⌘K` keyboard shortcut trigger.
   - Action Items: Text link `Host an Event`, primary Chamfered CTA `Book Tickets ⚡` (`#00FFA3`), and Clerk authenticated user avatar.
2. **Category Subnav**:
   - Sticky ribbon below navbar with discovery genres on left (`DANDIYA`, `FESTS`, `SPORTS`, `THEATER`, `MUSIC`, `COMEDY`) and user shortcuts on right (`MY TICKETS`, `OFFERS`).
3. **3D Coverflow Stage**:
   - Perspective container with centered active world-tour concert pyrotechnics banner ("WORLD TOUR - LIVE IN MUMBAI - DEC 15"), electric mint "BOOK TICKETS" pill button, flanking perspective slides, `<` and `>` arrow controls, and mint pagination dots.
4. **Explore Events Section (Asset Collection Workflow)**:
   - Header: "Explore Events." with a glowing green accent dot.
   - 6 Glassmorphic Category Cards: **Music**, **Nightlife**, **Comedy**, **Theatre**, **Food & Drinks**, and **Social Mixers**.
   - *Design Asset Pipeline*: The user is currently collecting custom 3D green transparent isometric icons. The engineering team must build asset-ready slots with glowing SVG vector fallbacks to allow zero-downtime asset drop-in without code restructuring.
5. **Artists in your District Carousel**:
   - Header: "Artists in your District" with `<` and `>` navigation arrows.
   - Circular artist avatars with double concentric glowing neon mint rings (`ring-2 ring-[#00FFA3]`): Aarav Sharma (Singer / Performer), Sukhvinder Singh (Folk Vocalist), Kabir Mehta (Rock Vocalist), Rohit Roy (Comedian), Adit Sen (Indie Singer), and VJ Aryan ✨ (DJ / Electronic).
6. **All Events Section**:
   - Header: "All Events 🟢" with glowing green sphere.
   - Quick Filter Chips: `Filters ⌄`, `Today` [active mint pill], `Tomorrow`, `This Weekend`, `Under 10 km`, `Comedy`, and `Standups`.
   - 4-Column Responsive Grid: Event poster (3:4 ratio), gold timestamp (`#FFB800`), Ghost White title, slate muted venue, and tabular price tag in JetBrains Mono (`₹399 onwards` / `₹6999` / `Coming soon`).
   - Centered "LOAD MORE" pill button in `#00FFA3`.
7. **5-Column Discovery Footer**:
   - Column 1: `tick8's` logo + 6 mint square social buttons (FB, Instagram, X, YouTube, Threads, Telegram) + copyright & legal terms disclaimer.
   - Columns 2–4: Structured links for Help, Quick Links (`List your events` in mint), and Useful Links.
   - Column 5: App Download QR Card with live QR code ("Scan to Download", "Available on iOS & Android"), Terms & Conditions, and Privacy Policy.

---

## 6. Third-Party Integrations & Free-Tier Infrastructure Architecture

Tick8’s eliminates cloud infrastructure burn by executing on a **production-grade zero-cost stack** utilizing official vendor free tiers:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                          TICK8'S™ ZERO-COST INFRASTRUCTURE TOPOLOGY                         │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  [ FRONTEND HOSTING — VERCEL FREE HOBBY ]  [ AUTH & IDENTITY — CLERK FREE (10K MAU) ]       │
│  ┌──────────────────────────────────────┐  ┌──────────────────────────────────────────────┐ │
│  │ Vercel Edge Network                  │  │ Clerk Authentication                         │ │
│  │ • Next.js 16 (React 19) Consumer PWA │  │ • Passwordless Phone/SMS OTP                 │ │
│  │ • Organizer Command Center           │  │ • Multi-Tenant Organization Claims          │ │
│  │ • Promoter POS Mobile WebApp         │  │ • Real-time Webhooks to Supabase             │ │
│  └──────────────────────────────────────┘  └──────────────────────────────────────────────┘ │
│                                                                                             │
│  [ BACKEND API — RENDER FREE WEB SERVICE ] [ CACHE & LOCKS — UPSTASH SERVERLESS REDIS ]     │
│  ┌──────────────────────────────────────┐  ┌──────────────────────────────────────────────┐ │
│  │ Render Container Service (Node 24)   │  │ Upstash Serverless Redis (10k cmds/day)      │ │
│  │ • Fastify 5 API Engine (High-thruput)│  │ • 30-min Seat Hold Locks (Redlock)           │ │
│  │ • Keepalive Cron Ping (Zero Sleep)   │  │ • Promoter Daily Cash Float Counters         │ │
│  │ • WhatsApp Webhook Ingress Worker    │  │ • Rate Limiting & Concurrency Guard          │ │
│  └──────────────────────────────────────┘  └──────────────────────────────────────────────┘ │
│                                                                                             │
│  [ DATA & OBJECTS — SUPABASE FREE TIER ]   [ CARD-FREE SERVICES (NO ORACLE / NO VPS) ]     │
│  ┌──────────────────────────────────────┐  ┌──────────────────────────────────────────────┐ │
│  │ Supabase Cloud Platform              │  │ Zero-Credit-Card Architecture                │ │
│  │ • Managed PostgreSQL 17 (500MB DB)   │  │ • PostgreSQL 17 Full-Text Search (tsvector)  │ │
│  │ • Supavisor Pooler (Port 6543)       │  │ • pg_trgm Fuzzy Typo-Tolerance (<16ms)      │ │
│  │ • Supabase Storage (1GB Buckets)     │  │ • Client Canvas Multi-Ratio Image Transcode  │ │
│  │ • Row-Level Security (Multi-Tenancy) │  │ • GitHub Actions Nightly Encrypted pg_dump   │ │
│  └──────────────────────────────────────┘  └──────────────────────────────────────────────┘ │
│                                                                                             │
│  [ PAYMENTS & MESSAGING ]                  [ GATE MESH PROTOCOL ]                           │
│  ┌──────────────────────────────────────┐  ┌──────────────────────────────────────────────┐ │
│  │ Razorpay / Cashfree UPI Intent Rails │  │ Google Nearby Connections (Offline BLE Mesh) │ │
│  │ Meta WhatsApp Cloud API Bot Engine   │  │ Native Flutter SQLite Local Cipher Engine    │ │
│  └──────────────────────────────────────┘  └──────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 6.1 Cloud Service Breakdown & Free-Tier Specifications
1. **Frontend Hosting (Vercel Free Tier):**
   - Deploys `web-consumer`, `web-organizer`, and `pwa-promoter`.
   - Leverages Vercel’s global Edge Network for sub-100ms asset delivery in regional India; automated HTTPS, branch preview deployments, and PWA manifest service worker caching.
2. **Backend Engine (Render Free Web Service):**
   - Hosts Fastify 5 / Node.js 24 LTS API services (`packages/api-core`).
   - 512MB RAM, shared vCPU, automatic SSL certificate provisioning.
   - *Cold-start mitigation:* Integrated 14-minute cron keepalive ping scheduled via GitHub Actions / free external uptime monitor to prevent instance spin-down during fest ticket drop windows.
3. **Database & Asset Storage (Supabase Free Tier):**
   - Managed PostgreSQL 16 database (500MB free storage) with connection pooling via Supavisor (port `6543`) to prevent connection starvation from serverless clients.
   - Built-in Supabase Storage (1GB free bucket) for hosting multi-ratio event posters (16:9, 4:3, 2.39:1) and auto-generated Police/SDO NOC PDF documents.
   - Row-Level Security (RLS) enforcement isolating multi-tenant event host data.
4. **Authentication & Identity (Clerk Free Tier):**
   - 10,000 Monthly Active Users (MAU) at zero cost.
   - Provides native Phone / SMS OTP passwordless sign-ins for students and organizers without requiring password management.
   - Syncs user profiles into Supabase via authenticated webhook endpoints (`user.created`, `organization.created`).
5. **Distributed Caching & Concurrency Locks (Upstash Serverless Redis):**
   - 10,000 commands/day, 256MB memory.
   - Enforces 30-minute Redis seat reservation locks during multi-ticket checkouts and split-payments.
   - Tracks promoter daily cash floats in-memory with sub-5ms atomic counter increments (`INCRBYFLOAT`).
6. **Auxiliary Compute, Search & Storage (Strict Zero-Credit-Card Architecture — No Oracle Cloud / No VPS):**
   - **Credit Card Constraint:** The developer does NOT have a credit card. Oracle Cloud Infrastructure (OCI) Always Free—as well as any other cloud VPS—requires a valid credit card for account creation and billing verification. Consequently, **Oracle Cloud and any VPS hosting are strictly excluded from the Tick8's platform architecture.**
   - **Card-Free Search Engine:** Self-hosted Typesense is replaced with **Supabase PostgreSQL 17 Full-Text Search (FTS)** using GIN-indexed `tsvector`/`tsquery` and the `pg_trgm` extension for typo-tolerant fuzzy matching across Indian regional fests, districts, and colleges, paired with client-side filter caching for instant <16ms UI updates.
   - **Card-Free Media Processing:** Heavy server FFmpeg transcoding is replaced with **browser client-side canvas / Web Workers** (`canvas.toBlob()`) in the organizer portal, producing standardized aspect ratios (16:9, 4:3, 2.39:1) before direct upload to Supabase Storage (1GB free tier).
   - **Card-Free Cold Backups:** Automated **GitHub Actions cron workflows** run nightly `pg_dump` jobs, GPG-encrypt the archives, and store disaster recovery snapshots in private GitHub repository workflow artifacts or dedicated Supabase Storage backup buckets at zero cost.

7. **WhatsApp Cloud API Economics & Multi-Rail Fallback Engine**:
   - **Cost Recovery Model ($0.00 Runtime Invariant Guardrail)**: Meta charges per 24-hour conversation window in India (~₹0.35 to ₹0.40 for Utility messages, ~₹0.12 for Auth OTPs). To strictly protect the non-negotiable $0.00 platform runtime cost, messaging delivery costs are **100% absorbed into the 6% Platform Convenience Fee** (or an explicit ₹2.50 Digital Dispatch fee per order). The event host/organizer never incurs messaging charges. For free college society events, pass delivery defaults to direct client-side PDF download and IndexedDB (`Dexie.js`) offline vault storage, with WhatsApp dispatch offered as an optional organizer-funded upgrade.
   - **Dual-Rail Messaging Fallback Routing**:
     - *Primary Rail*: Meta WhatsApp Cloud API triggered asynchronously via Upstash QStash webhook workers.
     - *Fallback Rail (SMS)*: When WhatsApp delivery returns errors (e.g., error `131026` "User not registered on WhatsApp", error `131042` "Payment issue", or delivery timeout > 90 seconds), Fastify auto-fails over to an SMS gateway (Fast2SMS Quick SMS / MSG91 DLT Transactional Route at ~₹0.18/SMS) dispatching an encrypted short URL (`https://tick8s.in/p/{ticket_hash}`).
     - *Tertiary Defense (Offline Vault)*: Passes are written immediately to the attendee's browser IndexedDB on transaction completion, ensuring instant access even if all SMS/WhatsApp messaging networks fail.

### 6.2 Harvested Open-Source Repositories & Accelerated Engineering Strategy

Rather than building complex low-level mechanics from scratch, Tick8's adopts the 8 high-leverage, permissive (MIT / Apache-2.0) open-source GitHub repositories cataloged in [`HARVESTED_OPEN_SOURCE_MODULES.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/HARVESTED_OPEN_SOURCE_MODULES.md):
- **Kanban OS Workstreams:** `Atlassian/pragmatic-drag-and-drop` + `clauderic/dnd-kit` for headless, high-performance event operations task boards.
- **Seat Capacity Holds:** `mike-marcacci/node-redlock` + `taskforcesh/bullmq` for 10-15m seat reservation locks in Upstash Redis.
- **Promoter Cash Ledger:** `tigerbeetle/tigerbeetle` financial transfer and immutable double-entry accounting data models in PostgreSQL.
- **15-Second Rotating TOTP Pass:** `hectorm/otpauth` for RFC 6238 time-step generation and clock drift verification.
- **Offline Venue Gate Mesh:** `Gimly/flutter-nearby-connections` + `juliansteenbakker/mobile_scanner` for P2P BLE 5.0 gossiping between bouncers.
- **UPI QR & Webhooks:** `razorpay/razorpay-node` HMAC verifier + `soldair/node-qrcode` canvas renderer.
- **1-Click Police NOC PDF:** `diegomura/react-pdf` for lightweight (<40MB RAM) administrative letter and invoice streaming.

---

## 7. Non-Functional Requirements (NFRs)

### 7.1 Performance, Scalability & Offline Resilience
- **Gate Validation Latency:** Local SQLite validation must execute in **<10ms**; Bluetooth Low Energy gossip propagation across all gate scanners within an 80m radius must resolve in **<150ms**.
- **Cold App Launch:** Consumer PWA must achieve First Contentful Paint (FCP) in **<1.5 seconds** on a 3G/budget Android device (Lighthouse Performance Score ≥ 90).
- **Concurrency & High-Throughput Checkout:** The order engine must sustain **1,500 simultaneous checkout requests per second** during flash drops using Upstash Redis distributed locking (`Redlock`) without overselling capacity.
- **Offline Storage Footprint:** Encrypted event manifest blob containing 5,000 ticket records must not exceed **3.0 MB** to allow rapid sync over throttled networks.

### 7.2 Security, Data Privacy & Anti-Tamper
- **Cryptographic Ticket Signatures:** Every digital pass must carry an HMAC-SHA256 signature calculated over `ticket_id + event_id + secret_seed`. Passes presented with broken signatures must be rejected immediately.
- **Dynamic TOTP Freshness:** Scanner must enforce a strict 15-second time-step verification window ($S_0, S_{-1}$ tolerance for clock skew). Stale steps must trigger immediate `"Screenshot Expired"` rejections.
- **Role-Based Isolation (RLS):** Database queries must enforce Supabase PostgreSQL Row-Level Security (`org_id = current_setting('app.current_org_id')`) to prevent cross-tenant data leaks.
- **PIN Cryptography:** Bouncer temporary gate access PINs must be stored as one-way Argon2id hashes with automatic expiration 24 hours post-event.

### 7.3 Localization, Ergonomics & Compliance
- **Visual Ergonomics:** Scanner viewfinder and promoter apps must feature a pitch-black high-contrast night theme (`#090D16` / `#00FFA3`) to prevent eye fatigue in dark venues and maximize legibility under flashing stage lights.
- **Statutory Legal Compliance:**
  - Automated generation of formal Indian administrative clearance documents: Sub-Divisional Officer (SDO) application, Station House Officer (SHO) Police Bandobast requisition, and Fire Safety declaration letters.
  - Tax compliance: Automated generation of GST-compliant PDF invoices detailing platform convenience fees and organizer payouts.
  - Data residency: All customer PII and transaction records must be stored exclusively within Indian data centers (Supabase Mumbai / AWS `ap-south-1`).
  - **DPDP Act (2023) Statutory Data Privacy Compliance**:
    - *Purpose Limitation & 90-Day Retention*: Ingress scan logs and attendee personal identifying information (phone number, full name, college roll number) are automatically anonymized 90 days post-event via scheduled `pg_cron` routines (`anonymize_expired_attendee_pii`).
    - *Self-Serve Right to Erasure*: Attendees are provided a 1-click account erasure route in `/profile` (`DELETE /api/v1/users/me`) executing `request_user_account_erasure`.
    - *Financial Audit Safe Harbor (Section 8(7) Exemption)*: While PII and auth credentials are irreversibly purged, double-entry financial transfers (`financial_transfers`) and GST totals remain retained in pseudonymized form for statutory 8-year tax compliance under the Indian GST and Companies Acts.

### 7.4 Zero-Cost Cloud Resilience & Free-Tier Optimization Strategy
- **Render Idle Spin-Down Mitigation:** An automated cron ping (`GET /v1/health`) executes every 14 minutes from a GitHub Actions workflow or uptime service during event ticket drops to ensure the backend remains hot and eliminates 50-second cold start delays.
- **Supabase Connection Pool Optimization:** All backend instances connect via Supavisor transaction pooler (port `6543`), keeping direct database connection limits under the free tier threshold of 60 connections.
- **Upstash Request Budgeting:** Cached read-through strategies ensure that repeat queries (such as promoter leaderboard lookups) use local memory caches with 30-second TTLs, keeping daily Upstash command counts well within the 10,000 free command boundary.

---

## 8. Success Metrics & Key Performance Indicators (KPIs)

The success of the Tick8’s v1.0 MVP rollout at the **Genesis Fest 2026** pilot in Sasaram will be evaluated against five quantifiable operational and commercial benchmarks:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                            TICK8'S™ MVP LAUNCH SUCCESS SCORECARD                            │
├──────────────────────────┬──────────────────────────┬───────────────────────────────────────┤
│ METRIC CATEGORY          │ TARGET BENCHMARK         │ MEASUREMENT METHODOLOGY               │
├──────────────────────────┼──────────────────────────┼───────────────────────────────────────┤
│ 1. Gate Ingress Speed    │ <150ms per scan          │ Automated client-side telemetry clock │
│    & Throughput          │ ≥18 attendees/min/gate   │ measuring viewfinder lock to chime.   │
├──────────────────────────┼──────────────────────────┼───────────────────────────────────────┤
│ 2. Zero-Network Autonomy │ 100% Offline Resilience  │ Zero gate stoppages during simulated  │
│    Rate                  │ 0 timeout failures       │ 0 kbps cellular jamming test.         │
├──────────────────────────┼──────────────────────────┼───────────────────────────────────────┤
│ 3. Gate Shrinkage        │ <0.5% duplicate ingress  │ Ratio of rejected duplicate/screenshot│
│    Mitigation            │ (Industry avg: 18%-35%)  │ scans against total attendance.       │
├──────────────────────────┼──────────────────────────┼───────────────────────────────────────┤
│ 4. Cash Float Variance   │ 0.00% cash discrepancy   │ Mathematical delta between promoter   │
│    Accuracy              │ (₹0 unexplained loss)    │ cash logged vs physically deposited.  │
├──────────────────────────┼──────────────────────────┼───────────────────────────────────────┤
│ 5. Promoter Velocity     │ ≥60% of total volume     │ Percentage of ticket sales generated  │
│    & Viral Adoption      │ driven via Ambassador POS│ through the on-device promoter POS.   │
└──────────────────────────┴──────────────────────────┴───────────────────────────────────────┘
```

---

## 9. Next Steps for Core Engineering

1. **Sprint 1 Execution:** Initialize the Turborepo monorepo, apply the PostgreSQL 16 DDL schema, and deploy Redis container instances for seat reservation locking.
2. **PWA Shell Scaffolding:** Build the Next.js 16 (React 19) Consumer PWA implementing the official neon brandkit tokens (`#090D16` dark surface, `#00FFA3` mint accent, and Tailwind CSS v4 chamfered card geometry).
3. **Scanner BLE Mesh Integration:** Prototype the Flutter Dart `nearby_connections` mesh transport layer to benchmark packet propagation speeds across physical Android hardware.
