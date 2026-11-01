# Tick8’s™: Product Ideation & Architecture Document
**The Hyperlocal Event Management OS & Hybrid Ticketing Infrastructure**  
*Document Version: 2.0 (Complete Pages & Feature Catalog) • Target: Genesis Fest (Sasaram) & Bharat Expansion*

---

## 1. The Core Idea & Product Vision

### What is Tick8’s?
**Tick8’s** is a mobile-first, hyperlocal event management operating system and ticketing infrastructure built specifically for the reality of **Bharat’s Tier-2, Tier-3, and student coaching hubs** (starting in Sasaram, Dehri-on-Sone, Gaya, and expanding to Patna, Varanasi, and Kota).

Instead of forcing complex, expensive enterprise software (like Eventpadi's ₹32k/yr paywall) or high-commission metro platforms (like BookMyShow's 10–15% cut) on local organizers, Tick8’s provides a **100% Free / 0% Upfront Cost OS** that covers:
1. **Consumer Discovery App (PWA):** A sleek, dark-neon cyberpunk discovery app highlighting local artists, coaching fests, and cultural gatherings.
2. **Organizer Command Center (Web OS):** An intuitive project planning workspace with Kanban task boards, departmental workstreams, automated risk alerts, and readiness gauges.
3. **Hybrid Point-of-Sale (POS) & Affiliate Engine:** Empowering student campus ambassadors to sell tickets both digitally via personalized affiliate links and physically via on-device mobile POS.
4. **Zero-Internet Gate Defense:** Offline-first bouncer scanner apps that work even when mobile networks crash at venue gates.

---

## 2. The Problems We Are Solving

| Problem | Ground Reality in Tier-2/3 Cities | Existing Competitor Failure (BookMyShow / Eventpadi) | How Tick8’s Solves It |
| :--- | :--- | :--- | :--- |
| **1. Venue Network Blackouts** | 3,000 to 10,000 attendees gather at grounds; cellular towers jam (0 kbps). | Web-based scanners (Eventpadi) freeze; gates crash with HTTP timeout errors. | **Offline SQLite Manifest + BLE Gossip:** Scanners validate passes locally in <150ms with zero cell data. |
| **2. Heavy Cash Reliance** | Over 60% of students buy passes with physical cash from friends or coaching counters. | Eventpadi requires manual typing of each cash buyer; zero cash theft tracking. | **Hybrid POS & Float Escrow:** Promoters collect cash, tap once to dispatch WhatsApp passes, and reconcile floats with OTPs. |
| **3. Monopolistic & Prohibitive Fees** | College fests and coaching institutes operate on shoestring budgets. | BookMyShow takes 10–15% cut; Eventpadi charges ₦500k (~₹32,000+) upfront fee. | **0% Cost to Host:** Completely free for organizers. Funded via a transparent 5–8% attendee convenience fee. |
| **4. Gate Forgery & Shrinkage** | 18–35% ticket leakage from forwarded WhatsApp screenshots and passbacks. | Static QR codes can be easily screenshotted and shared across multiple attendees. | **Dynamic TOTP QR & Tyvek Bands:** QR rotates every 15s; 1-tap fast pairing of physical tamper-proof wristbands. |
| **5. Broken Supply Chains** | First-time student fest coordinators struggle to find sound, bouncers, and police NOCs. | Metro platforms provide zero ground logistical or administrative support. | **Turnkey Agency + Police NOC Generator:** 1-click legal clearance PDF generator + in-house photo, video, and stage crew. |

---

## 3. Market Opportunities

* **The Educational Coaching & Youth Hubs:** Cities like Sasaram, Kota, and Gaya host massive student populations enrolled in foundational, JEE, and NEET institutes. Events like the annual "Genesis" fest attract thousands of energetic, tech-savvy youth who need organized ticketing.
* **Cultural & Regional Festivals:** Dandiya nights, Holi fests, local music concerts, inter-school tournaments, and district exhibitions have zero structured ticketing options.
* **Micro-Influencers & Local Artists:** Grassroots singers, folk vocalists, and regional comedians currently sell tickets through informal WhatsApp groups with high leakage. Tick8's gives them dedicated district spotlighting.

