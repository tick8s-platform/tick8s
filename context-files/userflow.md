# 🏛️ Tick8’s™ Master Operational User Journey Manual (`userflow.md`)

> **Document Classification**: Master Operational Blueprint & Multi-Sided Service Journey Specification  
> **Target Release**: v1.0 Production Standard (Genesis Fest Sasaram Pilot & Tier-2/3 Regional Rollout)  
> **Architectural Authority**: Chief Product Officer (CPO), Principal UX Flow Architect, Lead Systems Engineer  
> **Ecosystem Alignment**: Next.js 16 (`apps/web-consumer`, `apps/web-organizer`), Fastify 5 API (`/api/v1/...`), PWA Promoter (`apps/pwa-promoter`), Flutter Android Scanner (`apps/mobile-scanner`), Supabase PostgreSQL 17 (Mumbai `ap-south-1`), Upstash Redis (Serverless Redlock), Google Nearby Connections (Zero-Internet P2P BLE Mesh).

---

## 🧭 Executive Architecture & Multi-Sided Ecosystem Matrix

Tick8’s™ is not a conventional two-sided ticketing utility. It is an edge-resilient **Event Management Operating System (Event OS)** engineered specifically for the ground realities of Tier-2 and Tier-3 Bharat (Sasaram, Dehri-on-Sone, Gaya, Patna, Varanasi, and Kota). 

In these markets:
- Over **60% of tickets are transacted via physical paper currency** through student campus ambassadors and coaching batch coordinators.
- Mobile networks experience catastrophic RF saturation (**0 kbps stadium blackouts**) during mass ingress.
- Event organizers coordinate multi-department student committees with zero upfront software budget.
- Municipal authorities (Sub-Divisional Magistrate / Town Police Station) demand rigid crowd safety and sound affidavits before granting venue access.

Tick8’s synchronizes six distinct economic and operational actors into a unified, zero-cost, zero-failure ground protocol:

```
========================================================================================================================
                                     TICK8'S™ MULTI-SIDED OPERATIONAL TOPOLOGY
========================================================================================================================
                                       ┌─────────────────────────────┐
                                       │   3. THE EVENT ORGANIZER    │
                                       │   (Aarav Sharma - Convenor) │
                                       └──────────────┬──────────────┘
                                                      │
                       ┌──────────────────────────────┼──────────────────────────────┐
                       │ Oversees 248 Tasks           │ Authorizes Floats & Quotas   │ Sets Escrow Milestones
                       ▼                              ▼                              ▼
        ┌─────────────────────────────┐┌─────────────────────────────┐┌─────────────────────────────┐
        │   5. SPONSOR & PARTNER      ││   2. CAMPUS AMBASSADOR      ││   6. PRODUCTION VENDOR      │
        │   (Vikram Singh - EdTech)   ││   (Priya Verma - Promoter)  ││   (Mahendra Yadav - Sound)  │
        └──────────────┬──────────────┘└──────────────┬──────────────┘└──────────────┬──────────────┘
                       │ Contracts                    │ Collects Cash                │ Delivers Stage/Rig
                       │ Delivers Leads               │ Issues Passes in 10s         │ Receives Automated Escrow
                       ▼                              ▼                              ▼
        ┌───────────────────────────────────────────────────────────────────────────────────────────┐
        │                                 1. THE CONSUMER / ATTENDEE                                │
        │                             (Rahul Kumar - NEET Student Attendee)                         │
        └─────────────────────────────────────────────┬─────────────────────────────────────────────┘
                                                      │
                                                      │ Presents 15s Dynamic TOTP Pass (0 kbps Vault)
                                                      ▼
                                       ┌─────────────────────────────┐
                                       │   4. THE GATE BOUNCER       │
                                       │   (Suraj Yadav - Security)  │
                                       └─────────────────────────────┘
                                        Scans in <150ms via P2P BLE Mesh
========================================================================================================================
```

---

## 👥 Master Persona Ingress & System Role Index

| Persona Code | Role Name | Archetype / Profile | Primary Hardware | Interface Route(s) | Primary Success Artifact |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **P-01** | **The Consumer / Student Attendee** | Rahul Kumar (18, NEET Aspirant) | Redmi 9A / Budget Android | `apps/web-consumer` (`/`, `/events/[slug]`, `/checkout/[id]`, `/tickets/[id]`) | Dynamic 15s TOTP Pass in IndexedDB Vault |
| **P-02** | **The Campus Ambassador / Promoter** | Priya Verma (19, Batch Coordinator) | Vivo T2x 5G | `apps/pwa-promoter` (`/promoter/dashboard`, `/promoter/pos`, `/promoter/settlement`) | Physical Cash Cleared to ₹0.00 + Signed Audit Receipt |
| **P-03** | **The Event Organizer / Convenor** | Aarav Sharma (21, Final-Year Convenor) | HP 15s Laptop / Phone | `apps/web-organizer` (`/organizer/events/new`, `/plan`, `/live`, `/finances`) | 1-Click Police SDO NOC PDF + 0% Cost Remittance |
| **P-04** | **The Gate Bouncer & Accreditator** | Suraj Yadav (26, Venue Security Lead) | Samsung Galaxy M14 | `apps/mobile-scanner` (`/scanner/login`, `/scanner/sync`, `/scanner/viewfinder`) | <150ms Ingress + BLE Mesh Gossip Tombstone |
| **P-05** | **The Corporate Sponsor & Partner** | Vikram Singh (34, Regional EdTech Lead) | MacBook Pro / iPad | `apps/web-organizer` (`/organizer/marketplace`, `/sponsors/portal`) | Verified Lead Database + Automated ROI Impact Audit |
| **P-06** | **The Production Vendor / Contractor**| Mahendra Yadav (45, Sound Contractor) | Samsung Galaxy Phone | `apps/web-organizer` (`/marketplace`, `/vendors/escrow`) | Automated Milestone Escrow Release (UPI/NEFT) |

---

# 🎟️ 1. The Consumer / Student Attendee Journey

## 1.1 Persona Card & Ground Context

```
+----------------------------------------------------------------------------------------------------+
| PERSONA P-01: THE CONSUMER / STUDENT ATTENDEE                                                      |
+----------------------------------------------------------------------------------------------------+
| Name: Rahul Kumar                       | Age: 18 Years Old                                        |
| Primary Occupation:                     | NEET 2027 Dropper Batch Student, Resonance Sasaram       |
| Residence:                              | Shared Boys Hostel, Old GT Road, Sasaram, Rohtas, Bihar  |
| Primary Hardware:                       | Xiaomi Redmi 9A (3GB RAM, Android 11, Cracked Tempered)  |
| Network Profile:                        | Airtel Prepaid (1.5GB/day quota, highly throttled)       |
| Primary Payment Method:                 | PhonePe UPI linked to SBI Youth Savings Account          |
| Core Psychology:                        | Budget-conscious, fomo-driven, distrusts hidden fees     |
| Ground Physical Frictions:              | 0 kbps cellular blackout at venue; battery preservation  |
+----------------------------------------------------------------------------------------------------+
```

- **Environmental Reality**: Rahul and his 3 hostel roommates want to attend Genesis Fest Day 1. Standard aggregator apps add ₹40-₹60 in convenience fees per ticket and crash on slow 4G. When arriving at the Sasaram Sports Stadium, 3,500 students gathered in one spot cause complete cellular tower congestion (**0 kbps RF blackout**). Rahul cannot reload web pages or fetch OTPs at the gate.

---

## 1.2 Trigger & Preconditions

- **Trigger**: Rahul sees a WhatsApp story shared by his coaching batch coordinator (Priya) with an affiliate link offering a 20% Squad Discount for groups of 4+.
- **Preconditions**:
  - Smartphone battery $\ge 15\%$.
  - UPI app (PhonePe, GPay, or Paytm) installed with $\ge \text{₹}200$ balance.
  - Browser supports PWA Service Workers and IndexedDB (Chrome Mobile 90+).
  - Target event (`genesis-annual-fest-2026`) is in `PUBLISHED` state with available tier capacity.

---

## 1.3 Step-by-Step Flow Stages

### Stage 1: Discovery & Hyperlocal Localization
- **Route**: `apps/web-consumer/app/(discovery)/page.tsx` (`/`)
- **Action**: Rahul taps the WhatsApp link or navigates to `tick8s.com`.
- **System Mutation**:
  - The client Service Worker intercepts the request and checks cache headers.
  - IP geolocation / browser location header resolves to `Sasaram, BR`. District pill locks to `📍 Sasaram, BR`.
  - Edge SSR fetches featured events from Upstash Redis (`cache:events:discovery:sasaram:today:1`).
  - Rahul views the 3D Coverflow carousel featuring **Genesis Annual Fest 2026**.
  - Taps the event card. Fluid page transition (`transitions-dev`) routes to `/events/genesis-annual-fest-2026` in $<120\text{ms}$.

### Stage 2: Smart Tier & Squad Selection
- **Route**: `apps/web-consumer/app/(discovery)/events/[slug]/page.tsx`
- **Action**: Rahul reviews the lineup (The Folk Rock Band, DJ Kabir) and locates the **General Student Pass** (₹199).
- **System Mutation**:
  - Rahul clicks the `[+]` counter to increase quantity from 1 to 4.
  - **Squad Discount Engine**: When counter hits $\ge 4$, the client-side pricing formula triggers:
    $$\text{Base Subtotal} = 4 \times \text{₹}199 = \text{₹}796.00$$
    $$\text{Squad Discount (20\% OFF)} = -0.20 \times \text{₹}796.00 = -\text{₹}159.20$$
    $$\text{Discounted Subtotal} = \text{₹}636.80$$
    $$\text{Platform Convenience Fee (6\%)} = 0.06 \times \text{₹}636.80 = \text{₹}38.20$$
    $$\text{Total Payable} = \text{₹}675.00 \quad (\text{₹}168.75\text{ per student})$$
  - UI displays animated Cyber Amber badge: `[👥 SQUAD RULE UNLOCKED: 20% OFF SAVED ₹159.20]`.
  - Rahul selects **"Split with Friends via UPI"** and taps `[⚡ PROCEED TO CHECKOUT]`.

### Stage 3: Viral WhatsApp Split-Payment Engine
- **Route**: `apps/web-consumer/app/(checkout)/checkout/[eventId]/split/page.tsx`
- **Action**: Rahul inputs the WhatsApp phone numbers of his 3 hostel roommates:
  - Friend 1: Amit Singh (`+91 98350 11223`)
  - Friend 2: Rohit Verma (`+91 94700 88291`)
  - Friend 3: Vikash Pandey (`+91 91220 44556`)