---

## 4. Key Challenges & How We Overcome Them

* **Challenge 1: Building Trust for Online Payments in Tier-2/3.**  
  * *Solution:* Seamless **1-tap UPI Intent integration** (PhonePe, Google Pay, Paytm) via trusted Indian gateways (Razorpay / Cashfree). No foreign cards or unfamiliar gateways.
* **Challenge 2: Preventing Promoter Cash Embezzlement.**  
  * *Solution:* Automatic daily cash float limits (e.g., max ₹10,000 holding). Passes are only issued when logged in the app, which instantly triggers an SMS/WhatsApp pass with a cryptographic signature directly to the student buyer.
* **Challenge 3: Multi-Gate Synchronization Without Internet.**  
  * *Solution:* Peer-to-peer Bluetooth Low Energy (BLE) / Wi-Fi Direct gossip mesh between scanner phones within an 80m radius. When Gate 1 scans a pass, Gate 2 is locked out in <150ms.

---

## 5. The Hybrid Point-of-Sale (POS) & Affiliate Engine

This core architecture transforms student campus ambassadors and coaching coordinators into an organized, trackable sales force:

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

### 1. Target Quotas & Login Provisioning
* Organizers generate a unique login for each student promoter and assign a specific ticket target (e.g., 50 tickets for Genesis Fest).
* Promoters see a live gamified progress bar and campus leaderboard on their app, driving friendly competition between coaching batches and student houses.

### 2. Flow 1: Trackable Digital Links (The Affiliate Model)
* When a student reaches out to friends, batchmates, or family over WhatsApp, Instagram, or Telegram, they generate their unique tracking link with 1 tap.
* The buyer clicks the link, selects their tickets, and pays securely via native UPI or Razorpay.
* The system automatically credits the sale and commission to the promoter’s dashboard with zero manual handling required.

### 3. Flow 2: On-Device Purchase (The Digital POS Model)
* When the buyer is standing right in front of the promoter at coaching premises, college canteens, or hostel gates:
  * The promoter opens their app and inputs the buyer’s name, phone number, and student roll number.
  * **Option A (Physical Cash):** Promoter accepts paper notes (e.g., ₹200). The amount is added to their *Cash in Hand* ledger and tracked against their daily float limit (₹10,000).
  * **Option B (On-Screen UPI QR):** Promoter generates an instant dynamic UPI QR right on their smartphone screen. The buyer scans it using PhonePe/Google Pay/Paytm.
  * The moment payment clears, the official signed digital pass is dispatched instantly to the buyer’s WhatsApp.

---

## 6. Complete Catalog of All Included Pages & Features

The Tick8’s platform is comprised of **25 distinct functional pages across 4 applications**:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                       TICK8'S™ APPLICATION ECOSYSTEM (25 PAGES)                             │
├─────────────────────────┬─────────────────────────┬─────────────────────────┬───────────────┤
│ 1. CONSUMER PWA (7)     │ 2. PROMOTER POS (4)     │ 3. ORGANIZER OS (9)     │ 4. SCANNER (5)│
├─────────────────────────┼─────────────────────────┼─────────────────────────┼───────────────┤
│ • Homepage              │ • Dashboard & Quotas    │ • Workspace & Setup     │ • PIN Login   │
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

### Application Suite 1: Consumer Web App (PWA) — 7 Pages

#### Page 1: Hyperlocal Discovery Homepage
*Designed with a dark glassmorphism aesthetic (`#090D16`) and electric mint/neon accents (`#00FFA3`):*
* **Sticky Primary Navigation:**
  * Brand Logo (`tick8's` in glowing neon mint).
  * Hyperlocal District Selector dropdown (`📍 Sasaram, BR ⌵`).
  * Global Search Input (`Search events, artists, fests... ⌘K`).
  * Action Buttons (`Host an Event`, `Book Tickets ⚡`, User Avatar).