- **System Mutation**:
  1. Fastify backend executes `POST /api/v1/orders/split/initiate`.
  2. **Upstash Redis Redlock**: Backend acquires a 30-minute distributed reservation lock on 4 seats:
     `SET ticket:hold:genesis-2026:tier-gen:user-rahul 4 EX 1800 NX`
  3. Master order created in Supabase `orders` (`status = 'SPLIT_PENDING'`, `gross_amount = 796.00`, `net_amount = 675.00`).
  4. 4 split records inserted into `order_splits` with unique cryptographic payment hashes (`per_person = ₹168.75`).
  5. **WhatsApp Bot Dispatch**: Background worker (Upstash QStash) sends automated WhatsApp messages to Amit, Rohit, and Vikash containing deep-links (`https://tick8s.com/pay/split?token=...`).
  6. Rahul completes his own share (₹168.75) via PhonePe UPI intent.
  7. **Real-Time Settlement WebSocket**: Client subscribes to `/ws/v1/orders/:orderId/split-stream`.
  8. Over the next 12 minutes, Amit and Rohit tap their WhatsApp links and approve their UPI intents. Each completion triggers a webhook from Razorpay, updating `order_splits` and broadcasting a JSON frame to Rahul’s screen:
     - `Amit Singh: PAID ✅`
     - `Rohit Verma: PAID ✅`
     - `Vikash Pandey: PENDING ⏳`
  9. Rahul taps `[📲 Nudge Vikash on WhatsApp]`. Vikash opens the link and completes UPI payment on GPay.
  10. System verifies $100\%$ settlement ($\text{₹}675.00 / \text{₹}675.00$). Fastify atomically promotes order status to `COMPLETED` and calls PostgreSQL function `generate_split_tickets(order_id)`.

### Stage 4: Offline Vault Generation & Dynamic TOTP Pass
- **Route**: `apps/web-consumer/app/(wallet)/tickets/[ticketId]/page.tsx`
- **Action**: The browser redirects to Rahul's ticket vault.
- **System Mutation**:
  1. Fastify signs ticket records with Ed25519 private key. Each ticket receives a unique 256-bit `totp_secret_seed`.
  2. The PWA Service Worker caches the raw ticket payload into IndexedDB `tick8s_vault`:
     ```json
     {
       "ticketId": "t8-2026-9481",
       "attendeeName": "Rahul Kumar",
       "rollNo": "RES-2026-8812",
       "tier": "GENERAL",
       "secretSeed": "JBSWY3DPEHPK3PXP",
       "gate": "GATE 1"
     }
     ```
  3. The client-side TOTP engine (`@otplib/core`) initializes. A high-contrast vector canvas renders a dynamic 15-second rotating RFC 6238 QR code:
     $$\text{Code} = \text{TOTP}(K, T_0 = 0, T_X = 15\text{s})$$
  4. A visible watermark displaying `RES-2026-8812 • RAHUL KUMAR` pulses over the QR canvas to defeat screen recordings.
  5. Green indicator badge appears: `[⚡ PASS ACTIVE IN OFFLINE VAULT]`.

### Stage 5: Venue Ingress under 0 kbps Cellular Blackout
- **Physical Context**: Sasaram Sports Stadium, 06:30 PM. Complete cellular RF blackout (Airtel and Jio show "No Service").
- **Action**: Rahul walks up to Gate 1 North Turnstile, takes out his phone, and opens the Tick8's PWA.
- **System Mutation**:
  1. Service Worker serves the cached ticket envelope instantly without making a network call.
  2. The TOTP engine uses device internal clock (calibrated with server offset $\Delta t$ at checkout) to compute the current 15s rotating hash.
  3. Rahul presents his screen to Bouncer Suraj Yadav.
  4. Bouncer's native scanner detects and verifies the hash against its local SQLite manifest in **<120ms**.
  5. Gate barrier opens; Rahul enters the festival grounds.

---

## 1.4 Mermaid Sequence Diagram: Consumer Journey

```mermaid
sequenceDiagram
    autonumber
    actor Rahul as Rahul (Student Attendee)
    actor Friends as 3 Hostel Roommates
    participant Web as Consumer PWA (Browser)
    participant API as Fastify Backend API
    participant Redis as Upstash Redis (Redlock)
    participant DB as Supabase PostgreSQL 17
    participant WA as WhatsApp Cloud API Gateway
    participant Gateway as Razorpay UPI Gateway
    actor Bouncer as Gate Bouncer (Suraj)

    Rahul->>Web: Opens tick8s.com via WhatsApp referral link
    Web->>API: GET /api/v1/events/by-slug/genesis-annual-fest-2026
    API-->>Web: Event metadata, tiers, squad discount rules
    Rahul->>Web: Selects General Pass x 4 (Applies 20% Squad Discount)
    Web-->>Rahul: Recalculates Total: ₹675.00 (₹168.75/person)
    Rahul->>Web: Inputs 3 Friends' WhatsApp numbers & clicks "Split-Pay"
    
    Web->>API: POST /api/v1/orders/split/initiate
    API->>Redis: SET ticket:hold:genesis-2026:tier-gen:user-rahul 4 EX 1800 NX
    Redis-->>API: Lock OK (Seats held for 30 minutes)
    API->>DB: INSERT INTO orders & order_splits (status='SPLIT_PENDING')
    API->>WA: Enqueue WhatsApp payment invite to 3 friends
    API-->>Web: Order created (ORD-849102-SPLIT) + Rahul UPI payload
    
    WA-->>Friends: "Rahul invited you to Genesis Fest! Pay ₹168.75: https://..."
    Rahul->>Gateway: Approves PhonePe UPI intent (₹168.75)
    Gateway->>API: Webhook: payment.captured (Rahul - ₹168.75)
    API->>Web: WebSocket: { participant: "Rahul", status: "PAID" }
    
    par Roommates Complete UPI
        Friends->>Gateway: Friend 1 approves UPI (₹168.75)
        Gateway->>API: Webhook: payment.captured (Friend 1)
        API->>Web: WebSocket: { participant: "Amit", status: "PAID" }
    and
        Friends->>Gateway: Friend 2 approves UPI (₹168.75)
        Gateway->>API: Webhook: payment.captured (Friend 2)
        API->>Web: WebSocket: { participant: "Rohit", status: "PAID" }
    and
        Friends->>Gateway: Friend 3 approves UPI (₹168.75)
        Gateway->>API: Webhook: payment.captured (Friend 3)
        API->>Web: WebSocket: { participant: "Vikash", status: "PAID" }
    end

    API->>DB: UPDATE orders SET status='COMPLETED'
    API->>DB: INSERT INTO tickets (4 encrypted passes with TOTP seeds)
    API-->>Web: 100% Settled Notification + Encrypted Ticket Blob
    Web->>Web: Store in IndexedDB (tick8s_vault) & initialize TOTP canvas
    
    Note over Rahul,Bouncer: 4 Hours Later: Stadium Grounds (0 kbps Cellular Blackout)
    Rahul->>Web: Opens PWA in Airplane Mode (Vault Active)
    Web-->>Rahul: Computes & displays 15s rotating TOTP QR
    Rahul->>Bouncer: Presents rotating QR code at Gate 1 turnstile
    Bouncer->>Bouncer: Scans QR; validates locally in SQLite in 12ms
    Bouncer-->>Rahul: 🟢 ACCESS GRANTED (Green Strobe + Haptic)
```

---

## 1.5 Data Ingress / Egress & Ledger State

- **Supabase PostgreSQL Mutations**:
  - `orders`: `INSERT (id, order_number, user_id, gross_amount=796.00, discount_amount=159.20, platform_fee=38.20, net_amount=675.00, status='SPLIT_PENDING')`.
  - `order_splits`: 4 rows inserted with `per_person_amount = 168.75`, transitioning to `status = 'PAID'`.
  - `tickets`: 4 rows created upon final settlement with `totp_secret_seed`, `ticket_code = 'T8-2026-9481'`, `status = 'VALID'`.
  - `financial_transfers`: Credits `platform_fee_account` (+₹38.20), credits `organizer_escrow_account` (+₹636.80).
- **Upstash Redis Distributed Locking**:
  - Key: `ticket:hold:genesis-annual-fest-2026:tier-general:user-rahul` (TTL: 1800s / 30 mins).
  - Released immediately upon order completion or purged on timeout.
- **Client Offline Storage (IndexedDB `tick8s_vault`)**:
  - Encrypted object store holding ticket serials, encrypted seed tokens, venue metadata, and gate assignments.

---

## 1.6 Edge Cases, Failures & Recovery Paths

1. **Split-Pay Partial Expiry (Timeout)**:
   - *Failure*: 30 minutes expire and Vikash has not paid.
   - *Recovery*: Upstash QStash cron job triggers `POST /api/v1/orders/split/expire`. The Redis seat lock is dropped; seats return to inventory pool. Fastify calls Razorpay Refund API to automatically credit ₹168.75 back to Rahul, Amit, and Rohit within 2 business hours.
2. **Device Clock Drift During Offline Mode**:
   - *Failure*: Rahul’s phone clock is 45 seconds ahead of standard time, producing an out-of-sync TOTP code.
   - *Recovery*: Upon initial checkout while online, the PWA calculates time delta $\Delta t = T_{\text{server}} - T_{\text{client}}$ and stores it in `localStorage`. The TOTP generator adds $\Delta t$ to all offline evaluations. Bouncer scanner also accepts $\pm 1$ time-step window (15s tolerance buffer).
3. **Static Screenshot Fraud Attempt**:
   - *Failure*: An attendee takes a screenshot of their pass and sends it to a friend outside the gate.
   - *Recovery*: Scanners reject the code because the 15-second epoch has expired. Bouncer display flashes Amber: `[EXPIRED TOTP TOKEN - ASK ATTENDEE TO OPEN LIVE APP]`.

---

## 1.7 Exit State & Success Artifact

- **Exit State**: Order `COMPLETED`, 4 tickets confirmed, 0 balance due.
- **Success Artifacts**:
  - Encrypted ticket blob stored permanently in IndexedDB `tick8s_vault`.
  - Dynamically rotating 15s RFC 6238 QR canvas operational without internet.
  - Formatted WhatsApp message with backup PDF voucher and directions to Gate 1.

---

# 🎟️ 2. The Campus Ambassador / Promoter Journey

## 2.1 Persona Card & Ground Context

```
+----------------------------------------------------------------------------------------------------+
| PERSONA P-02: THE CAMPUS AMBASSADOR / PROMOTER                                                     |
+----------------------------------------------------------------------------------------------------+
| Name: Priya Verma                       | Age: 19 Years Old                                        |
| Primary Occupation:                     | Coaching Batch Coordinator (Resonance Sasaram Droppers)  |
| Residence:                              | Girls Hostel, G.T. Road, Sasaram, Bihar                  |
| Primary Hardware:                       | Vivo T2x 5G (6GB RAM, Android 13)                         |
| Assigned Role:                          | Official Campus Ambassador (Genesis Fest 2026)           |
| Assigned Sales Quota:                   | 50 Tickets                                               |
| Maximum Allowed Cash Float:             | ₹10,000.00                                               |
| Commission Model:                       | Flat 10% on Gross Cash Sales (₹19.90 / Pass)             |
| Core Psychology:                        | Ambitious, highly social, terrified of theft accusations |
| Ground Physical Frictions:              | Dusty coaching canteens, handling bundles of ₹100 notes  |
+----------------------------------------------------------------------------------------------------+
```