* **Cultural Genre Sub-Nav:** Instant category filters for `DANDIYA`, `FESTS`, `SPORTS`, `THEATER`, `MUSIC`, `COMEDY`, `MY TICKETS`, and `OFFERS`.
* **Cinematic Parallax Hero Carousel:** Widescreen responsive banners (16:9 & 2.39:1) for headliners with direct `BOOK TICKETS` pill buttons.
* **"Explore Events." 3D Category Matrix:** Six glowing neon cards with custom 3D isometric icons:
  1. *Music* (3D sub-woofer speaker)
  2. *Nightlife* (Holographic disco ball)
  3. *Comedy* (Retro studio mic)
  4. *Theatre* (Dual drama masks)
  5. *Food & Drinks* (Serving cloche with champagne glass)
  6. *Social Mixers* (Clinking champagne flutes)
* **"Artists in your District" Carousel:** Glowing circular avatars featuring grassroots creators (Aarav Sharma, Sukhvinder Singh, Kabir Mehta, Rohit Roy, Adit Sen, VJ Aryan).
* **"All Events" Dynamic Feed & Quick Filters:**
  * 1-tap filter pills: `Today`, `Tomorrow`, `This Weekend`, `Under 10 km`, `Comedy`, `Standups`.
  * Event cards with high-res poster, date/time badge, venue name, and starting price (`₹199 onwards`).
  * High-contrast `LOAD MORE` button for infinite scrolling.
* **Platform Trust Footer:** Social links, organized columns (`Help`, `Quick Links`, `Useful Links`), and a dedicated `Scan to Download App` QR card.

#### Page 2: Global Search & Explore Page
* **Typo-Tolerant Search:** Sub-20ms instant query results powered by Typesense.
* **Geofenced Distance Slider:** Radius filter (5 km, 15 km, 50 km, Whole District).
* **Multi-Filter Facets:** Date picker, price bracket (Free, Under ₹200, Under ₹500, VIP), and age restrictions.
* **Map View Toggle:** Interactive map view plotting all venue pins across the district.

#### Page 3: Event Detail Page
* **Visual Showcase:** High-definition 16:9 banner, teaser video loop, and countdown clock to doors open.
* **Event Metadata & Timeline:** Detailed hourly agenda, venue Google Maps navigation link, age limits, and venue entry policies.
* **Performer Roster:** Bios, photo portraits, and Instagram handles of all artists and speakers.
* **Real-Time Social Proof:** Live counter showing *"1,420 students interested · 84% seats booked"*.
* **1-Tap Social Share:** Instant generation of pre-formatted WhatsApp invites and Instagram Story cards.

#### Page 4: Smart Checkout & Dynamic Pricing Page
* **Interactive Tier Selector:** Dynamic seat odometer showing real-time remaining capacity.
* **Dynamic Group Volume Discount Box:** Automatic price reductions for bulk purchases (e.g. *Buy 4+ tickets → get 20% OFF automatically* with no promo code required).
* **Academic Verification Module:** Input fields for Coaching Roll Number, School/College name, and Target Exam.
* **Transparent Convenience Fee Breakdown:** Line-item display showing 100% of ticket face value going to host + nominal platform fee.

#### Page 5: Native UPI Split-Payment Modal
* **Group Coordination Engine:** Attendee selects 4 tickets under group discount and opts to "Split with Friends".
* **Contact Selector:** Enter phone numbers of 3 friends; system locks 4 seats in Redis for 30 minutes.
* **Automated WhatsApp Payment Requests:** System dispatches unique UPI deep-links to each friend.
* **Live Ingress Tracker:** Shows real-time checkmarks as each friend approves their payment via PhonePe/GPay.

#### Page 6: Digital Pass & Ticket Wallet Page
* **TOTP Dynamic Rotating QR Code:** Cryptographic QR code that regenerates every 15 seconds to prevent WhatsApp screenshot forwarding.
* **Visual Watermark:** Live pulsing seconds countdown ring and attendee roll number watermark.
* **Offline Pass Storage:** Automatically saved to local device cache via PWA service workers for offline presentation at gates.
* **1-Tap Apple & Google Wallet Export:** Native wallet pass downloads for iOS and Android.

#### Page 7: User Profile & Ticket History Page
* **"My Tickets" Portal:** Active passes with 1-tap view and past event archive.
* **Order Receipts:** Downloadable GST-compliant PDF tax invoices.
* **Saved / Followed Creators:** Follow favourite local artists and coaching fest organizers for early notifications.

---

### Application Suite 2: Campus Ambassador & Promoter Hub (Mobile POS & Affiliate App) — 4 Pages

#### Page 8: Promoter Dashboard & Leaderboard
* **Target Quota Progress Dial:** Circular visual meter tracking progress toward festival target (e.g., *34 / 50 Tickets Sold*).
* **Earnings Metrics:** Real-time summary cards for *Cash in Hand*, *Commission Earned*, and *Total Sales Volume*.
* **Campus Leaderboard:** Gamified ranking of all student ambassadors across batches and institutes.
* **Badge Status:** Achievement badges (Rookie, Bronze, Campus Star, Fest Legend) unlocking bonus rewards.

#### Page 9: Affiliate Digital Link Generator
* **Unique Link Builder:** 1-tap generation of custom tracking URLs tied to the promoter's referral code.
* **Direct WhatsApp Share Button:** Dispatches pre-written promotional text + banner + link directly to WhatsApp contacts and college groups.
* **Link Performance Analytics:** Real-time counts of total link clicks, checkout initiations, and completed online payments.

#### Page 10: Digital Point-of-Sale (POS) In-Person Checkout
* **Rapid 10-Second Form:** Minimal inputs (Attendee Full Name, WhatsApp Mobile Number, Coaching Roll Number, Ticket Tier).
* **Payment Mode Switcher:**
  * *Option 1 (Physical Cash):* Prompts promoter to collect exact paper currency; updates cash-in-hand float.
  * *Option 2 (On-Screen Dynamic UPI QR):* Generates an instant UPI QR code on promoter’s screen for buyer to scan.
* **Instant Digital Pass Dispatch:** The moment transaction is confirmed, pass is dispatched to buyer's WhatsApp automatically.

#### Page 11: Promoter Cash Float & Daily Settlement Page
* **Daily Cash Float Gauge:** Visual meter showing current cash held vs maximum allowable limit (e.g. ₹6,800 / ₹10,000).
* **Handoff Reconciliation Modal:** Triggers daily audit when depositing physical cash with the lead organizer.
* **Cryptographic OTP Handshake:** Promoter receives a 6-digit OTP to confirm exact cash handoff and unlock float.
* **Commission Payout History:** Log of all cleared earnings disbursed via direct UPI transfer.

---

### Application Suite 3: Organizer Command Center (Desktop Web OS) — 9 Pages

#### Page 12: Host Workspace & Organization Setup
* **Multi-Tenant Workspaces:** Container for running multiple fests, college societies, or coaching branches.
* **Brand Styling:** Custom primary colors, accent colors, and official organization logo uploads.
* **Banking & IFSC Verification:** Automated bank account verification for direct split settlements.
* **Developer API Keys:** Generation and scoping of HMAC-SHA256 secret keys for custom web embeds.

#### Page 13: 8-Step Event Creation & Studio Suite
1. *Logistics & Venue:* City selection, physical street address, Google Maps pin, date, and schedule states.
2. *Multi-Ratio Media Studio:* Upload engine enforcing 16:9, 4:3, 2.39:1, and 2.75:1 aspect ratios with auto-cropping.
3. *Performer Roster:* Artist/speaker profiles, stage technical riders, and backstage clearance tags.
4. *Legal Terms & 1-Click Police/SDO NOC Generator:* Auto-drafts formal administrative application letters for local authorities.
5. *Smart Ticket Tiers:* Pricing, capacity limits, group volume rules, and promo code scheduling.
6. *Custom Attendee Questionnaire:* Academic presets (Roll No, Coaching, Exam) + dynamic form builder.
7. *Gate Scanner Provisioning:* 4-digit PIN generation for bouncers and gate door assignments.
8. *Sponsor & Exhibitor Hub:* Tier configuration, in-ticket logo injection, and booth allocations.