- **Environmental Reality**: In Sasaram and Kota coaching hubs, hundreds of students study without credit cards or UPI access; their parents send them physical paper currency monthly. Priya sells tickets in 10-minute breaks between 3-hour chemistry lectures. She cannot spend 2 minutes filling forms; she needs a **10-second cash-to-ticket terminal**. She also cannot carry more than ₹10,000 cash in her hostel without safety concerns.

---

## 2.2 Trigger & Preconditions

- **Trigger**: Morning announcement of Genesis Fest ticket launch in the coaching auditorium.
- **Preconditions**:
  - Promoter account provisioned by Organizer Aarav in `promoter_profiles`.
  - PWA installed on Priya's home screen (`apps/pwa-promoter`).
  - Active float balance below her assigned limit (`current_cash_float < ₹10,000.00`).
  - Offline sales quota pre-allocated in local IndexedDB.

---

## 2.3 Step-by-Step Flow Stages

```
====================================================================================================
                        PROMOTER TRI-MODAL OPERATIONAL WORKFLOW
====================================================================================================
               ┌─────────────────────────────────────────────────────┐
               │    STAGE 1: POS TELEMETRY & QUOTA RADIAL DASHBOARD   │
               │    (/promoter/dashboard - PIN Auth, Quota: 34/50)    │
               └──────────────────────────┬──────────────────────────┘
                                          │
                  ┌───────────────────────┴───────────────────────┐
                  ▼                                               ▼
   ┌───────────────────────────────┐               ┌───────────────────────────────┐
   │ SUB-FLOW 2A: DIGITAL REFERRAL │               │ SUB-FLOW 2B: RAPID CASH POS   │
   │ (/promoter/links)             │               │ (/promoter/pos)               │
   │ - 1-Tap Tracked Promo Link    │               │ - 10-Second Physical Cash Sale│
   │ - Hindi WhatsApp Broadcast    │               │ - Float Cap Validation Check  │
   │ - Automated 10% Attribution   │               │ - Async Bot Ticket Dispatch   │
   └──────────────┬────────────────┘               └──────────────┬────────────────┘
                  │                                               │
                  └───────────────────────┬───────────────────────┘
                                          │
                                          ▼
               ┌─────────────────────────────────────────────────────┐
               │ SUB-FLOW 2C: END-OF-DAY HOST CASH SETTLEMENT         │
               │ (/promoter/settlement - Handshake with Aarav Sharma) │
               │ - 6-Digit Cryptographic Handshake OTP               │
               │ - Float Meter Atomically Clears to ₹0.00            │
               └─────────────────────────────────────────────────────┘
====================================================================================================
```

### Stage 1: POS Dashboard & Quota Telemetry
- **Route**: `apps/pwa-promoter/app/(dashboard)/promoter/dashboard/page.tsx`
- **Action**: Priya unlocks the PWA with her 4-digit security PIN (`8491`).
- **Telemetry Displayed**:
  - Quota Radial Meter: `34 / 50 Passes Sold (68%)`.
  - Cash in Hand: `₹6,766.00`.
  - Daily Float Ceiling: `₹10,000.00` (Cyber Amber Warning at ₹7,500; Crimson Lock at ₹10,000).
  - Commission Earned: `₹676.60` (10% retained).
  - Sasaram Coaching Leaderboard: Rank 1 (`Priya Verma - Resonance`).

### Sub-Flow 2A: Digital Referral Model
- **Route**: `apps/pwa-promoter/app/(marketing)/promoter/links/page.tsx`
- **Action**: Priya generates and broadcasts an online affiliate link.
- **System Mutation**:
  1. Priya selects the `[JEE_Morning_Batch]` tag.
  2. PWA generates custom tracked URL: `https://tick8s.com/events/genesis-2026?ref=priya_resonance_batch`.
  3. Client Canvas utility stamps her referral QR code onto high-res 9:16 festival story templates.
  4. Priya taps `[📲 Share to WhatsApp Status & Groups]`.
  5. PWA invokes native Web Share API with pre-formatted Hinglish copy:
     > *"Bhai Genesis Fest 2026 ke passes live hain! ⚡ Mere link se book karo aur squad pass mein flat 20% OFF pao. Agar online nahi kar sakte toh mujhe canteen mein cash dedo. Link: https://tick8s.com/..."*
  6. Whenever students purchase via this link, Supabase triggers increment Priya’s quota and credit her commission wallet automatically.

### Sub-Flow 2B: Rapid 10-Second Physical Cash Issuance
- **Route**: `apps/pwa-promoter/app/(pos)/promoter/pos/page.tsx`
- **Context**: 11:15 AM, Coaching Canteen. Classmate Ankit Raj hands Priya two ₹100 notes (₹200) for a ₹199 General Pass and says "change mat de".
- **Action**: Priya opens the POS screen to issue an official ticket in under 10 seconds.
- **Execution Protocol**:
  1. **Second 0-2 (Tier & Quantity)**: Taps `[● GENERAL PASS - ₹199]` (selected by default).
  2. **Second 2-5 (Buyer Details)**: Enters Ankit's mobile number (`+91 98350 22114`). Types "Ankit Raj" (optional, autofills from campus registry).
  3. **Second 5-7 (Payment Mode & Float Check)**: Selects `[💵 PHYSICAL CASH]`.
     - *Client Float Guard*:
       $$\text{Current Float (₹6,766.00)} + \text{Ticket Value (₹199.00)} = \text{₹6,965.00} < \text{₹10,000.00 Cap} \implies \text{APPROVED}$$
  4. **Second 7-10 (Commit & Atomic Mutation)**: Priya taps the giant 56px electric mint CTA `[⚡ COLLECT ₹199 & ISSUE PASS NOW]`.
  5. Fastify backend executes atomic database stored procedure `record_cash_pass_sale()`:
     - Creates order record (`payment_mode = 'CASH'`, `status = 'COMPLETED'`).
     - Generates cryptographically signed ticket `#T8-2026-4402` with TOTP secret seed.
     - Inserts double-entry ledger transfer: Debits `promoter_cash_float` (+₹199), Credits `organizer_cash_receivable` (+₹199).
     - Increments Priya’s `quota_sold` (35/50) and updates `current_cash_float` to `₹6,965.00`.
  6. **Zero-Latency Dispatch**: Fastify enqueues background WhatsApp job. Within 3 seconds, Ankit's phone buzzes with his official ticket pass link and PDF voucher.
  7. Screen resets to empty state with tactile haptic confirmation: Ready for next student in queue.

### Sub-Flow 2C: End-of-Day Host Cash Settlement Handshake
- **Route**: `apps/pwa-promoter/app/(settlement)/promoter/settlement/page.tsx`
- **Context**: 08:00 PM, Festival Head Office. Priya meets Lead Organizer Aarav Sharma to hand over the physical paper cash collected.
- **Action**: Cryptographic mutual handshake to settle float and eliminate cash liability.
- **Reconciliation Audit**:
  - Gross Cash Collected: `₹6,965.00` (35 passes).
  - Less: 10% Promoter Commission Retained: `-₹696.50`.
  - **Net Physical Cash Due to Host**: `₹6,268.50`.
- **Execution Protocol**:
  1. Priya hands ₹6,269 in physical currency notes to Aarav. Aarav counts and verifies the cash bundle.
  2. Priya opens `/promoter/settlement`.
  3. The PWA generates an ephemeral 6-digit cryptographic TOTP code derived from Priya’s private promoter key and event timestamp:
     `[ 7 4 8 9 1 2 ] (Expires in 45s)`
  4. Aarav opens `/organizer/events/[id]/promoters` on his dashboard, selects Priya Verma, and inputs `748912` and amount `6268.50`.
  5. Fastify verifies HMAC-SHA256 signature and executes double-entry ledger settlement:
     - Debits `organizer_safe_account` (+₹6,268.50).
     - Credits `promoter_cash_float` (-₹6,965.00).
     - Credits `promoter_commission_payout` (+₹696.50).
  6. Priya's float meter atomically resets to **₹0.00**.
  7. An immutable settlement receipt is generated and stamped into `settlement_records`. Priya's daily sales quota unlocks for the next morning.

---

## 2.4 Mermaid Sequence Diagram: Promoter Cash Issuance & Settlement

```mermaid
sequenceDiagram
    autonumber
    actor Buyer as Student Buyer (Ankit)
    actor Priya as Campus Ambassador (Priya)
    participant POS as Promoter PWA (/promoter/pos)
    participant API as Fastify Backend API
    participant DB as Supabase PostgreSQL 17
    participant WA as WhatsApp Cloud API Gateway
    actor Aarav as Lead Organizer (Aarav)

    Note over Priya,Buyer: In-Person Physical Cash Sale (10-Second Flow)
    Buyer->>Priya: Hands ₹199 paper cash + gives mobile number
    Priya->>POS: Enters +91 98350 22114 & selects [PHYSICAL CASH]
    POS->>POS: Checks Float Limit: ₹6,766 + ₹199 = ₹6,965 < ₹10,000 Cap (OK)
    Priya->>POS: Taps [⚡ COLLECT ₹199 & ISSUE PASS NOW]
    
    POS->>API: POST /api/v1/promoters/pos/issue-cash-ticket
    API->>DB: CALL record_cash_pass_sale(promoter_id, tier_id, buyer_phone)
    DB->>DB: INSERT order (mode='CASH'), INSERT ticket (with TOTP seed)
    DB->>DB: Double-entry: Debit promoter_float (+₹199), Credit org_receivable (+₹199)
    DB-->>API: Transaction committed (New Float: ₹6,965.00)
    API->>WA: Enqueue WhatsApp ticket dispatch job
    API-->>POS: HTTP 200 OK: { ticketId: "t8-4402", newFloat: 6965.00 }
    POS-->>Priya: Tactile Haptic Buzz + Screen resets to empty (Elapsed: 8.4s)
    WA-->>Buyer: WhatsApp message: "Genesis Fest Pass Confirmed! Link: https://..."

    Note over Priya,Aarav: 08:00 PM: End-of-Day Physical Cash Settlement Handshake
    Priya->>Aarav: Hands over ₹6,268.50 physical currency notes
    Aarav->>Aarav: Counts and confirms cash bundle
    Priya->>POS: Opens /promoter/settlement
    POS-->>Priya: Displays 6-Digit Cryptographic OTP: [ 7 4 8 9 1 2 ]
    Priya->>Aarav: Reads OTP code "748912"
    Aarav->>Aarav: Enters OTP & ₹6,268.50 into Organizer Terminal
    Aarav->>API: POST /api/v1/organizer/settlement/verify-otp
    API->>DB: Execute settlement: promoter_float -> ₹0.00, credit org_safe
    DB-->>API: Settlement ledger entry locked
    API-->>Aarav: Settlement Verified (Receipt #REC-89102)
    API-->>POS: Push Event: float_reset_confirmed
    POS-->>Priya: Full-Screen Green Strobe: Float Cleared to ₹0.00!
```