#### Page 14: Project Plan OS (The 248-Task Command Room)
* **Kanban Task Board:** 5-column board (`Pending`, `In Progress`, `Overdue`, `Blocked`, `Completed`) with drag-and-drop.
* **9 Departmental Workstreams:** Dedicated progress tracking for *Registration, Speakers, Sponsors, Exhibitors, Marketing, Accreditation, Logistics, Production, Post-Event*.
* **Automated Health Risk Warning Box:** Flags approaching milestones, overdue deliverables, and vendor bottlenecks.
* **Circular Event Readiness Dial:** Weighted algorithmic percentage gauge (e.g., *78% Ready - 2 Critical Tasks Overdue*).

#### Page 15: Live Event Day Odometer & Gate Flow Velocity
* **Live Check-In Pulse:** Real-time odometer counting total attendees admitted into the venue.
* **Gate Flow Velocity:** Ingress speed meters per gate (attendees/minute) to identify queue congestion.
* **Capacity Gauges:** Real-time occupancy percentages across VIP, General, and Backstage zones.
* **Anomaly & Fraud Alerts:** Immediate popups flagging duplicate scan attempts or invalid credentials.

#### Page 16: Promoter Management & Central Cash Ledger
* **Ambassador Roster:** List of all student promoters with contact info, assigned quotas, and current sales.
* **Live Cash Float Monitor:** Tracks physical cash circulating in the field across all promoters.
* **OTP Settlement Terminal:** Organizer enters cash collected from promoter → triggers OTP verification → clears ledger.
* **Promoter Leaderboard Controls:** Export rankings and approve performance bonuses.

#### Page 17: Attendee & Guest Management Drawer
* **Searchable Guest Directory:** Filter by name, phone, coaching roll number, ticket tier, or origin (Online vs Cash).
* **Multi-Day Badge Accreditation:** Day 1, Day 2, and Day 3 check-in status toggles for multi-day conferences.
* **1-Click WhatsApp Resend:** Instantly re-dispatch lost digital passes to attendee mobile numbers.
* **Data Export:** Complete manifest export to encrypted CSV or Excel format.

#### Page 18: Turnkey Agency Marketplace ("Hire Us") & Vendor Network
* **In-House Service Menu:** 1-click booking for landing page development, motion flyers, WhatsApp automation, drone aftermovies, and bouncer security.
* **Local Vendor Directory:** Curated network of local sound rental agencies, stage decorators, and caterers.
* **White-Label Venue SaaS Pitch:** Licensing tools for banquet halls and college auditoriums (₹9,999 - ₹24,999/yr).

#### Page 19: Organization Settings, Teams & Granular RBAC Matrix
* **Team Member Directory:** Invite team leads via email.
* **Granular RBAC Permission Matrix:** Custom role creation with discrete `View`, `Create`, `Edit`, `Delete`, and `Export` permissions across Zones, Polls, Messages, Transactions, and Settlements.
* **Audit Logs:** Immutable activity history recording every administrative action.

#### Page 20: Financial Settlements & Payouts
* **Gross Revenue Snapshot:** Total sales separated by online UPI gateway vs promoter physical cash.
* **0% Host Cost Audit:** Verification that host payout equals 100% of ticket face value with zero platform deductions.
* **Convenience Fee Audit:** Transparent accounting of platform convenience fees collected from attendees.
* **Automated Bank Remittance Logs:** Direct NEFT/IMPS transfer receipts with UTR numbers.

---

### Application Suite 4: Gate Security & Native Bouncer Scanner App — 5 Pages

#### Page 21: Bouncer PIN Login & Gate Selection Screen
* **4-Digit Temporary PIN Entry:** Large numpad interface for rapid entry without typing emails or passwords.
* **Gate Assignment Selector:** Bouncer selects their designated entrance (e.g., Gate 1 North, Gate 2 VIP, Stage Door).
* **Offline Mode Status:** Green indicator verifying device is armed and ready for zero-network scanning.