---

## 2.5 Data Ingress / Egress & Ledger State

- **Supabase Stored Procedure Execution (`record_cash_pass_sale`)**:
  - Atomically mutates `orders`, `tickets`, `promoter_profiles`, and `financial_transfers`.
  - Double-entry ledger prevents balance inflation:
    ```
    DEBIT:  FinancialAccount(PROMOTER_CASH_FLOAT, priya_id)     +₹199.00
    CREDIT: FinancialAccount(ORGANIZER_RECEIVABLE, event_id)    +₹199.00
    ```
- **Settlement Mutation (`verify_host_settlement`)**:
  - Clears cash float and books promoter commission:
    ```
    DEBIT:  FinancialAccount(ORGANIZER_SAFE, org_id)            +₹6,268.50
    DEBIT:  FinancialAccount(PROMOTER_COMMISSION, priya_id)       +₹696.50
    CREDIT: FinancialAccount(PROMOTER_CASH_FLOAT, priya_id)     -₹6,965.00
    ```
- **Redis State**:
  - `promoter:float:priya_verma` = `0.00`
  - `promoter:quota:priya_verma` = `35`

---

## 2.6 Edge Cases, Failures & Recovery Paths

1. **Promoter Hits ₹10,000 Float Cap**:
   - *Failure*: Priya collects cash for 50 tickets without settling. Total reaches ₹9,950. A 51st buyer arrives with ₹199.
   - *Recovery*: POS button hard-locks with Crimson badge: `[FLOAT LIMIT REACHED: SETTLE CASH WITH HOST TO UNLOCK POS]`. System prevents further sales to eliminate theft liability.
2. **Buyer Mobile Typo at Canteen**:
   - *Failure*: Priya accidentally enters `+91 98350 22115` instead of `...14`.
   - *Recovery*: Transaction confirmation banner persists for 2 minutes with button `[✏️ Resend Ticket to Corrected Number]`. Priya updates the number; Fastify revokes previous WhatsApp dispatch and re-sends.
3. **Total Network Outage in Coaching Basement**:
   - *Failure*: Basement canteen loses all cellular reception.
   - *Recovery*: The PWA switches to **Local Offline Quota Mode**. Priya’s app holds 10 pre-signed offline ticket tokens stored in IndexedDB. It issues an offline paper receipt voucher with a cryptographic hash. The transaction syncs to Supabase when Priya walks upstairs.
4. **Emergency Event Cancellation & Physical Cash Refund Handback**:
   - *Scenario*: Festival is cancelled by authorities while Priya holds ₹6,965 physical paper currency from 35 student sales.
   - *Orchestration*:
     - Lead Host triggers `POST /api/v1/events/:id/cancel` executing `record_event_cancellation`.
     - System partitions liability into `promoter_refund_liabilities` with Priya's exact held float (₹6,965).
     - Each attendee receives a revoked pass notification with a deterministic 6-digit refund OTP.
     - Student meets Priya at campus canteen to claim cash refund.
     - Priya opens POS → "Refund Mode" → Enters Ticket ID & 6-digit OTP.
     - Fastify executes `reconcile_promoter_cash_refund`, atomically decrementing Priya's cash float by ₹199, marking ticket `refunded`, and recording the double-entry reversal (Credit `PROMOTER_CASH_IN_HAND`, Debit `ORGANIZER_HOST_RECEIVABLE`).
     - Eliminates theft accusations, prevents double-refunding, and provides mathematical audit proof.

---

## 2.7 Exit State & Success Artifact

- **Exit State**: Promoter cash float reset to **₹0.00**; daily quota unlocked.
- **Success Artifacts**:
  - Digital signed settlement certificate (`SETTLE-2026-PRIYA-001.pdf`) stored in `settlement_records`.
  - ₹696.50 credited to Priya’s verified UPI payout ledger.
  - Ankit Raj admitted into Gate 1 manifest with valid Ed25519 pass.

---

# 🏢 3. The Event Organizer / Fest Convenor Journey

## 3.1 Persona Card & Ground Context

```
+----------------------------------------------------------------------------------------------------+
| PERSONA P-03: THE EVENT ORGANIZER / FEST CONVENOR                                                  |
+----------------------------------------------------------------------------------------------------+
| Name: Aarav Sharma                      | Age: 21 Years Old                                        |
| Primary Occupation:                     | Final-Year B.Tech Student, Shershah Engineering College   |
| Role in Ecosystem:                      | Chief Student Convenor, Genesis Annual Fest 2026          |
| Hardware & Setup:                       | HP 15s Windows Laptop (Chrome) + OnePlus Nord Phone        |
| Total Target Capacity:                  | 3,500 Attendees (Sasaram Sports Stadium)                  |
| Budget Constraint:                      | ₹0 Upfront Software SaaS Budget                           |
| Core Psychology:                        | High stress, risk-averse, hyper-focused on crowd safety   |
| Ground Physical Frictions:              | Municipal police bureaucracy; coordinating 15 batchmates |
+----------------------------------------------------------------------------------------------------+
```

- **Environmental Reality**: Aarav is organizing Sasaram’s largest student cultural festival. He has no personal credit card (cannot use AWS, Oracle Cloud, or standard SaaS ticketing tools). If he fails to secure written police clearances, the Sub-Divisional Magistrate (SDM) can shut down the festival with 1 hour's notice. He must track 248 tasks across 9 departments, audit ₹5,00,000+ in circulating cash, and monitor live stadium gate ingress.

---

## 3.2 Trigger & Preconditions

- **Trigger**: College student council votes to approve Genesis Fest 2026 dates (14-15 November).
- **Preconditions**:
  - Organization created under Clerk multi-tenant workspace (`clerk_org_id`).
  - Access to college society bank account for penny-drop verification.
  - Browser access to `apps/web-organizer`.

---

## 3.3 Step-by-Step Flow Stages

### Stage 1: Workspace Setup & Penny-Drop Bank Onboarding
- **Route**: `apps/web-organizer/app/(dashboard)/organizer/workspaces/page.tsx`
- **Action**: Aarav signs in via Clerk and creates the workspace: `Shershah College Cultural Society`.
- **System Mutation**:
  - Enters organization details: District = `Sasaram (Rohtas)`, State = `Bihar`.
  - **Zero-Cost Bank Verification**: Aarav enters the college society bank account details:
    - Bank: *State Bank of India (Sasaram Main Branch)*
    - Account: `XXXXXXXX4819` | IFSC: `SBIN0000178`
  - Automated Penny-Drop API transfers ₹1.00 via Razorpay Route; verifies account holder name matches society registration.
  - Zero upfront SaaS charges confirmed: Platform monetizes exclusively through 6% consumer convenience fees.

### Stage 2: 8-Step Event Studio & 1-Click Police/SDO NOC Generator
- **Route**: `apps/web-organizer/app/(events)/organizer/events/new/page.tsx`
- **Action**: Aarav completes the 8-step wizard to launch the festival and generate municipal permits.
- **Workflow Highlights**:
  - *Step 1 (Overview)*: Title: "Genesis Annual Fest 2026", Venue: "Sasaram Sports Stadium Ground".
  - *Step 2 (Multi-Ratio Studio)*: Uploads festival artwork. Client Canvas automatically crops and generates 16:9 (Desktop Hero), 3:4 (Feed Card), and 9:16 (WhatsApp Story) assets (<180KB WebP).
  - *Step 3 (Lineup)*: Adds The Folk Rock Band and DJ Kabir with performance stage timings.
  - *Step 4 (1-Click Police & SDO Compliance Engine)*:
    - Aarav enters: Expected crowd = `3,500`, Sound Operator = `Shiva Sound (Sasaram)`, Bouncer Squad = `Rohtas Tiger Security (24 Guards)`.
    - Taps `[📄 GENERATE OFFICIAL NOC APPLICATION]`.
    - Fastify uses `@react-pdf/renderer` to generate a formal, legally structured administrative clearance letter addressed to the **Sub-Divisional Magistrate (SDM), Sasaram** and **Officer-in-Charge, Sasaram Town Police Station**:
      > *"Formal application under Section 163 BNSS 2023 & Noise Pollution (Regulation) Rules 2000. Undertaking 24 private security bouncers, 10 fire extinguishers, dedicated medical ambulance, and strict 75dB sound limit compliance..."*
    - Aarav downloads and prints the stamped affidavit for instant submission.
  - *Step 5-7 (Tiers & Promoters)*: General Tier (₹199, 2,800 capacity), VIP Tier (₹499, 400 capacity), Squad rule (4+ passes = 20% OFF). Allocates 50-ticket quota to Ambassador Priya Verma.
  - *Step 8 (Publish)*: Event published. Supabase records provisioned; Upstash Redis inventory counters initialized.

### Stage 3: Pre-Event: 248-Task Operations Kanban OS
- **Route**: `apps/web-organizer/app/(events)/organizer/events/[id]/plan/page.tsx`
- **Action**: Aarav coordinates 15 committee members across 9 Departmental Workstreams (Police/NOC, Stage, Artists, Ticketing, Promoters, Security, Marketing, Power, Post-Event).
- **Execution & Critical Path Mechanics**:
  - Features 5 Kanban columns: `Pending`, `In Progress`, `Blocked`, `Review`, `Done` using `@hello-pangea/dnd`.
  - **Algorithmic Circular Readiness Dial**:
    $$\text{Readiness Score} = \left(\frac{\sum W_{\text{completed}}}{\sum W_{\text{total}}}\right) \times 100$$
    Critical path tasks (Police NOC approval: Weight 5, 250kVA Generator Backup: Weight 5) carry 5x weight of standard tasks.
  - If a critical task is flagged `BLOCKED` (e.g., "Patna Flight Delayed for Artist"), the readiness dial drops and triggers automated WhatsApp alerts to the convenor.