#### Page 22: Offline Manifest Sync & Mesh Status Screen
* **Pre-Event Manifest Download:** Downloads compressed AES-256 encrypted SQLite manifest blob (3,500+ records in <3MB).
* **BLE Mesh Network Health:** Visual display showing connected peer scanner nodes within radio range.
* **Sync Diagnostic:** Verified total ticket record count and cryptographic HMAC verification key.

#### Page 23: Live Scanner & Camera Viewfinder
* **High-Contrast Night Mode:** Pitch-black background optimized for dark stadium grounds and nighttime lighting.
* **Ultra-Fast Viewfinder:** Sub-150ms barcode and QR detection using hardware-accelerated camera feeds.
* **Torch / Flashlight Toggle:** 1-tap button to illuminate physical badges in dark queue corridors.

#### Page 24: Scan Result & Accreditation Feedback Screen
* **Green Strobe (Valid Pass):** Massive green screen + high chime audio; displays Attendee Name, Tier (VIP/General), and Seat Zone.
* **Crimson Strobe + Alarm (Duplicate Scanned):** Flashing red screen + harsh alarm siren; displays exact gate and timestamp of initial scan.
* **Amber Alert (Wrong Gate):** Informs bouncer to redirect attendee to correct entrance.
* **Blue Notice (Student ID Check):** Instructs bouncer to visually inspect physical coaching/college identity card.

#### Page 25: Physical Credential Fast-Pairing Screen
* **1-Tap Wristband Binding:** Bouncer taps unprogrammed serialized Tyvek or RFID wristband against phone (NFC) or scans its barcode.
* **Instant Association:** Cryptographically links physical wristband to attendee record in 0.5 seconds.
* **Multi-Entry Re-Ingress:** Enables re-entry and cashless food court token redemption without re-scanning mobile phones.

---

## 7. Execution Strategy & Go-To-Market Playbook

```
PHASE 1: SASARAM PILOT & GENESIS FEST (WEEKS 1 - 6)
  • Deploy Tick8's at Genesis Annual Fest in Sasaram (3,500 students).
  • Onboard 20 student coordinators as Campus Ambassadors using Hybrid POS.
  • Test zero-network bouncer mesh and Tyvek wristband pairing on venue grounds.

PHASE 2: BIHAR COACHING HUB EXPANSION (WEEKS 7 - 16)
  • Expand to Dehri-on-Sone, Gaya, and Patna coaching clusters.
  • Package turnkey agency services (motion posters, WhatsApp bots, aftermovies).
  • Partner with banquet halls and local auditoriums for white-label venue licensing.

PHASE 3: EASTERN UP & PAN-INDIA SCALE (WEEKS 17 - 24)
  • Roll out in Varanasi, Gorakhpur, and Kota coaching institutes.
  • Launch automated festival and college club onboarding pipelines.
```

---

## 8. Business Model & Financial Sustainability (0% Host Cost)

Tick8’s eliminates the organizer paywall while generating robust, high-margin revenue through four diversified streams:

1. **Attendee Convenience Fee (5% – 8%):** Transparently added at checkout (e.g., ₹12 on a ₹199 ticket). Covers payment gateway charges and server maintenance at zero cost to the organizer.
2. **Turnkey In-House Agency Services:** High-margin creative & technical packages:
   * Motion posters & branding (₹2,999 – ₹8,999 at 65% margin).
   * WhatsApp automation & bot setup (₹1,999 – ₹4,999 at 80% margin).
   * 4K drone aftermovies (₹9,999 – ₹29,999 at 45% margin).
3. **Physical Credential Sales:** Custom serialized tamper-evident Tyvek and RFID wristbands sold at ₹10 – ₹35 per band (50%+ gross margin).
4. **Venue White-Label SaaS:** Annual software licensing for local auditoriums and banquet halls (₹9,999 – ₹24,999/year).
5. **Local Brand Placements:** In-ticket sponsor headers and regional business advertisements.

---

*This document serves as the complete, authoritative product ideation specification for Tick8’s consumer interfaces, promoter hybrid POS workflows, organizer OS, and gate security operations.*