### Stage 4: Event Night: Live Ingress Odometer & Capacity Meter
- **Route**: `apps/web-organizer/app/(events)/organizer/events/[id]/live/page.tsx`
- **Context**: 07:15 PM, Event Night. Gates are open. 3,500 students are arriving at stadium turnstiles.
- **Action**: Aarav monitors live venue ingress velocity and security incidents.
- **Real-Time Telemetry**:
  - Stadium Occupancy Gauge: `2,842 / 3,500 Attendees Inside (81.2% Capacity)`.
  - Ingress Velocity: `48 Scans / Minute` across Gate 1, Gate 2, and Gate 3.
  - Gate Health: `Gate 1 (28 scans/min - 🟢 NORMAL)`, `Gate 2 (8 scans/min - 🟢 VIP)`.
  - BLE Mesh Diagnostic: `8 Bouncer Nodes Active • Zero Cellular Dependency`.
  - **Security Audit Feed**: Displays intercepted fraud in real-time:
    `19:42:11 - 🔴 DUPLICATE INTERCEPTED: Pass #T8-2026-9481 already scanned 14m ago at Gate 1 (Attempted at Gate 3)`.
  - Emergency Controls: One-tap `[🚨 EMERGENCY GATE LOCKDOWN]` broadcasts a freeze signal to all bouncer scanners.

### Stage 5: Post-Event: 0% Host Cost Financial Remittance
- **Route**: `apps/web-organizer/app/(finances)/organizer/finances/page.tsx`
- **Action**: 11:30 PM, Event Concluded. Aarav audits total box office revenue and executes bank remittance payout.
- **Reconciliation Balance Sheet**:
  - Gross Box Office: `₹5,24,600.00` (2,636 tickets).
  - Cash Collected via Promoters: `₹1,84,200.00` (Physical cash safely locked in organizer safe).
  - Digital Revenue in Escrow: `₹3,40,400.00` (Razorpay / UPI Gateway).
  - Deductions:
    - Platform Convenience Fee (6% paid by buyers): `-₹20,424.00`.
    - Gateway Processing Fee (1.8% + GST): `-₹7,223.30`.
    - Approved Turnkey Vendor Escrow Payouts (Stage & Bouncers): `-₹93,000.00`.
  - **Net Remittance Due to Host**: `₹2,19,752.70`.
- **Payout Trigger**:
  1. Aarav taps `[⚡ INITIATE INSTANT NEFT/IMPS REMITTANCE]`.
  2. Fastify requests SMS 2FA code sent to Aarav's verified phone.
  3. Aarav enters OTP; backend releases escrow funds via automated batch IMPS transfer.
  4. Funds hit the college society SBI bank account in 45 seconds. Official GST voucher (`SAC 9996`) generated.

---

## 3.4 Mermaid Sequence Diagram: Organizer Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Aarav as Fest Convenor (Aarav)
    participant UI as Organizer Command Center
    participant Fastify as Fastify Backend API
    participant DB as Supabase PostgreSQL 17
    participant PDF as @react-pdf Engine
    participant Bank as Banking Switch (IMPS)
    actor SDM as Sasaram SDM / Town Police

    Note over Aarav,SDM: Pre-Event Phase: Event Studio & Police NOC Generation
    Aarav->>UI: Completes 8-Step Event Wizard (/organizer/events/new)
    Aarav->>UI: Clicks "Generate Police NOC Application"
    UI->>Fastify: POST /api/v1/organizer/compliance/generate-noc-pdf
    Fastify->>PDF: Render official legal affidavit (BNSS 2023 crowd SOPs)
    PDF-->>Fastify: Binary PDF buffer (2.1 MB)
    Fastify->>DB: INSERT INTO noc_clearances (status='DRAFT_GENERATED')
    Fastify-->>UI: Downloadable PDF: Sasaram_SDM_NOC_Genesis_2026.pdf
    Aarav->>SDM: Submits stamped affidavit; receives police clearance seal

    Note over Aarav,UI: Operational Phase: 248-Task Kanban OS & Live Event Night
    Aarav->>UI: Updates Kanban tasks across 9 workstreams (/plan)
    UI->>DB: PATCH /tasks/:id (Algorithmic Readiness recalculates to 94%)
    
    Note over Aarav,UI: Event Night: Ingress Odometer (/live)
    UI->>UI: Subscribes to /ws/v1/events/:id/ingress-odometer
    UI-->>Aarav: Displays 2,842/3,500 inside (48 scans/min) + Fraud feed

    Note over Aarav,Bank: Post-Event Phase: Financial Settlement (/finances)
    Aarav->>UI: Audits Net Remittance: ₹2,19,752.70
    Aarav->>UI: Clicks [⚡ INITIATE INSTANT IMPS REMITTANCE]
    UI->>Fastify: POST /api/v1/organizer/finances/request-payout (with 2FA OTP)
    Fastify->>DB: Check double-entry escrow balances (lock transfer)
    Fastify->>Bank: Dispatch IMPS wire to SBI A/C #...4819 (₹2,19,752.70)
    Bank-->>Fastify: Transaction Success: UTR #SBIN-8491028
    Fastify->>DB: UPDATE payout_records SET status='COMPLETED'
    Fastify-->>UI: Remittance Success Voucher (0% Host Cost Verified)
```

---

## 3.5 Data Ingress / Egress & Ledger State

- **Supabase PostgreSQL Schema Mutations**:
  - `organizations`: Created with `bank_account_number_enc`, `bank_ifsc_code = 'SBIN0000178'`, `settlement_verification_status = 'VERIFIED'`.
  - `events`: Row created with `status = 'PUBLISHED'`, coordinates set to Sasaram Sports Complex (`POINT(84.0322, 24.9528)`).
  - `noc_clearances`: Tracks municipal clearance states (`DRAFT_GENERATED`, `SUBMITTED`, `APPROVED`).
  - `project_tasks`: 248 task rows tracking workstreams, severities, and critical-path weights.
  - `payout_records`: Records final bank remittance with reference UTR number.

---

## 3.6 Edge Cases, Failures & Recovery Paths

1. **Police Surprise Inspection on Event Night**:
   - *Failure*: Town Police Inspector arrives at Gate 1 demanding proof of sound limit and bouncer deployment compliance.
   - *Recovery*: Aarav opens `/organizer/events/[id]/plan`, taps `[📜 View Police NOC]`. The app displays the certified digital PDF affidavit stamped by the SDM office along with the live decibel log and bouncer duty roster.
2. **Bank Payout Switch Failure**:
   - *Failure*: State Bank of India IMPS gateway returns `HTTP 504 Gateway Timeout` during remittance.
   - *Recovery*: The transaction transitions to `PROCESSING`. Fastify enqueues an Upstash QStash cron polling job (`/api/v1/finances/poll-imps`). The ledger holds funds in escrow without double-debiting until UTR confirmation is received.

---

## 3.7 Exit State & Success Artifact

- **Exit State**: Event executed with 0 safety incidents; box office settled; ₹2,19,752.70 deposited to host bank account.
- **Success Artifacts**:
  - Stamped Police & SDM NOC Certificate (`NOC-ROH-2026-0891.pdf`).
  - Automated Bank Wire Remittance Voucher (`UTR-SBIN-8491028`).
  - Master Ingress Security Audit Report detailing all 3,500 admissions.

---

# 🛡️ 4. The Gate Bouncer & Accreditator Journey

## 4.1 Persona Card & Ground Context

```
+----------------------------------------------------------------------------------------------------+
| PERSONA P-04: THE GATE BOUNCER & ACCREDITATOR                                                      |
+----------------------------------------------------------------------------------------------------+
| Name: Suraj Yadav                       | Age: 26 Years Old                                        |
| Primary Occupation:                     | Senior Bouncer Lead, Rohtas Tiger Security Squad         |
| Assignment:                             | Gate 1 North Turnstile (Main Stadium General Ingress)     |
| Primary Hardware:                       | Samsung Galaxy M14 5G (Company issued, rugged bumper case)|
| Battery Level at Start:                 | 92% (Must survive 6 hours without charging)               |
| Network Environment:                    | 0 kbps Total Cellular Blackout (Mass stadium gathering)  |
| Operating Conditions:                   | Pitch black, noisy (95dB music), pushing crowds           |
| Core Psychology:                        | Fast, decisive, cannot read small text; relies on sensory|
| Key Objective:                          | Scan 3,500 attendees in <150ms per scan; zero gate stalls |
+----------------------------------------------------------------------------------------------------+
```

- **Environmental Reality**: Suraj stands at a narrow metal turnstile with hundreds of excited college students pushing behind the barricades. Cellular networks are dead. If his scanning app lags or requires an internet connection, queues spill onto the GT Road bypass, creating a stampede risk. Suraj cannot stop to read text; he needs **full-screen color strobes (Green/Red/Amber/Blue)**, loud audio chimes, and tactile vibrations.

---

## 4.2 Trigger & Preconditions

- **Trigger**: Gates officially open at 04:00 PM; Bouncer squad takes their turnstile stations.
- **Preconditions**:
  - Scanner app installed (`apps/mobile-scanner` Flutter Android APK).
  - 4-digit daily gate access PIN provided by Organizer Aarav (`8491`).
  - Bluetooth Low Energy (BLE) and Location permissions granted on phone.
  - Offline encrypted ticket manifest downloaded over Wi-Fi before stadium deployment.

---

## 4.3 Step-by-Step Flow Stages

### Stage 1: Bouncer PIN Login & Gate Assignment
- **Route**: `apps/mobile-scanner/lib/views/login_gate_selection_view.dart` (`/scanner/login`)
- **Action**: Suraj opens the app. The screen presents an oversized numeric keypad with 72px buttons.
- **System Mutation**:
  - Suraj enters `8491`. System validates against local encrypted database `bouncer_credentials` in $<10\text{ms}$.
  - Selects his post: `[● GATE 1: MAIN STADIUM TURNSTILES]`.
  - Device locks into Gate 1 configuration (authorizes General Student passes; flags VIP passes for redirection).

### Stage 2: Pre-Event Manifest Caching & BLE Mesh Initialization
- **Route**: `apps/mobile-scanner/lib/views/sync_mesh_diagnostic_view.dart` (`/scanner/sync`)
- **Action**: At 03:45 PM while in the organizer control room Wi-Fi, Suraj initializes the local manifest.
- **System Mutation**:
  1. The app downloads the AES-256 encrypted SQLite manifest (<3MB for 3,500 attendees) in 2.8 seconds.
  2. Unlocks the local SQLite Cipher database with the event's master public key.
  3. **P2P BLE Mesh Initialization**: The app activates Google Nearby Connections (`Strategy.P2P_CLUSTER`).
  4. Discovers peer bouncer devices within an 80m radio radius:
     - `BNC-02 (Gate 1 Turnstile 2 - RSSI: -42dBm)`
     - `BNC-03 (Gate 2 VIP South - RSSI: -58dBm)`
     - `BNC-04 (Gate 3 East Field - RSSI: -71dBm)`
  5. The BLE mesh establishes a decentralized gossip cluster. Suraj tests inter-node latency: 42ms ping.

### Stage 3: Low-Light Ingress Viewfinder Scanning
- **Route**: `apps/mobile-scanner/lib/views/viewfinder_scanner_view.dart` (`/scanner/viewfinder`)
- **Action**: Suraj steps into the dark turnstile. Attendees present their mobile screens.
- **System Mutation**:
  1. High-contrast night UI activates. Suraj taps the floating torch toggle `[🔦]` to illuminate attendee screens.
  2. The Google ML Kit barcode scanner stream analyzes 60 frames/sec at 1280x720 resolution.
  3. Attendee Rahul presents his dynamic 15s rotating TOTP QR pass.
  4. The camera acquires the QR code, extracts `{ serial: "T8-2026-9481", totp: "9a7f4b" }`, and queries local SQLite:
     `SELECT totp_secret_seed, scan_status, tier_name FROM tickets WHERE ticket_serial = 'T8-2026-9481'`
  5. Local cryptographic engine verifies HMAC-SHA1 hash in **12ms**. Total end-to-end scan latency: **118ms**.

### Stage 4: Multi-State Sensory HUD Feedback Screen
- **Route**: `apps/mobile-scanner/lib/views/scan_feedback_modal_view.dart` (`/scanner/result`)
- **Sensory Output Matrix**:

```
====================================================================================================
                        BOUNCER SENSORY HUD AUDIT MATRIX
====================================================================================================
🟢 STATE 1: VALID TICKET (ACCESS GRANTED)
Visual:  Full-Screen Electric Mint Strobe (#00FFA3) + Giant Checkmark + "RAHUL KUMAR - GENERAL"
Audio:   High-frequency double chime (♫ Ding-Ding!) penetrating 95dB background music
Haptic:  Single crisp 50ms tactile motor pulse
Action:  Bouncer taps Rahul's shoulder; Rahul passes through turnstile

🔴 STATE 2: DUPLICATE SCAN / FRAUD ATTEMPT (HALT ATTENDEE!)
Visual:  Full-Screen Neon Crimson Strobe (#FF3366) + Skull Icon + "ALREADY SCANNED 14m AGO AT GATE 1"
Audio:   Loud, dissonant klaxon buzz (🚨 BZZZZT!)
Haptic:  3x Heavy continuous long vibrations (250ms each)
Action:  Bouncer physically halts attendee; turns phone to show proof of prior entry

🟡 STATE 3: WRONG GATE REDIRECTION
Visual:  Full-Screen Cyber Amber Strobe (#FFB800) + Flashing Arrow + "REDIRECT TO GATE 2 (VIP)"
Audio:   Two medium warning beeps
Haptic:  Double pulse vibration
Action:  Bouncer directs attendee to South VIP gate

🔵 STATE 4: CREDENTIAL PAIRING REQUIRED
Visual:  Full-Screen Electric Blue (#00A3FF) + "VIP PASS: PAIR WRISTBAND"
Action:  Switches automatically to Wristband Pairing View
====================================================================================================
```

### Stage 5: 0.5s Serialized Wristband Fast-Pairing
- **Route**: `apps/mobile-scanner/lib/views/wristband_pairing_view.dart` (`/scanner/wristband`)
- **Context**: VIP Attendee Sneha Kumari arrives with a VIP Lounge Pass.
- **Action**: Bouncer Suraj binds a physical Tyvek RFID wristband to her digital ticket in 0.5s.
- **Execution Protocol**:
  1. Sneha's VIP pass triggers the Blue State.
  2. Suraj grabs a physical holographic Tyvek wristband from the dispenser box.
  3. Holds the wristband's NTAG213 NFC chip against the phone's back (or scans the 1D Code 128 barcode).
  4. Scanner reads UID `04:A2:8F:12:90:61` / Serial `#TYV-90412`.
  5. Local SQLite updates:
     `UPDATE tickets SET wristband_serial = 'TYV-90412', scan_status = 'SCANNED' WHERE ticket_serial = 'T8-2026-1030'`
  6. Sneha puts on the wristband. For the rest of the night, she enters VIP areas by simply tapping her wristband.

### Stage 6: Zero-Network BLE Gossip Mesh Propagation
- **Protocol**: Decentralized P2P Gossip Broadcast.
- **Action**: The moment Suraj’s scanner marks Ticket `#T8-2026-9481` as scanned:
  1. Device writes a tombstone record into local SQLite `scanned_passes`.
  2. Emits a 16-byte compact binary gossip packet over BLE:
     ```
     [0x01 (Type)] [0x54, 0x38... (8-Byte Serial)] [0x01 (GateID)] [0x67, 0x2A... (4-Byte Epoch)] [2-Byte CRC]
     ```
  3. Peer bouncers at Gate 2 and Gate 3 ingest this packet over Google Nearby Connections within **<150ms**.
  4. If Rahul’s friend attempts to scan the same pass at Gate 3 four seconds later, Gate 3 scanner immediately fires the **Crimson Duplicate Strobe**, displaying:
     `"Pass already scanned at Gate 1 Turnstile by Bouncer Suraj (4 seconds ago)"`.
  5. Zero internet required. Complete anti-replay security enforced over radio mesh.

---

## 4.4 Mermaid Sequence Diagram: Gate Scanner & BLE Mesh Gossip

```mermaid
sequenceDiagram
    autonumber
    actor Attendee as Rahul (Attendee)
    actor Suraj as Bouncer Suraj (Gate 1)
    participant BNC1 as Scanner Phone (BNC-01 Gate 1)
    participant LocalDB1 as Local SQLite Cipher (BNC-01)
    participant BLE as P2P BLE Mesh (Nearby Connections)
    participant BNC3 as Scanner Phone (BNC-03 Gate 3)
    participant LocalDB3 as Local SQLite Cipher (BNC-03)
    actor Imposter as Friend with Screenshot (Gate 3)

    Note over Suraj,LocalDB1: Stage 3: Low-Light Scanning at Gate 1 Turnstile
    Attendee->>Suraj: Presents 15s rotating TOTP QR
    Suraj->>BNC1: Viewfinder detects QR (ML Kit)
    BNC1->>LocalDB1: SELECT * FROM tickets WHERE serial='T8-2026-9481'
    LocalDB1-->>BNC1: Secret Seed & Status='VALID'
    BNC1->>BNC1: Compute TOTP hash match (<12ms)
    BNC1->>LocalDB1: UPDATE tickets SET status='SCANNED', scanned_at=NOW()
    
    par Ingress Feedback & Mesh Propagation
        BNC1-->>Suraj: 🟢 FULL-SCREEN GREEN STROBE (#00FFA3) + Chime + 50ms Buzz
        Suraj-->>Attendee: Admits attendee through turnstile
    and
        BNC1->>BLE: Broadcast 16-Byte Gossip Packet (Tombstone #T8-2026-9481)
        BLE->>BNC3: Mesh Delivery (<150ms over 80m BLE Radio)
        BNC3->>LocalDB3: UPDATE tickets SET status='SCANNED', gate='Gate 1'
    end

    Note over Imposter,BNC3: 15 Seconds Later: Fraudulent Ingress Attempt at Gate 3
    Imposter->>BNC3: Presents forwarded screenshot of Rahul's ticket
    BNC3->>LocalDB3: SELECT * FROM tickets WHERE serial='T8-2026-9481'
    LocalDB3-->>BNC3: Record Found: Status='SCANNED' at Gate 1 (15s ago)
    BNC3-->>BNC3: 🔴 FULL-SCREEN CRIMSON STROBE (#FF3366) + Siren + Heavy Vibrations
    BNC3-->>Imposter: Displays: "REJECTED: Already scanned at Gate 1 Turnstile!"
```

---

## 4.5 Data Ingress / Egress & Ledger State

- **Local SQLite Cipher Schema (`tick8s_manifest.db`)**:
  ```sql
  CREATE TABLE tickets (
      ticket_serial VARCHAR(32) PRIMARY KEY,
      totp_secret_seed VARCHAR(64) NOT NULL,
      attendee_name VARCHAR(64),
      tier_name VARCHAR(32),
      allowed_gate VARCHAR(16),
      scan_status VARCHAR(16) DEFAULT 'VALID',
      scanned_timestamp INTEGER,
      scanned_by_bouncer VARCHAR(32),
      wristband_serial VARCHAR(32)
  );
  ```
- **BLE Gossip Packet Structure (16 Bytes)**:
  - Byte 0: Packet Header (`0xAA = SCAN_TOMBSTONE`).
  - Bytes 1-8: Ticket Serial Hash (UInt64).
  - Byte 9: Gate ID (`0x01` = Gate 1, `0x02` = Gate 2).
  - Bytes 10-13: Unix Scan Timestamp (UInt32).
  - Bytes 14-15: CRC-16 Checksum.
- **Cloud Ingress Sync**: When bouncer devices reconnect to mobile data/Wi-Fi post-event, the app executes `POST /api/v1/gate/sync-scans`, batch-inserting all local scan logs into Supabase `scan_logs`.

---

## 4.6 Edge Cases, Failures & Recovery Paths

1. **Attendee Phone Screen Badly Cracked**:
   - *Failure*: Rahul’s phone screen is shattered; camera cannot read distorted QR matrix.
   - *Recovery*: Suraj taps `[🔍 MANUAL SEARCH]`. Enters Rahul’s 10-digit mobile number or college roll number (`RES-2026-8812`). Local SQLite retrieves the record; Suraj inspects Rahul’s physical student ID card and taps `[MANUAL ENTRY OVERRIDE]`.
2. **Scanner Phone Drops and Breaks at Turnstile**:
   - *Failure*: Suraj accidentally drops his Samsung M14 on the concrete pavement; screen shatters.
   - *Recovery*: Lead Bouncer hands Suraj a backup phone. Suraj enters his PIN `8491` and selects `Gate 1`. The backup device connects to the BLE mesh; peer devices sync the latest manifest tombstones via anti-entropy reconciliation in $<5\text{ seconds}$.
3. **BLE Mesh Radio Interference**:
   - *Failure*: Heavy metal structures attenuate BLE signals between Gate 1 and Gate 3.
   - *Recovery*: Roaming supervisor bouncer walking between gates acts as a "data mule", picking up gossip packets at Gate 1 and broadcasting them to Gate 3 upon arrival.

---

## 4.7 Exit State & Success Artifact

- **Exit State**: 3,500 attendees processed; 0 false entries admitted; turnstiles cleared.
- **Success Artifacts**:
  - Encrypted SQLite database holding complete timestamped scan records.
  - Zero duplicate admissions permitted across stadium perimeter.
  - Automated ingress log successfully synced to Supabase `scan_logs`.

---

# 🤝 5. The Corporate Sponsor & Brand Partner Journey

## 5.1 Persona Card & Ground Context

```
+----------------------------------------------------------------------------------------------------+
| PERSONA P-05: THE CORPORATE SPONSOR & BRAND PARTNER                                                |
+----------------------------------------------------------------------------------------------------+
| Name: Vikram Singh                      | Age: 34 Years Old                                        |
| Primary Occupation:                     | Regional Marketing Head, Apex Institute of Technology     |
| Business Focus:                         | EdTech & Higher Education Admissions across Bihar        |
| Hardware & Environment:                 | M3 MacBook Pro + iPad Air (High-speed office & 5G)        |
| Sponsorship Investment:                 | ₹50,000.00 (Exhibition Stall & Stage Title Partner)       |
| Primary Motivation:                     | Acquire verified student leads for engineering admissions|
| Ground Physical Frictions:              | Unverified attendance numbers; paper lead forms getting lost|
+----------------------------------------------------------------------------------------------------+
```

- **Environmental Reality**: Corporate sponsors in Tier-2/3 cities are accustomed to event organizers making wild promises ("10,000 students will attend!") without any proof. Physical banners are often forgotten, and booth visitors scribble fake phone numbers on paper clipboard pads. Vikram demands **provable digital asset placement**, **10 VIP executive credentials**, and a **high-throughput digital badge scanner** to capture verified student leads.

---

## 5.2 Trigger & Preconditions

- **Trigger**: Vikram receives Genesis Fest sponsorship prospectus via email and WhatsApp.
- **Preconditions**:
  - Access to corporate debit/credit card or net banking for sponsorship payment.
  - High-resolution brand vector logos (SVG) and 4K video teaser assets.
  - Corporate access link provided by Organizer Aarav.

---

## 5.3 Step-by-Step Flow Stages

```
====================================================================================================
                        SPONSOR PARTNERSHIP & ROI LIFECYCLE
====================================================================================================
  [Stage 1: Tier Selection] ──> [Stage 2: Asset Studio] ──> [Stage 3: VIP Passes]
  Selects ₹50k Stall Tier       Uploads SVGs & 4K Video     10 Passes to Directors
  Reviews Deliverable Matrix    Approved in Kanban Board    Dispatched via WhatsApp
             │                             │                           │
             └─────────────────────────────┼───────────────────────────┘
                                           ▼
                       [Stage 4: On-Ground Booth Lead Capture]
                       - Sponsor Reps use PWA Scanner at Stall
                       - Scans Student Passes with Consent
                       - Captures Verified Batch, Roll No, Phone
                                           │
                                           ▼
                       [Stage 5: Post-Event ROI & Audit Report]
                       - Provable 5,000 Ticket Logo Impressions
                       - 450 Verified Student Inquiries Exported
                       - Stage LED Wall Video Proof Certificate
====================================================================================================
```

### Stage 1: Sponsor Tier Selection & Contract
- **Route**: `apps/web-organizer/app/(marketplace)/organizer/marketplace/page.tsx`
- **Action**: Vikram reviews sponsorship tiers on the Tick8's partner portal.
- **Contractual Deliverable Matrix**:
  - **Exhibition Stall Tier (₹50,000.00)**:
    - 20x10 ft physical exhibition booth in main stadium concourse.
    - Official brand logo injected onto 3,500 digital ticket passes.
    - 30-second video trailer played on main stage 24x12ft LED wall between band sets.
    - 10 Complimentary VIP Backstage passes with RFID wristbands.
    - Digital Lead Capture Scanner capability enabled for booth staff.
- Vikram clicks `[⚡ RESERVE SPONSOR TIER]` and completes bank transfer via Razorpay.

### Stage 2: Brand Asset Upload & Approval Studio
- **Route**: `apps/web-organizer/app/(events)/organizer/events/[id]/sponsors/page.tsx`
- **Action**: Vikram uploads marketing creative assets.
- **System Mutation**:
  - Uploads vector SVG logo (`apex_logo_transparent.svg`).
  - Uploads 4K video teaser (`apex_admissions_2027.mp4`).
  - System automatically sanitizes SVG files (prevents script injection) and optimizes logo for dark obsidian backgrounds.
  - Organizer Aarav receives a notification in the **Kanban Sponsor Workstream**:
    `Task #SPO-04: Review Apex Institute Brand Assets`.
  - Aarav approves assets; the logo is instantly mapped to all digital pass canvases in `apps/web-consumer`.

### Stage 3: VIP Executive Credential Allocation
- **Route**: `apps/web-organizer/app/(events)/organizer/events/[id]/sponsors/credentials/page.tsx`
- **Action**: Vikram allocates his 10 complimentary VIP passes to college directors and senior faculty.
- **System Mutation**:
  - Enters names and mobile numbers of 10 executives.
  - Fastify provisions 10 complimentary VIP tickets (`amount_paid = 0.00`, `tier = 'VIP_GUEST'`).
  - Dispatches personalized WhatsApp VIP invites with direct gate directions to South VIP Gate 2.

### Stage 4: On-Ground Stall Lead Capture
- **Context**: Stadium concourse exhibition booth, 05:30 PM. Hundreds of students visit the Apex Institute stall.
- **Action**: Booth reps capture prospective student leads digitally in $<2\text{ seconds}$.
- **Execution Protocol**:
  1. Student Rahul visits the stall to inquire about B.Tech scholarships.
  2. Booth representative opens the Tick8's **Sponsor Lead Scanner** on their phone.
  3. Rahul presents his Tick8's digital pass.
  4. Rep scans the pass:
     - Screen prompts Rahul: *"Share verified contact details with Apex Institute for scholarship counseling? [ALLOW] / [DECLINE]"*.
     - Rahul taps `[ALLOW]`.
  5. The scanner captures: `Name: Rahul Kumar`, `Phone: +91 98765 43210`, `College: Resonance Sasaram`, `Target: NEET/B.Tech`.
  6. Lead record appended to `attendee_leads` table in Supabase. Works 100% offline via local IndexedDB caching if booth has poor network.

### Stage 5: Post-Event ROI & Fulfillment Audit
- **Route**: `apps/web-organizer/app/(events)/organizer/events/[id]/sponsors/roi/page.tsx`
- **Action**: Vikram logs in the morning after the festival to review marketing return on investment.
- **Automated Impact Report**:
  - Total Digital Ticket Impressions: `3,500 Passes (100% Placement Verified)`.
  - Main Stage LED Wall Teaser Plays: `6 Broadcasts Verified (Log timestamps recorded)`.
  - Booth Footfall & Leads Captured: `482 Verified Student Inquiries`.
  - Downloadable Lead Ledger: 1-click export of full student contact list to CSV for admissions team follow-up.
  - Official Certificate of Partnership signed by Convener Aarav Sharma.

---

## 5.4 Mermaid Sequence Diagram: Sponsor Ecosystem Flow

```mermaid
sequenceDiagram
    autonumber
    actor Vikram as Corporate Sponsor (Vikram)
    participant UI as Sponsor Management Portal
    participant API as Fastify Backend API
    participant Storage as Supabase Storage CDN
    participant DB as Supabase PostgreSQL 17
    actor Student as Student Attendee (Rahul)
    actor Rep as Booth Representative

    Vikram->>UI: Selects Exhibition Stall Tier (₹50,000)
    UI->>API: POST /api/v1/sponsors/contract/book
    API->>DB: INSERT INTO sponsors & sponsor_deliverables
    Vikram->>UI: Uploads SVG Vector Logo & 4K Teaser Video
    UI->>Storage: Direct multipart upload (sponsor-assets/apex_logo.svg)
    UI->>API: PATCH /api/v1/sponsors/deliverables/assets
    API->>DB: UPDATE sponsor_deliverables SET status='PENDING_REVIEW'
    
    Note over Vikram,UI: Organizer Approves Creative in Kanban OS
    API->>DB: Injects sponsor logo into digital ticket canvas template

    Note over Student,Rep: Event Day: On-Ground Stall Lead Capture
    Student->>Rep: Visits stall; inquires about B.Tech scholarships
    Rep->>Rep: Opens Sponsor Lead Scanner PWA
    Rep->>Student: Scans Student's Digital Pass QR
    Student->>Student: Confirms Consent prompt on phone [ALLOW]
    Rep->>DB: INSERT INTO attendee_leads (student_id, sponsor_id, phone, batch)
    Rep-->>Student: Instant WhatsApp brochure dispatched

    Note over Vikram,UI: Post-Event Phase: Automated ROI Audit
    Vikram->>UI: Opens Post-Event ROI Dashboard
    UI->>API: GET /api/v1/sponsors/roi-summary
    API->>DB: Aggregates total ticket views (3,500) & booth scans (482)
    API-->>UI: Full ROI Analytics + CSV Lead Export
    Vikram->>UI: Downloads verified student lead CSV (482 contacts)
```

---

## 5.5 Data Ingress / Egress & Ledger State

- **Supabase PostgreSQL Schema Mutations**:
  - `sponsors`: `INSERT (id, org_id, company_name='Apex Institute', tier='EXHIBITION_STALL', amount_paid=50000.00, contract_status='CONFIRMED')`.
  - `sponsor_deliverables`: 4 rows tracking ticket logo placement, LED wall video, booth space, and lead capture.
  - `attendee_leads`: Rows inserted per booth scan with `attendee_id`, `sponsor_id`, `phone_number`, `coaching_batch`, `consent_granted=TRUE`.
- **Supabase Storage**:
  - Bucket: `sponsor-assets/apex-institute/` storing WebP/SVG vector assets.

---

## 5.6 Edge Cases, Failures & Recovery Paths

1. **Student Declines Lead Consent**:
   - *Failure*: An attendee visits the stall for free merchandise but refuses to share their phone number.
   - *Recovery*: The scanner interface provides an `[ANONYMOUS INQUIRY]` option, recording demographic data (e.g., "12th Standard - Math Stream") without storing personal phone numbers or names, preserving student privacy.
2. **Zero Mobile Internet at Concourse Booth**:
   - *Failure*: The concourse tent experiences RF congestion.
   - *Recovery*: The Sponsor Lead Scanner PWA caches lead records locally in IndexedDB `sponsor_leads`. A persistent floating badge shows `[42 Leads Queued for Sync]`. Records upload automatically when Wi-Fi returns.

---

## 5.7 Exit State & Success Artifact

- **Exit State**: Partnership fulfilled; deliverables signed off; sponsor satisfied.
- **Success Artifacts**:
  - CSV database containing 482 verified, consent-backed student admissions leads.
  - Automated Post-Event ROI Report with verifiable attendance timestamps.
  - Stamped fulfillment receipt confirming full escrow disbursement to organizer.

---

# 🔊 6. The Production Vendor / Contractor Journey

## 6.1 Persona Card & Ground Context

```
+----------------------------------------------------------------------------------------------------+
| PERSONA P-06: THE PRODUCTION VENDOR / CONTRACTOR                                                   |
+----------------------------------------------------------------------------------------------------+
| Name: Mahendra Yadav                    | Age: 45 Years Old                                        |
| Primary Occupation:                     | Proprietor, Shiva Sound & Stage Services, Sasaram        |
| Equipment Deployed:                     | JBL V20 Line Array, 24x12ft P3 LED Wall, 250kVA Generator|
| Total Contract Value:                   | ₹65,000.00                                               |
| Primary Communication:                  | Voice Calls & WhatsApp (Limited English proficiency)     |
| Payment Security Anxiety:               | Extreme (Fears college students defaulting on payment)   |
| Ground Physical Frictions:              | Unstable ground voltage, electrical load balancing       |
+----------------------------------------------------------------------------------------------------+
```

- **Environmental Reality**: Mahendra has been burned by college fest committees in the past: student organizers promised payment after ticket sales, but vanished once the event ended, leaving him to cover diesel and crew labor out of pocket. Mahendra refuses to unload his sound truck without a **guaranteed milestone escrow agreement**. He needs transparent payment milestones tied to objective physical checkoffs (Booking, Soundcheck, Handover).

---

## 6.2 Trigger & Preconditions

- **Trigger**: Organizer Aarav requests a turnkey stage and sound package via the Tick8's Marketplace.
- **Preconditions**:
  - Vendor profile registered in `marketplace_vendors`.
  - Bank account details (Bank of Baroda Sasaram) verified on Tick8's.
  - Organizer deposits ₹65,000 into Tick8's milestone escrow.

---

## 6.3 Step-by-Step Flow Stages

### Stage 1: Vendor Milestone Agreement & Booking Escrow
- **Route**: `apps/web-organizer/app/(marketplace)/organizer/marketplace/page.tsx`
- **Action**: Mahendra and Aarav formalize a 3-part milestone contract.
- **Milestone Escrow Schedule**:
  - **Milestone 1 (30% Booking Advance - ₹19,500.00)**: Released immediately upon contract signing to cover equipment transport and generator diesel.
  - **Milestone 2 (40% Sound-Check Complete - ₹26,000.00)**: Released on event morning once the line array is rigged, generator load is verified, and soundcheck passes.
  - **Milestone 3 (30% Post-Event Handover - ₹19,500.00)**: Released at 11:30 PM after stage equipment is packed with zero damage.
- Fastify backend moves ₹65,000 from event box office escrow into `vendor_escrow_orders` account.
- **Milestone 1 Instant Wire**: System immediately releases ₹19,500 to Mahendra's bank account. Mahendra receives instant WhatsApp confirmation and dispatches the sound truck.

### Stage 2: Technical Safety & Sound-Check Walkthrough
- **Context**: Stadium grounds, 11:00 AM on event day. Mahendra's crew has erected the 40x30ft truss and rigged the JBL line array.
- **Action**: Joint technical safety inspection with Organizer Aarav.
- **Safety Protocol Checklist**:
  1. *Generator Power Load Test*: 250kVA generator tested at 80% load; stable 230V/50Hz output confirmed.
  2. *Fire Extinguisher Positioning*: 4 ABC dry powder extinguishers placed behind sound console and generator truck.
  3. *Truss Wind Bracing*: Steel cable guy-wires anchored to concrete stadium footings.
  4. *Decibel Calibration*: System tuned with sound limiter to cap maximum venue SPL at 75dB (Police NOC requirement).
- Aarav and Mahendra complete the walkthrough. Aarav opens the Tick8's organizer app and taps `[✅ VERIFY SOUNDCHECK MILESTONE]`.

### Stage 3: Automated Milestone Escrow Release
- **Action**: System automatically triggers Milestone 2 payment.
- **System Mutation**:
  1. Fastify backend evaluates double-entry escrow ledger.
  2. Debits `vendor_escrow_account` (-₹26,000.00).
  3. Credits `vendor_payable_account` (+₹26,000.00).
  4. Triggers automated IMPS payout to Mahendra's Bank of Baroda account via Razorpay Route.
  5. In 15 seconds, Mahendra's phone receives an SMS from his bank: `Credited with ₹26,000.00 via IMPS`.
  6. Mahendra proceeds with final soundcheck with complete peace of mind.
  7. At 11:30 PM post-concert, Aarav verifies equipment handover; system releases Milestone 3 (₹19,500.00). Full contract settled with zero payment friction.

---

## 6.4 Mermaid Sequence Diagram: Vendor Escrow Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Mahendra as Sound Vendor (Mahendra)
    actor Aarav as Fest Convenor (Aarav)
    participant UI as Organizer Command Center
    participant API as Fastify Backend API
    participant DB as Supabase PostgreSQL 17
    participant Bank as Razorpay / Banking Switch

    Note over Mahendra,Aarav: Phase 1: Contract Signing & Advance Release
    Aarav->>UI: Selects Shiva Sound Package (₹65,000)
    UI->>API: POST /api/v1/organizer/marketplace/bookings/initiate
    API->>DB: Lock ₹65,000 in vendor_escrow_orders
    API->>Bank: Dispatch 30% Advance (₹19,500) via IMPS
    Bank-->>Mahendra: SMS: ₹19,500 Credited (Milestone 1 Settled)
    Mahendra->>Mahendra: Dispatches sound crew and diesel truck

    Note over Mahendra,Aarav: Phase 2: Event Morning Safety & Soundcheck Walkthrough
    Mahendra->>Aarav: Rigs line array, verifies 250kVA generator & 75dB limiter
    Aarav->>UI: Opens /organizer/events/[id]/plan (Stage Workstream)
    Aarav->>UI: Marks "Stage Soundcheck Verified" as COMPLETED
    UI->>API: POST /api/v1/organizer/marketplace/escrow/release-milestone
    API->>DB: Deduct escrow; record double-entry transfer
    API->>Bank: Dispatch 40% Milestone 2 (₹26,000) via IMPS
    Bank-->>Mahendra: SMS: ₹26,000 Credited (Milestone 2 Settled)

    Note over Mahendra,Aarav: Phase 3: Post-Event Teardown & Final Handover
    Mahendra->>Aarav: Concert ends; packs stage equipment with zero damage
    Aarav->>UI: Clicks [CONFIRM FINAL HANDOVER & CLOSE ESCROW]
    UI->>API: POST /api/v1/organizer/marketplace/escrow/final-handover
    API->>Bank: Dispatch 30% Final Balance (₹19,500) via IMPS
    Bank-->>Mahendra: SMS: ₹19,500 Credited (Full Contract Settled: ₹65,000)
    DB->>DB: UPDATE marketplace_vendors SET completed_gigs = completed_gigs + 1
```

---

## 6.5 Data Ingress / Egress & Ledger State

- **Supabase PostgreSQL Schema Mutations**:
  - `marketplace_vendors`: Profile record with `verified_by_tick8s = TRUE`, `rating = 4.9`.
  - `vendor_escrow_orders`: Tracks total amount (`65000.00`), current milestone (`3/3`), status (`COMPLETED`).
  - `financial_transfers`: 3 distinct immutable ledger debit/credit entries for ₹19,500, ₹26,000, and ₹19,500.

---

## 6.6 Edge Cases, Failures & Recovery Paths

1. **Equipment Breakdown / Generator Failure During Event**:
   - *Failure*: Generator trips mid-fest; stage goes dark for 45 minutes.
   - *Recovery*: Aarav flags a quality dispute in the app before Milestone 3 release. Fastify holds the final ₹19,500 in escrow. The system prompts both parties to agree on a fuel penalty deduction (e.g., -₹5,000) before releasing remaining funds.
2. **Rain / Force Majeure Postponement**:
   - *Failure*: Heavy unseasonal thunderstorm forces festival postponement by 24 hours.
   - *Recovery*: Digital contract enforces standard force-majeure clause: Milestone 1 advance is non-refundable (covers vendor transport/fuel); equipment remains staged on site with generator idle allowance.

---

## 6.7 Exit State & Success Artifact

- **Exit State**: Sound contract 100% fulfilled; all 3 milestones paid out; vendor review submitted.
- **Success Artifacts**:
  - Digital Certificate of Operational Completion (`VEND-COMPLETION-SHIVA-01.pdf`).
  - Automated GST Tax Invoice generated with SAC code `9987` (Stage rental services).
  - 5-Star verified review awarded to Shiva Sound Services on Tick8's Marketplace.

---

# 🔄 7. Cross-Persona State Convergence Matrix

Every transaction executed by one persona triggers real-time mutations across the other five actors. The following matrix illustrates how Tick8’s ensures absolute data convergence across physical and digital boundaries:

```
========================================================================================================================
                                     CROSS-PERSONA REAL-TIME STATE CONVERGENCE MATRIX
========================================================================================================================
TRIGGER ACTION                   CONSUMER (P-01)     PROMOTER (P-02)     ORGANIZER (P-03)    BOUNCER (P-04)      SPONSOR (P-05)      VENDOR (P-06)
------------------------------------------------------------------------------------------------------------------------
P-01: Rahul Books Squad Pass     Receives 4 passes   N/A (or commissions Box office revenue  Adds 4 passes to    Adds 4 impressions  Escrow balance
via WhatsApp Split-Pay           in IndexedDB Vault  credited if tagged) increases (+₹675)   gate manifest       to sponsor logo     secures budget

P-02: Priya Sells ₹199 Pass      Ankit receives pass Float increases     Receives live cash  Adds ticket hash    Updates ticket      N/A
for Cash at Coaching Canteen     via WhatsApp bot    (₹6,766 -> ₹6,965)  audit telemetry     to local manifest   sponsor count

P-02: Priya Settles Cash with    N/A                 Float resets to     Host safe balance   N/A                 N/A                 N/A
Aarav (Handshake OTP)                                ₹0.00; quota opens  credited (+₹6,269)

P-03: Aarav Marks Stage          N/A                 N/A                 Readiness Score     N/A                 N/A                 Milestone 2 payout
Soundcheck as Completed                                                  increases to 94%                                            released (₹26k)

P-04: Suraj Scans Pass at Gate   Pass displays       N/A                 Ingress Odometer    Tombstone broadcast N/A                 N/A
Turnstile (118ms scan)           "SCANNED" (Green)                       increments (+1)     across BLE mesh

P-04: Duplicate Scan Attempt     Phone shows         N/A                 Security Feed flags Crimson strobe &    N/A                 N/A
Intercepted at Turnstile         original scan time                      duplicate attempt   halts attendee

P-05: Sponsor Scans Student      Consents to share   N/A                 Lead volume counter N/A                 Verified student    N/A
Badge at Concourse Booth         verified phone                          increments (+1)                         lead saved to CSV
========================================================================================================================
```

---

> [!IMPORTANT]
> **Operational Compliance Standard**: All six persona journeys defined in `userflow.md` are mathematically modeled, fully aligned with the Supabase PostgreSQL 17 relational database specification (`database.md`), conformant to the 25 Master UI views (`pages.md`), and strictly adhere to the Cyber-Hyperlocal Design System (`ui-tokens.md`). This document is the ultimate operational authority for Tick8's ground and digital deployments.
