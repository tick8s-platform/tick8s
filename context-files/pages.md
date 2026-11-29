# 🏛️ Tick8’s™ Master UI/UX & Technical Specification Catalog (`pages.md`)

> **Document Classification**: Engineering Master Catalog & Comprehensive Frontend Architecture Specification  
> **Target Release**: v1.0 Production MVP (Genesis Fest Sasaram Pilot & Tier-2/3 Regional Rollout)  
> **Architectural Authority**: Principal Frontend Architect, Head of Product Design, Lead Systems Engineer  
> **Workspace Topology**: Next.js 16 (App Router, Turbopack, React 19), Tailwind CSS v4, Fastify 5 Backend (`/api/v1/...`), Supabase PostgreSQL 17 (ap-south-1 Mumbai), Upstash Redis REST (Redlock), Flutter Native Android Scanner (AES-256 SQLite Cipher + BLE Gossip Mesh).

---

## 🧭 Executive Architecture & System Navigation Index

Tick8’s™ is an edge-resilient, zero-upfront-cost hyperlocal event operating system and hybrid ticketing infrastructure engineered specifically for Bharat’s Tier-2 and Tier-3 regional ecosystems.

```
========================================================================================================================
                                      TICK8'S™ MASTER MONOREPO APPLICATION SUITES
========================================================================================================================
Suite 1: Consumer Web App (apps/web-consumer)             Suite 2: Promoter POS PWA (apps/pwa-promoter)
├── Page 01: Hyperlocal Discovery Homepage (/)             ├── Page 08: Promoter Dashboard & Quota (/promoter/dashboard)
├── Page 02: Global Search & Filter Matrix (/search)       ├── Page 09: Affiliate Link Generator (/promoter/links)
├── Page 03: Event Detail & Performer (/events/[slug])     ├── Page 10: Digital POS Cash Terminal (/promoter/pos)
├── Page 04: Smart Checkout Engine (/checkout/[eventId])   └── Page 11: Cash Float Meter & Settlement (/promoter/settlement)
├── Page 05: WhatsApp Split-Payment (/checkout/.../split)
├── Page 06: Digital Pass & Vault Wallet (/tickets/[id])
└── Page 07: User Profile & Ledger (/profile)
------------------------------------------------------------------------------------------------------------------------
Suite 3: Organizer Command Center (apps/web-organizer)     Suite 4: Gate Security Scanner (apps/mobile-scanner)
├── Page 12: Host Workspace Setup (/organizer/workspaces)  ├── Page 21: Bouncer PIN Auth (/scanner/login)
├── Page 13: 8-Step Event Studio & NOC (/organizer/.../new)├── Page 22: Offline Manifest Sync & BLE (/scanner/sync)
├── Page 14: 248-Task Kanban OS (/organizer/.../plan)      ├── Page 23: Low-Light Viewfinder (/scanner/viewfinder)
├── Page 15: Live Ingress Odometer (/organizer/.../live)    ├── Page 24: Multi-State Feedback Screen (/scanner/result)
├── Page 16: Promoter Cash Hub (/organizer/.../promoters)  └── Page 25: RFID/Tyvek Fast-Pairing (/scanner/wristband)
├── Page 17: Attendee & Guest Drawer (/organizer/.../attendees)
├── Page 18: Turnkey Agency Marketplace (/organizer/marketplace)
├── Page 19: Granular RBAC Matrix (/organizer/settings/team)
└── Page 20: 0% Cost Remittance Ledger (/organizer/finances)
========================================================================================================================
```

---

## 🎨 Global Design Tokens & Inviolable Styling Principles

All views across the four applications strictly inherit the **Tick8’s Cyber-Hyperlocal Design System**:

| Design Token | Value / Specification | Contextual Usage |
| :--- | :--- | :--- |
| **Display Typography** | `font-display` ("Plus Jakarta Sans", sans-serif; 600, 700, 800) | Primary headlines, hero banners, stadium metrics, section titles |
| **Monospace Typography** | `font-mono` ("JetBrains Mono", monospace; tabular numbers) | Ticket prices (`₹499`), countdown clocks, TOTP hashes, float balances |
| **Body Typography** | `font-sans` ("Inter", -apple-system, sans-serif; 400, 500) | Form labels, disclaimers, descriptions, modal copy |
| **Primary Accent** | `#00FFA3` (Electric Mint) | Primary conversion buttons, ingress success indicators, active states |
| **Background Base** | `#090D16` (Deep Obsidian Void) | Viewport background, root frame container |
| **Card Glass Surface** | `rgba(18, 26, 43, 0.75)` with `backdrop-blur-md` | Glassmorphic floating surfaces, modal cards, navigation docks |
| **Border Stroke** | `rgba(255, 255, 255, 0.08)` | Default border separation; transitions to `#00FFA3` on focus/hover |
| **Text Primary** | `#F0F4F8` (Ghost White) | High-contrast readable typography |
| **Text Muted** | `#8B9BB4` (Slate Muted) | Secondary descriptions, timestamps, metadata labels |
| **Warning / Hold** | `#FFB800` (Cyber Amber) | 15-minute ticket hold timers, float threshold warnings, pending states |
| **Danger / Sold Out** | `#FF3366` (Neon Crimson) | Sold-out ticket tiers, invalid QR scans, cash float caps exceeded |
| **Geometry** | Chamfered 45° angled corners (`clip-path`) | Physical ticket stubs, QR viewports, primary CTA badges |

---

# 📱 APPLICATION SUITE 1: CONSUMER WEB APP (`apps/web-consumer`)

---

## Page 01: Hyperlocal Discovery Homepage
- **Route / File Path**: `apps/web-consumer/app/(discovery)/page.tsx`
- **Design Mockup Authority**: `Context/Homepage/` (`Homepage.pdf`, `homepage_mockup.png`, `homepage_part_1.jpg` through `homepage_part_4.jpg`)
- **Target Persona & Access Level**: Tier-2/3 Student Attendee (JEE/NEET batches, college youth); Public / Anonymous browsing with optional Clerk Session.
- **Core User Goal**: Discover trending local campus fests, concerts, comedy shows, and district artists within sub-50ms and initiate ticket booking with zero cognitive friction.
- **Asset Collection Notice**: The user is currently collecting production design assets (high-res event banners, artist headshots, and 3D green transparent isometric icons for Explore Events cards). The UI components are architected with flexible asset slots, aspect-ratio preservation, and glowing skeleton/SVG fallbacks while design assets are finalized.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**:
  - Logo: `font-display text-2xl font-black text-[#00FFA3] tracking-tighter` with distinctive apostrophe styling.
  - Section Headlines: `font-display text-3xl sm:text-4xl font-extrabold text-[#F0F4F8] tracking-tight` with glowing mint accent dot (`text-[#00FFA3]`).
  - District Location Pill: `font-sans text-xs text-[#F0F4F8] hover:text-[#00FFA3] flex items-center gap-1.5`.
  - Event Dates/Timestamps: `font-sans text-xs font-semibold text-[#FFB800]` (Cyber Amber).
  - Tabular Pricing: `font-mono text-sm sm:text-base font-bold text-[#00FFA3]` (`₹399 onwards`) with tabular figures.
  - Subnav Category Links: `font-display text-xs font-bold tracking-wider uppercase text-[#8B9BB4] hover:text-[#00FFA3]`.
- **Geometric Silhouettes & Surface Textures**:
  - Dark glassmorphic background: Obsidian base `#090D16` layered with subtle dark cyan/mint radial ambient gradients.
  - Explore Events Cards: Chamfered/curved glass containers (`rgba(18, 26, 43, 0.75)` with `backdrop-blur-md`), bordered by glowing cyan-mint hairline stroke (`1px solid rgba(0, 255, 163, 0.25)`).
  - Artist Avatars: Perfect circular geometry bordered with glowing double neon mint rings (`ring-2 ring-[#00FFA3] shadow-[0_0_15px_rgba(0,255,163,0.3)]`).
  - Event Cards: 4-column responsive grid with 3:4 aspect-ratio event posters, dark glass body, and chamfered button interactions.
  - Conversion CTAs: High-energy electric mint buttons (`#00FFA3` background, `#090D16` bold text, rounded pill or chamfered cuts).
- **ASCII Wireframe / Layout Blueprint**:

```
====================================================================================================
                               TICK8'S™ HOMEPAGE DISCOVERY ARCHITECTURE
====================================================================================================
+--------------------------------------------------------------------------------------------------+
| [tick8's]  [📍 Sasaram, BR ⌄]       [🔍 Search events, artists, fests...   ⌘K]     [Host an Event] [Book Tickets ⚡] [👤]|
+--------------------------------------------------------------------------------------------------+
| DANDIYA   FESTS   SPORTS   THEATER   MUSIC   COMEDY                  |   MY TICKETS    OFFERS        |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|              [◄]       [   WORLD TOUR - LIVE IN MUMBAI - DEC 15   ]       [►]                    |
|                        [  (Pyrotechnic Stadium Crowd Banner)     ]                               |
|                        [             ( BOOK TICKETS )            ]                               |
|                                       ● ── ── ──                                                 |
|                                                                                                  |
+--------------------------------------------------------------------------------------------------+
| Explore Events. 🟢                                                                               |
| +------------+ +------------+ +------------+ +------------+ +------------+ +------------+        |
| |   Music    | | Nightlife  | |   Comedy   | |  Theatre   | |Food & Drink| |Social Mixer|        |
| | [3D Speaker| |[3D DiscoBal| | [3D Mic    | | [3D Drama  | | [3D Cloche | |[3D Flutes  |        |
| |   Asset]   | |   Asset]   | |   Asset]   | |  Masks]    | |   Asset]   | |   Asset]   |        |
| +------------+ +------------+ +------------+ +------------+ +------------+ +------------+        |
+--------------------------------------------------------------------------------------------------+
| Artists in your District                                                                    [◄] [►]|
|    ( 👤 )            ( 👤 )            ( 👤 )            ( 👤 )            ( 👤 )            ( 👤 )   |
| Aarav Sharma    Sukhvinder Singh    Kabir Mehta       Rohit Roy         Adit Sen         VJ Aryan ✨|
| Singer/Performer   Folk Vocalist    Rock Vocalist      Comedian        Indie Singer     DJ/Electronic|
+--------------------------------------------------------------------------------------------------+
| All Events 🟢                                                                                    |
| [Filters ⌄]  (Today)  [Tomorrow]  [This Weekend]  [Under 10 km]  [Comedy]  [Standups]            |
|                                                                                                  |
| +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
| | [POSTER 3:4]      | | [POSTER 3:4]      | | [POSTER 3:4]      | | [POSTER 3:4]      |          |
| | Sun, 01 Nov, 7 PM | | Sat, 31 Oct, 8 PM | | Sat, 21 Nov, 7 PM | | Sat, 31 Oct, 6 PM |          |
| | Krishna Das Tour  | | YOUFORIA कलियुग   | | Papon Live Concert| | Peeyush Kumar Live|          |
| | SAVANNA Lawn      | | Scorth Sangath    | | Rajpath club      | | Backspace Lounge  |          |
| | ₹399 onwards      | | ₹6999             | | ₹999 onwards      | | ₹399 onwards      |          |
| +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
|                                                                                                  |
| +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
| | [POSTER 3:4]      | | [POSTER 3:4]      | | [POSTER 3:4]      | | [POSTER 3:4]      |          |
| | The Lost City...  | | Allora Milano...  | | Home Fest 2026    | | Ultimate Music Fest|          |
| | Palladium Mall    | | Allora Milano     | | Vagator, Goa      | | Venue TBA         |          |
| | ₹499 onwards      | | ₹3058 onwards     | | Coming soon       | | Coming soon       |          |
| +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
|                                                                                                  |
|                                    [    LOAD MORE    ]                                           |
+--------------------------------------------------------------------------------------------------+
| [tick8's]         Help           Quick Links        Useful Links       Download App              |
|                   Contact Us     List your events   Local Events       +-----------------------+ |
| [f][ig][x][yt]    Support Desk   Host dashboard     Dandiya Nights     | [QR CODE]   Scan to   | |
| [threads][tg]     FAQS           Media Kit          Holi Parties       |             Download  | |
|                                                     New Year Bash      | iOS & Android         | |
| © 2026 Tick8's. All rights reserved.                College Fests      +-----------------------+ |
| Terms & Guidelines disclaimer.                      Campus Clubs       Terms & Cond. | Privacy   |
+--------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `DiscoveryNavbar.tsx`: Top navigation dock with `tick8's` logo, location modal launcher (`📍 Sasaram, BR ⌄`), Cmd+K global search input (`Search events, artists, fests...`), `Host an Event` route, `Book Tickets ⚡` primary action button, and Clerk user profile avatar.
  - `CategorySubnav.tsx`: Horizontal sticky subnavigation strip featuring major discovery genres (`DANDIYA`, `FESTS`, `SPORTS`, `THEATER`, `MUSIC`, `COMEDY`) on the left, and fast utility links (`MY TICKETS`, `OFFERS`) on the right.
  - `Hero3DCoverflow.tsx`: GPU-accelerated 3D perspective coverflow stage. Centered active card features world-tour pyrotechnic concert imagery, headline, and electric mint `BOOK TICKETS` pill button. Flanking slides display angled perspective cards with smooth swipe / arrow navigation (`<` and `>`) and mint pill pagination dots.
  - `ExploreEventsGrid.tsx`: Section titled "Explore Events." with a glowing green accent dot. Displays a 6-column grid of glassmorphic cards for **Music**, **Nightlife**, **Comedy**, **Theatre**, **Food & Drinks**, and **Social Mixers**. Houses transparent 3D isometric green icons *(currently in asset collection by user; equipped with graceful animated SVG/glowing placeholder slots)*.
  - `ArtistsInDistrictCarousel.tsx`: "Artists in your District" horizontal scroll reel with arrow navigation. Features circular artist portraits with double glowing neon mint rings, artist names, and genre badges (e.g., Singer / Performer, Folk Vocalist, Rock Vocalist, Comedian, Indie Singer, DJ / Electronic ✨).
  - `AllEventsSection.tsx`: Master event catalog section header "All Events" with green glowing sphere.
  - `FilterChipsBar.tsx`: Interactive horizontal chip filter bar containing `Filters ⌄`, `Today` (active mint outline pill), `Tomorrow`, `This Weekend`, `Under 10 km`, `Comedy`, and `Standups`.
  - `EventCardGrid.tsx`: 4-column responsive grid rendering `EventChamferCard` instances with 3:4 aspect-ratio event posters, gold timestamps, title, venue, and electric mint tabular pricing.
  - `LoadMoreButton.tsx`: Kinetic conversion button with electric mint background (`#00FFA3`) and deep black typography to append subsequent pages of events.
  - `DiscoveryFooter.tsx`: 5-column comprehensive footer housing brand identity, 6 mint social network icon buttons (FB, Instagram, X, YouTube, Threads, Telegram), Help links, Quick links (`List your events` in mint), Useful links, and the App Download QR Card ("Scan to Download", "Available on iOS & Android").

- **The 4 Fundamental States**:
  - **Loading State**: Shimmer skeleton layout with dark glass pulse (`rgba(255, 255, 255, 0.04)`), skeleton coverflow card, 6-card category shimmer, circular artist skeletons with glowing rings, and 8-card event grid placeholders.
  - **Empty State**: Minimalist glass container with neon mint radar animation: *"No live events found matching these filters in Sasaram district. Explore upcoming fests or be the first to host an event!"* with CTA button `[Host an Event on Tick8's]`.
  - **Active / Populated State**: Full 3D interactive carousel, animated category cards with spring hover effects (`scale(1.03)`), smooth artist reel scroll, live filter pill toggles, and responsive 4-column cards with instant preview.
  - **Error / Offline State**: Subtle amber banner: `[⚡ Offline Mode: Displaying cached Sasaram events from local storage]`. Offline tickets and cached events remain fully viewable.

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/events/featured`: Returns 3 to 5 featured hero banner events with 16:9 widescreen imagery and booking slugs.
  - `GET /api/v1/categories`: Returns the 6 core event categories with metadata, route slugs, and asset URLs.
  - `GET /api/v1/artists/district?district=sasaram`: Returns local verified performers, genres, and active event associations.
  - `GET /api/v1/events/discovery?district=sasaram&filter=today&page=1&limit=8`: Returns paginated event cards for the "All Events" catalog.
  - Upstash Redis Cache Keys:
    - `cache:events:hero` (TTL: 300s)
    - `cache:artists:{district}` (TTL: 600s)
    - `cache:events:discovery:{district}:{filter}:{page}` (TTL: 120s)

- **Payload Schema / TypeScript Interface**:

```typescript
export interface HeroBannerEvent {
  id: string;
  slug: string;
  headline: string;
  subheadline: string;
  tourName: string;
  dateDisplay: string;
  bannerUrl: string;
  bookingCtaText: string;
}

export interface ExploreCategoryItem {
  id: string;
  name: string;
  slug: 'music' | 'nightlife' | 'comedy' | 'theatre' | 'food-drinks' | 'social-mixers';
  iconAssetUrl?: string; // 3D transparent green asset (user provided)
  fallbackSvgPath: string;
  eventCount: number;
}

export interface DistrictArtistItem {
  id: string;
  name: string;
  roleTitle: string;
  genreTag: string;
  avatarUrl: string;
  isSpecialBadge?: boolean; // e.g. VJ Aryan sparkle icon
  upcomingEventSlug?: string;
}

export interface DiscoveryEventCard {
  id: string;
  slug: string;
  title: string;
  dateTimeDisplay: string; // e.g. "Sun, 01 Nov, 7:00 PM"
  venueName: string;
  district: string;
  posterUrl: string; // 3:4 aspect ratio
  priceStartingFrom: number | null; // null if "Coming soon"
  priceDisplay: string; // e.g. "₹399 onwards", "₹6999", "Coming soon"
  isFastSelling?: boolean;
}
```
- **Local Cache & Storage**: Service Worker Cache API for poster images; `IndexedDB (tick8s_discovery)` for offline event cards list.

### 4. Edge Cases & Resilience Mechanisms
- **0 kbps / High Packet Loss**: Initial HTML and cached JSON render instantly via Service Worker; offline badge shows in header without blocking user interaction.
- **District Geo-Mismatch**: If IP geocoding fails or resolves to ISP data center in Patna while the student is in Sasaram, UI offers a one-tap district switcher without page refresh.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Page achieves Lighthouse Performance score $\ge 96$ on a simulated 3G network.
- [ ] First Contentful Paint (FCP) $\le 750\text{ ms}$ on mobile viewports.
- [ ] District switch updates event grid via SWR within $120\text{ ms}$ without full-page remount.
- [ ] Offline reload displays cached event cards with the offline notification pill.

---

## Page 02: Global Search & Filter Matrix
- **Route / File Path**: `apps/web-consumer/app/(discovery)/search/page.tsx`
- **Target Persona & Access Level**: Public / Student searching specific artists, colleges, or budget ranges.
- **Core User Goal**: Find events by query string, district, date range, and price filter within $\le 50\text{ ms}$ typing latency.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Search input: `font-sans text-lg text-[#F0F4F8] placeholder-[#8B9BB4]`. Filter chips: `font-mono text-xs uppercase tracking-wider`. Results count: `font-mono text-sm text-[#00FFA3]`.
- **Geometric Silhouettes**: Search bar framed in dark glass (`rgba(18, 26, 43, 0.85)`) with a glowing mint focus ring (`ring-1 ring-[#00FFA3]`). Filter tags use 45° angled corners with active borders.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< BACK] [🔍 Search artist, college, or venue in Sasaram/Patna...                     ] [CLEAR (X)]|
+----------------------------------------------------------------------------------------------------+
| FILTERS:                                                                                           |
| District: [● Sasaram] [Dehri] [Gaya] [Patna] [Kota] | Date: [Today] [Tomorrow] [This Weekend]     |
| Price: [Under ₹199] [₹199 - ₹499] [₹500+]           | Tags: [⚡ Cash Supported] [👥 Squad Discount] |
+----------------------------------------------------------------------------------------------------+
| ⚡ FOUND 4 EVENTS MATCHING "GENESIS"                                                                |
| +------------------------------------------------------------------------------------------------+ |
| | [POSTER]  GENESIS ANNUAL FEST 2026 - DAY 1                                                     | |
| |           Sasaram Sports Complex • Fri, 14 Nov 2026, 05:00 PM                                  | |
| |           Tags: 🎓 Shershah College • 👥 20% Group Discount • 💵 Promoter Cash Available      | |
| |           Starting ₹199 | [VIEW DETAILS & PASSES →]                                           | |
| +------------------------------------------------------------------------------------------------+ |
| | [POSTER]  GENESIS AFTER-DARK EDM NIGHT                                                         | |
| |           Hotel Maurya Royal Lawns, Dehri-on-Sone • Sat, 15 Nov, 08:00 PM                      | |
| |           Starting ₹399 | [VIEW DETAILS & PASSES →]                                           | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `InstantSearchInput.tsx`: Debounced (150ms) search input with keyboard shortcut (`/`) activation.
  - `FacetFilterBar.tsx`: Horizontally scrollable filter rail with multi-select chips.
  - `SearchResultRow.tsx`: Horizontal desktop / vertical mobile result cards with chamfered borders.
  - `RecentSearchesDrawer.tsx`: Stored local search history tags for rapid re-querying.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmering vertical list items with simulated thumbnail boxes and text bars.
  - **Empty State**: Zero results banner: *"No events found matching 'Techno Fest' in Sasaram. Try broadening your district filter to Patna or Gaya."* Includes `[Clear All Filters]` button.
  - **Active / Populated State**: Reactive list updated via client-side index or fast server search, displaying tag pills and price markers.
  - **Error / Offline State**: Inline alert: *"Search index unreachable. Showing 2 offline cached events matching your query."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/events/search?q={query}&district={district}&maxPrice={price}&tags={tags}`
  - Supabase Full-Text Search via Postgres `to_tsvector('english', title || ' ' || description || ' ' || venue_name)`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface SearchFilterParams {
  query: string;
  district?: string;
  dateRange?: 'TODAY' | 'TOMORROW' | 'WEEKEND' | 'CUSTOM';
  maxPrice?: number;
  features?: Array<'SQUAD_DISCOUNT' | 'PROMOTER_CASH' | 'WRISTBAND_INCLUDED'>;
}

export interface SearchResultItem {
  id: string;
  slug: string;
  title: string;
  venueName: string;
  district: string;
  startDateTime: string;
  minPrice: number;
  highlightedSnippet?: string;
}
```
- **Local Cache & Storage**: Client-side query caching via TanStack Query (staleTime: 60s); recent queries in `localStorage.tick8s_recent_searches`.

### 4. Edge Cases & Resilience Mechanisms
- **Phonetic Spelling Variants**: Regional users searching `"Sasram"`, `"Dehri on son"`, or `"Jenesys"` are handled by Postgres `pg_trgm` fuzzy matching threshold $\ge 0.3$.
- **High Concurrency Rate Limits**: Search queries are throttled via client debounce and backend Redis token bucket (100 req/min per IP).

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Typing response latency $\le 50\text{ ms}$ on budget Android mobile browsers.
- [ ] URL parameters dynamically update (`/search?q=genesis&district=sasaram`) enabling shareable links.
- [ ] Keyboard navigation (Arrow keys + Enter) fully supported for desktop users.
- [ ] Zero layout shift (CLS = 0) when switching between loading and populated states.

---

## Page 03: Event Detail & Performer Showcase
- **Route / File Path**: `apps/web-consumer/app/(discovery)/events/[slug]/page.tsx`
- **Target Persona & Access Level**: Potential Attendee / Student reviewing lineup, schedule, and ticket tiers.
- **Core User Goal**: Evaluate festival details, view performers, compare ticket tiers, and trigger the checkout flow.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Title: `font-display text-3xl sm:text-5xl font-black text-[#F0F4F8]`. Performer names: `font-display text-xl font-bold text-[#00FFA3]`. Ticket tier prices: `font-mono text-2xl font-black text-[#00FFA3]`. Terms & rules: `font-sans text-xs text-[#8B9BB4]`.
- **Geometric Silhouettes**: Floating bottom sticky booking dock on mobile with backdrop blur (`rgba(9, 13, 22, 0.95)`). Performer cards styled with 45° chamfered corners and monochrome-to-color hover filters.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< EXPLORE]                          GENESIS ANNUAL FEST 2026                 [SHARE] [❤️ BOOKMARK]|
+----------------------------------------------------------------------------------------------------+
| [HERO BANNER 16:9 / 3:4 ADAPTIVE]                                                                  |
| Sasaram Sports Stadium • Friday, 14 Nov 2026 • Gates Open 04:00 PM                                 |
| ⚡ Certified by Local Police / SDO NOC Clearance #ROH-2026-NOC-0891                                |
+----------------------------------------------------------------------------------------------------+
| ABOUT THE FESTIVAL                                  | SELECT TICKETS                               |
| 3,500 students. 6 live bands. Food trucks.          | +------------------------------------------+ |
| Celebrating regional youth culture across Rohtas!   | | GENERAL STUDENT PASS                     | |
|                                                     | | ₹199 (Entry to all zones + DJ arena)     | |
| ARTIST LINEUP & SCHEDULE:                           | | 👥 SQUAD DISCOUNT: BUY 4+ GET 20% OFF    | |
| +---------------+ +---------------+ +---------------+ | | [ - ]  [ 4 ]  [ + ]   Total: ₹636.80     | |
| | [PHOTO 1:1]   | | [PHOTO 1:1]   | | [PHOTO 1:1]   | +------------------------------------------+ |
| | The Folk Rock | | DJ Kabir      | | Ananya Sharma | | VIP LOUNGE + WRISTBAND                   | |
| | 06:00 PM Main | | 08:30 PM Arena| | Stand-Up Host | | ₹499 (Front row pit + RFID band)         | |
| +---------------+ +---------------+ +---------------+ | | [ - ]  [ 0 ]  [ + ]                      | |
|                                                     +------------------------------------------+ |
| VENUE LOCATION & DIRECTIONS:                        | ⚡ INGRESS TIME ESTIMATE: <2 mins          | |
| Sasaram Sports Complex, GT Road Bypass, Sasaram BR  | 💵 CASH PROMOTER AVAILABLE AT YOUR CAMPUS  | |
| [📍 Open in Google Maps] [🚨 Safety & Bouncer Rules]| [⚡ PROCEED TO CHECKOUT (₹636.80) →]       | |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `HeroMediaCarousel.tsx`: Multi-ratio media viewer (16:9 desktop, 3:4 mobile) with full-screen lightbox.
  - `PerformerTrackList.tsx`: Grid of artist cards with embedded audio teaser previews.
  - `TicketTierSelector.tsx`: Interactive selector with real-time squad discount recalculations.
  - `NocCompliancePill.tsx`: Verification seal displaying local administration clearance certificate.
  - `StickyCheckoutDock.tsx`: Mobile fixed bottom bar with price total and direct checkout trigger.
- **The 4 Fundamental States**:
  - **Loading State**: Hero banner placeholder shimmer, skeleton cards for 3 artists, skeleton ticket boxes.
  - **Empty State**: (If tickets are sold out) Card replaces quantity counters with: `[🔴 SOLD OUT - Join Waitlist for Flash Drop]`.
  - **Active / Populated State**: Dynamic quantity selection; squad discount banner activates in real-time when total passes $\ge 4$.
  - **Error / Offline State**: Cached view loads from IndexedDB; checkout button triggers offline modal: *"Ticket reservation requires network access. Tap here to retry connection or locate a campus promoter to pay in cash."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/events/by-slug/:slug`
  - Supabase tables: `events`, `ticket_tiers`, `performers`, `sponsors`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface EventDetailPayload {
  id: string;
  slug: string;
  title: string;
  descriptionHtml: string;
  venue: {
    name: string;
    address: string;
    coordinates: { lat: number; lng: number };
    googleMapsUrl: string;
  };
  schedule: Array<{
    startTime: string;
    endTime: string;
    performerName: string;
    stage: string;
  }>;
  ticketTiers: Array<{
    id: string;
    tierName: string;
    price: number;
    capacity: number;
    availableCount: number;
    maxPerOrder: number;
    squadRule?: {
      minQuantity: number;
      discountPercentage: number;
    };
  }>;
  compliance: {
    policeNocNumber: string;
    isVerified: boolean;
  };
}
```
- **Local Cache & Storage**: Cached in Service Worker for 24 hours; ticket hold reservations handled in the next checkout view.

### 4. Edge Cases & Resilience Mechanisms
- **Flash Drops / Sudden Sellouts**: Ticket quantities are checked against Upstash Redis counters prior to initiating checkout to avoid stale browser state.
- **Deep-linking from WhatsApp Posters**: Campaign query parameters (`?ref=priya_chem_batch&promo=JEESQUAD`) are parsed and injected into session state for promoter attribution.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Squad discount calculation updates instantly ($4 \times 199 - 20\% = 636.80$) with tabular font alignment.
- [ ] Verified police NOC badge opens compliance summary modal without redirect.
- [ ] Mobile sticky dock does not obstruct form elements or bottom navigation bars.
- [ ] Page renders correctly on screens as narrow as 360px without horizontal scroll.

---

## Page 04: Smart Checkout & Squad Discount Engine
- **Route / File Path**: `apps/web-consumer/app/(checkout)/checkout/[eventId]/page.tsx`
- **Target Persona & Access Level**: Authenticated student or guest (Phone OTP verification via Clerk).
- **Core User Goal**: Reserve selected tickets, apply automated squad discounts, and choose between instant digital UPI payment, WhatsApp split-pay, or cash via promoter.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Countdown timer: `font-mono text-xl font-bold text-[#FFB800]`. Total due: `font-mono text-3xl font-black text-[#00FFA3]`. Breakdown lines: `font-mono text-sm text-[#8B9BB4]`.
- **Geometric Silhouettes**: Ticket stub order summary featuring cut-out semicircle notches on both sides with dashed perforation lines (`border-dashed border-white/20`). Chamfered payment method selectors.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [← CANCEL ORDER]                 TICK8'S SECURE CHECKOUT                   [🔒 256-BIT ENCRYPTION] |
+----------------------------------------------------------------------------------------------------+
| ⚡ TICKETS RESERVED FOR YOU: [ 14:48 MINUTES REMAINING ] (Redlock Active)                          |
+----------------------------------------------------------------------------------------------------+
| ATTENDEE DETAILS                                    | ORDER SUMMARY & PRICE BREAKDOWN              |
| Full Name: [ Rahul Kumar                         ]  | +------------------------------------------+ |
| Mobile (WhatsApp): [ +91 98765 43210             ]  | | GENESIS FEST 2026 - TICKET STUB          | |
| Coaching / College: [ Resonance Sasaram Batch A  ]  | | Tier: General Student Pass               | |
|                                                     | | Quantity: 4 Passes                       | |
| SELECT PAYMENT METHOD:                              | | - - - - - - - - - - - - - - - - - - - -  | |
| (*) ⚡ Instant UPI (PhonePe, GPay, Paytm)           | | Base Price (4 x ₹199):          ₹796.00  | |
| ( ) 👥 Split with Friends via WhatsApp Intent       | | Squad Discount (20% OFF):      -₹159.20  | |
| ( ) 💵 Pay Cash to Campus Promoter (Priya Verma)     | | Subtotal:                       ₹636.80  | |
|                                                     | | Platform Convenience Fee (6%):   ₹38.20  | |
| [ ] I agree to Venue Entry & Bouncer Rules          | | Total Payable:                  ₹675.00  | |
|                                                     +------------------------------------------+ |
| [⚡ PAY ₹675.00 VIA UPI NOW (Chamfered Mint Button)]                                                |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `RedlockCountdownTimer.tsx`: 15-minute countdown clock synchronizing with backend Upstash Redis TTL.
  - `TicketStubSummary.tsx`: Perforated physical-style ticket stub displaying itemized financial breakdown.
  - `PaymentRailSelector.tsx`: Radio-card selector for Instant UPI, WhatsApp Split-Pay, and Campus Cash.
  - `CoachingRegistryAutofill.tsx`: Predictive dropdown of regional colleges and coaching batches.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmering ticket stub with pulsating countdown placeholder and disabled button.
  - **Empty State**: (If session expires) Modal overlay: *"Your 15-minute reservation hold has expired. The tickets have been released back to the general pool."* with CTA `[Re-select Tickets]`.
  - **Active / Populated State**: Interactive inputs with instantaneous calculation updates and live validation icons.
  - **Error / Offline State**: Amber banner: *"Payment gateway unreachable. Please retry or choose 'Pay Cash to Campus Promoter'."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `POST /api/v1/orders/initiate` (Creates draft order and locks seats in Redis).
  - Redis Key: `ticket:hold:{event_id}:{ticket_type_id}:{user_id}` (15-min TTL).
- **Payload Schema / TypeScript Interface**:

```typescript
export interface OrderInitiateRequest {
  eventId: string;
  tierId: string;
  quantity: number;
  attendeeName: string;
  attendeePhone: string;
  institutionName?: string;
  promoterCode?: string;
  paymentRail: 'INSTANT_UPI' | 'WHATSAPP_SPLIT' | 'PROMOTER_CASH';
}

export interface OrderInitiateResponse {
  orderId: string;
  holdExpiresAt: string;
  financials: {
    baseAmount: number;
    discountAmount: number;
    platformFee: number;
    totalAmount: number;
  };
  paymentIntent?: {
    upiPayloadString: string; // upi://pay?pa=...
    razorpayOrderId?: string;
  };
}
```
- **Local Cache & Storage**: Draft order state saved in `sessionStorage.tick8s_active_order`.

### 4. Edge Cases & Resilience Mechanisms
- **Concurrent Flash-Hold Collisions**: Handled by Upstash Redis distributed lock (`redlock`). If capacity drops to zero between selection and initiation, API returns HTTP 409 Conflict with descriptive message.
- **UPI Deep-Link Failure on Desktop**: If user selects UPI on desktop, system dynamically renders a desktop QR code canvas for mobile scanning.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] 15-minute timer counts down accurately to $00:00$ and triggers seat release webhook.
- [ ] Convenience fee calculates at exactly 6% of discounted subtotal ($\text{₹}636.80 \times 0.06 = \text{₹}38.20$).
- [ ] Selecting "Pay Cash to Campus Promoter" redirects to authorized promoter locator screen.
- [ ] Form prevents submission if mandatory phone number fails Indian 10-digit regex (`^[6-9]\d{9}$`).

---

## Page 05: Viral WhatsApp Split-Payment Modal / Screen
- **Route / File Path**: `apps/web-consumer/app/(checkout)/checkout/[eventId]/split/page.tsx`
- **Target Persona & Access Level**: Squad Leader / Student Organizer booking passes on behalf of 3-5 classmates.
- **Core User Goal**: Input friends' WhatsApp numbers, dispatch automated UPI payment links, and track real-time settlement progress before tickets are confirmed.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Status headers: `font-display text-2xl font-bold text-[#F0F4F8]`. Per-person share: `font-mono text-2xl font-bold text-[#00FFA3]`. Timer: `font-mono text-sm text-[#FFB800]`. Friend status checkmarks: `font-mono text-xs text-[#00FFA3]`.
- **Geometric Silhouettes**: Progress circle tracking overall payment completion. Friend input cards with 45° chamfered corners and glass opacity (`rgba(18, 26, 43, 0.75)`).
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [← CANCEL SPLIT]              VIRAL WHATSAPP SQUAD SPLIT-PAY               [⏳ 28:14 REMAINING]    |
+----------------------------------------------------------------------------------------------------+
| ⚡ SQUAD RULE APPLIED: 20% DISCOUNT UNLOCKED! (4 Passes @ ₹168.75 each)                             |
| Total Order: ₹675.00  | Settled So Far: ₹337.50 (2/4 Paid) [████████████░░░░░░░░░░░░] 50%          |
+----------------------------------------------------------------------------------------------------+
| SQUAD PARTICIPANTS & REAL-TIME INGRESS:                                                            |
| +------------------------------------------------------------------------------------------------+ |
| | 1. Rahul Kumar (You - Squad Leader)                                         STATUS: ✅ PAID    | |
| |    Share: ₹168.75 • Settled via PhonePe UPI • Ref: UPI-849102                                  | |
| +------------------------------------------------------------------------------------------------+ |
| | 2. Amit Singh (+91 98350 11223)                                             STATUS: ✅ PAID    | |
| |    Share: ₹168.75 • Settled via GPay • Ref: UPI-993012                                         | |
| +------------------------------------------------------------------------------------------------+ |
| | 3. Rohit Verma (+91 94700 88291)                                            STATUS: ⏳ PENDING | |
| |    Share: ₹168.75 • WhatsApp Payment Link Dispatched (12m ago)                                 | |
| |    [📲 Nudge on WhatsApp]  [📋 Copy Payment Link]  [💵 Pay on Their Behalf]                    | |
| +------------------------------------------------------------------------------------------------+ |
| | 4. Vikash Pandey (+91 91220 44556)                                          STATUS: ⏳ PENDING | |
| |    Share: ₹168.75 • Link Clicked, Waiting for UPI Approval                                     | |
| |    [📲 Nudge on WhatsApp]  [📋 Copy Payment Link]  [💵 Pay on Their Behalf]                    | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| 💡 If any member fails to pay within 30 minutes, tickets are released and paid funds refunded.      |
| [⚡ PAY REMAINING BALANCE (₹337.50) TO SECURE ALL PASSES NOW]                                      |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `SplitProgressBar.tsx`: Visual progress meter showing settled fraction and remaining balance.
  - `ParticipantRosterRow.tsx`: Participant card with real-time status pill (`PAID`, `PENDING`, `EXPIRED`).
  - `WhatsAppNudgeButton.tsx`: Pre-filled deep-link generator for instant WhatsApp messaging (`https://wa.me/...`).
  - `TakeoverPaymentModal.tsx`: Allows the squad leader to pay any outstanding amount directly.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer cards with pulsing progress bar and disabled nudge buttons.
  - **Empty State**: (If zero friends added) Input form: *"Add at least 3 friends' WhatsApp numbers to activate the 20% Squad Discount."*
  - **Active / Populated State**: Live WebSocket connection listening for incoming UPI webhook settlements; rows animate to green checkmarks upon settlement.
  - **Error / Offline State**: Banner: *"Real-time sync paused. Checking UPI gateway status..."* with manual `[Refresh Status]` trigger.

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/orders/split-status/:orderId`
  - WebSocket: `/ws/v1/orders/:orderId/split-stream`
  - Supabase table: `order_splits` (tracks individual phone numbers, amounts, and settlement timestamps).
- **Payload Schema / TypeScript Interface**:

```typescript
export interface SplitPaymentStatus {
  orderId: string;
  totalSeats: number;
  perSeatAmount: number;
  totalOrderAmount: number;
  totalSettledAmount: number;
  expiresAt: string;
  participants: Array<{
    userId?: string;
    phone: string;
    name: string;
    status: 'PAID' | 'PENDING' | 'FAILED';
    upiReference?: string;
    paidAt?: string;
  }>;
}
```
- **Local Cache & Storage**: Active split order stored in `sessionStorage.tick8s_split_state`.

### 4. Edge Cases & Resilience Mechanisms
- **Partial Payment Expiry**: When the 30-minute window closes with partial settlement, an automated background job (Upstash QStash) releases the seats and initiates automated refunds to the squad members who already paid.
- **Duplicate UPI Attempts**: Idempotency keys (`order_split_{orderId}_{phone}`) ensure duplicate UPI callbacks do not double-credit payments.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] WebSocket delivers payment confirmation within $\le 500\text{ ms}$ of Razorpay webhook receipt.
- [ ] WhatsApp deep-link correctly encodes Indian rupee amount and localized event invite text.
- [ ] Squad leader can successfully pay remaining balance in a single transaction.
- [ ] All 4 passes generate unique cryptographic tokens once the order hits 100% completion.

---

## Page 06: Digital Pass & Vault Wallet
- **Route / File Path**: `apps/web-consumer/app/(wallet)/tickets/[ticketId]/page.tsx`
- **Target Persona & Access Level**: Ticket Holder / Student at the venue gate; Public access with signed token or Authenticated Clerk User.
- **Core User Goal**: Present an anti-screenshot, offline-resilient digital pass at the gate with a dynamic 15-second rotating TOTP QR code.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Pass title: `font-display text-2xl font-black text-[#F0F4F8]`. Attendee name: `font-display text-lg font-bold text-[#00FFA3]`. Rotating hash: `font-mono text-xs text-[#8B9BB4]`. Countdown bar: `bg-[#00FFA3] h-1.5 transition-all duration-1000 ease-linear`.
- **Geometric Silhouettes**: Physical ticket stub with dual semicircular notches, cut chamfer corners, and a central glowing QR container framed in dark glass (`rgba(18, 26, 43, 0.9)`).
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< MY WALLET]                    GENESIS ANNUAL FEST 2026                 [📲 ADD TO GOOGLE WALLET]|
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|    +------------------------------------------------------------------------------------------+    |
|    |  TICK8'S DIGITAL PASS #T8-2026-9481              |  GATE: GATE 2 (MAIN STADIUM INGRESS)  |    |
|    |  GENERAL STUDENT PASS • TIER 1                   |  SEAT / TIER: SQUAD GENERAL (ZONE A)  |    |
|    |--------------------------------------------------+---------------------------------------|    |
|    |                                                                                          |    |
|    |                      [████████████████████████████████████]                              |    |
|    |                      [██  ████████  ██  ██  ████████  ████]                              |    |
|    |                      [██  ██    ██  ██  ██  ██    ██  ████]                              |    |
|    |                      [██  ████████  ██  ██  ████████  ████]                              |    |
|    |                      [████████████████████████████████████]                              |    |
|    |                      [██  ██  ████  ██  ██  ██  ████  ████]                              |    |
|    |                      [████████████████████████████████████]                              |    |
|    |                                                                                          |    |
|    |  [🔄 QR ROTATES IN: 11s] [========================......] (RFC 6238 TOTP Dynamic Hash)   |    |
|    |  CURRENT HASH: 9a7f-4b2e-8c1d-00e4 (Valid for single gate scan only)                    |    |
|    |                                                                                          |    |
|    |  ATTENDEE: RAHUL KUMAR                |  STUDENT ID: RES-2026-8812                       |    |
|    |  ENTRY STATUS: 🟢 READY FOR SCAN      |  ISSUED VIA: AMBASSADOR PRIYA (CASH)             |    |
|    |                                                                                          |    |
|    |  [ - - - - - - - - - - - - - - CUT / SCAN HERE - - - - - - - - - - - - - - - - - - - - ] |    |
|    |                                                                                          |    |
|    |  ⚡ 100% OFFLINE RESILIENT: This pass works without internet at the gate.                |    |
|    |  ⚠️ SCREENSHOTS DO NOT WORK: Dynamic rotating code prevents pass duplication.             |    |
|    +------------------------------------------------------------------------------------------+    |
|                                                                                                    |
|  [📥 DOWNLOAD PDF FOR BACKUP]        [📍 VENUE GATE DIRECTIONS]        [🚨 EMERGENCY BOUNCER SOS]  |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `TotpQrCanvas.tsx`: High-contrast vector canvas rendering 15-second rotating RFC 6238 TOTP codes derived from attendee secret.
  - `RotatingProgressBar.tsx`: 15-second countdown bar with smooth CSS hardware transforms.
  - `OfflinePassStorageIndicator.tsx`: Green badge verifying that pass cryptographic payload is stored safely in local IndexedDB.
  - `ScreenshotWarningModal.tsx`: Detects window blur/screenshot gestures and warns user about anti-replay security.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmering ticket container with pulsating QR frame.
  - **Empty State**: (If ticket ID invalid/revoked) Alert box: *"Pass not found or revoked by organizer. Contact support or your campus ambassador."*
  - **Active / Populated State**: Dynamic QR code rendering continuously even without an active internet connection.
  - **Error / Offline State**: Pass displays seamlessly in 100% offline mode via client-side TOTP calculation engine (`@otplib/core`).

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/tickets/:ticketId/pass`
  - Supabase table: `tickets` (contains encrypted TOTP secret seed `totp_secret_seed`).
- **Payload Schema / TypeScript Interface**:

```typescript
export interface DigitalPassPayload {
  ticketId: string;
  serialNumber: string;
  eventId: string;
  eventTitle: string;
  venueName: string;
  gateName: string;
  tierName: string;
  attendeeName: string;
  studentId?: string;
  totpSecret: string; // Stored in IndexedDB for offline rotation
  scanStatus: 'VALID' | 'SCANNED' | 'REVOKED';
  scannedAt?: string;
}
```
- **Local Cache & Storage**: Encrypted storage in `IndexedDB (tick8s_vault)` using Web Crypto API.

### 4. Edge Cases & Resilience Mechanisms
- **Zero Cellular Reception at Stadium**: Client uses stored `totpSecret` and local device clock to generate valid TOTP codes offline.
- **Device Time Drifts**: Client computes drift relative to server time upon initial sync and applies delta $\Delta t$ to TOTP timestamp.
- **Screenshot Forwarding Fraud**: Static screenshots are rejected at the gate because scanner verifies that the scanned TOTP code matches the current 15-second window.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] QR code updates exactly every 15 seconds with a seamless transition.
- [ ] Pass loads and displays functional QR code when device is placed in Airplane Mode.
- [ ] High contrast ratio ($\ge 7:1$) ensures QR readability under direct sunlight or nighttime strobe lights.
- [ ] Google Wallet pass file (.pkpass) generates with verified cryptographic signature.

---

## Page 07: User Profile & Historical Ledger
- **Route / File Path**: `apps/web-consumer/app/(profile)/profile/page.tsx`
- **Target Persona & Access Level**: Authenticated User (Student / Regular Attendee).
- **Core User Goal**: View purchase history, access previous festival passes, download GST invoices, and manage student credentials.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Section header: `font-display text-2xl font-bold text-[#F0F4F8]`. Wallet balance: `font-mono text-3xl font-extrabold text-[#00FFA3]`. Transaction timestamps: `font-mono text-xs text-[#8B9BB4]`.
- **Geometric Silhouettes**: Profile header card framed in glass with chamfered top edge. Historical ticket stubs rendered as miniature interactive badges.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [TICK8'S]                      MY TICK8'S PROFILE & VAULT                      [⚙️ SETTINGS] [LOGOUT]|
+----------------------------------------------------------------------------------------------------+
| +------------------------------------------------------------------------------------------------+ |
| | [AVATAR]  Rahul Kumar                                         STUDENT STATUS: 🟢 VERIFIED      | |
| |           +91 98765 43210 • rahul.resonance@gmail.com         CAMPUS: Resonance Sasaram Batch A | |
| |           Member since: Oct 2026 | Active Passes: 1           [✏️ Edit Profile]                 | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| NAVIGATION: [🎟️ Active & Upcoming Passes (1)]   [📜 Historical Events (2)]   [🧾 Invoices & Receipts]|
+----------------------------------------------------------------------------------------------------+
| ACTIVE PASSES:                                                                                     |
| +------------------------------------------------------------------------------------------------+ |
| | [THUMB]  GENESIS ANNUAL FEST 2026                             STATUS: 🟢 VALID (NOT SCANNED)   | |
| |          Sasaram Sports Complex • Fri, 14 Nov 2026            TIER: Squad General (4 Passes)   | |
| |          Total Paid: ₹675.00 via UPI                          [⚡ OPEN DIGITAL PASS VAULT →]   | |
| +------------------------------------------------------------------------------------------------+ |
|                                                                                                    |
| PAST EVENTS & FESTIVAL MEMORIES:                                                                  |
| +------------------------------------------------------------------------------------------------+ |
| | [THUMB]  SASARAM YOUTH DANDIYA NIGHT 2026                     ATTENDED: 22 Oct 2026            | |
| |          Hotel Maurya Lawns • Entry Scanned at 07:14 PM       [📸 View Event Photo Gallery]    | |
| +------------------------------------------------------------------------------------------------+ |
| | [THUMB]  STAND-UP COMEDY NIGHT SASARAM                        ATTENDED: 15 Aug 2026            | |
| |          Town Hall Auditorium • Entry Scanned at 06:45 PM     [🧾 Download GST Invoice]        | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `ProfileBadgeHeader.tsx`: User credentials, campus affiliation, and verification badge.
  - `ActiveTicketVaultRail.tsx`: High-priority card carousel of upcoming event passes.
  - `EventHistoryTable.tsx`: Filterable list of past attended events and memory archives.
  - `InvoiceDownloadTrigger.tsx`: Generates PDF receipts and GST breakdown documents.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer profile banner with skeleton ticket list items.
  - **Empty State**: (If user has no bookings) Banner: *"You haven't booked any event passes yet. Check out what's happening in Sasaram this weekend!"* with CTA `[Explore Events]`.
  - **Active / Populated State**: Interactive list with one-tap access to active digital pass QR codes.
  - **Error / Offline State**: Offline mode banner with access to locally stored cached passes.

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/users/me/profile`
  - `GET /api/v1/users/me/orders`
  - Supabase tables: `users`, `orders`, `tickets`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface UserProfileResponse {
  userId: string;
  fullName: string;
  phone: string;
  email?: string;
  institutionName?: string;
  isStudentVerified: boolean;
  upcomingTickets: Array<{
    ticketId: string;
    eventId: string;
    eventTitle: string;
    venueName: string;
    startDateTime: string;
    tierName: string;
  }>;
  pastEvents: Array<{
    eventId: string;
    eventTitle: string;
    attendedDate: string;
    scanTimestamp?: string;
  }>;
}
```
- **Local Cache & Storage**: Profile metadata cached in `localStorage.tick8s_user_profile`.

### 4. Edge Cases & Resilience Mechanisms
- **Phone Number Updates**: Changing phone numbers requires Clerk SMS OTP verification to prevent unauthorized ticket vault takeovers.
- **Offline Historical Receipts**: Previously generated invoice PDFs are stored in Service Worker cache for immediate offline viewing.
- **DPDP Act (2023) Statutory Privacy & Account Erasure**:
  - `DataPrivacyControlsDrawer.tsx`: Provides full user autonomy over personal identifying information under India's DPDP Act (2023).
  - *Data Portability*: 1-click `[Download My Data Archive]` exporting a signed JSON archive of all profile records, past orders, and ticket hashes.
  - *1-Click Right to Erasure*: `[Erase My Account & Personal Data]` opens a destructive modal verifying that the user has ₹0 outstanding promoter cash float and no active live hosted events. Upon confirmation, dispatches `DELETE /api/v1/users/me`, which scrubs name, phone, email, and roll number while retaining pseudonymized financial audit entries for mandatory 8-year GST compliance. Shows downloadable cryptographic certificate hash receipt.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Active passes open the digital QR pass view within $\le 100\text{ ms}$.
- [ ] GST invoice downloads correctly with SAC code 9996 and 18% GST calculation.
- [ ] Student verification badge reflects actual database state (`is_student_verified`).
- [ ] DPDP Act 2023 1-click account erasure successfully anonymizes user PII and revokes Clerk credentials while retaining required GST order records.
- [ ] Logout clears all sensitive session tokens and local IndexedDB ticket keys.

---

# 🎟️ APPLICATION SUITE 2: PROMOTER POS & AMBASSADOR APP (`apps/pwa-promoter`)

---

## Page 08: Promoter Dashboard & Quota Leaderboard
- **Route / File Path**: `apps/pwa-promoter/app/(dashboard)/promoter/dashboard/page.tsx`
- **Target Persona & Access Level**: Campus Ambassador / Student Promoter (e.g., Priya Verma, 19, Coaching Batch Coordinator); Authenticated Promoter Role.
- **Core User Goal**: Monitor live sales numbers, track remaining ticket quota, view earned commissions, and inspect the campus leaderboard.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Quota numbers: `font-mono text-4xl font-black text-[#00FFA3]`. Cash in hand: `font-mono text-2xl font-bold text-[#FFB800]`. Leaderboard ranks: `font-mono text-lg font-bold text-[#F0F4F8]`.
- **Geometric Silhouettes**: Chamfered metric cards with glowing neon borders. Circular progress radial meter displaying sold quota percentage.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [T8 PROMOTER POS]       AMBASSADOR: PRIYA VERMA (RESONANCE BATCH)            [🔔 2] [⚙️ SETTINGS]   |
+----------------------------------------------------------------------------------------------------+
| ⚡ GENESIS ANNUAL FEST 2026 - SALES CAMPAIGN                                                       |
| +-------------------------------+ +-------------------------------+ +----------------------------+ |
| | TICKETS SOLD                  | | CASH FLOAT IN HAND            | | COMMISSION EARNED          | |
| | 38 / 50 (76% Quota)           | | ₹7,562.00                     | | ₹756.20 (10% Commission)   | |
| | [█████████████████░░░░]       | | Float Cap: ₹10,000 (75% Used) | | Ready for Payout           | |
| +-------------------------------+ +-------------------------------+ +----------------------------+ |
+----------------------------------------------------------------------------------------------------+
| QUICK ACTIONS:                                                                                     |
| [⚡ + ISSUE CASH TICKET IN 10s (POS)]    [📲 GENERATE WHATSAPP PROMO LINK]    [🤝 SETTLE CASH FLOAT]|
+----------------------------------------------------------------------------------------------------+
| 🏆 SASARAM CAMPUS AMBASSADOR LEADERBOARD (LIVE):                                                    |
| RANK  AMBASSADOR NAME         CAMPUS / COACHING               TICKETS SOLD    COMMISSION           |
| 🥇 1. Priya Verma (You)       Resonance Sasaram Batch A       38 Passes       ₹756.20              |
| 🥈 2. Aman Tiwari             Allen Career Institute Sasaram  31 Passes       ₹620.00              |
| 🥉 3. Sneha Gupta             Shershah Engineering College    24 Passes       ₹480.00              |
|    4. Vikash Kumar            PhysicsWallah Vidyapeeth        19 Passes       ₹380.00              |
+----------------------------------------------------------------------------------------------------+
| RECENT ACTIVITY:                                                                                   |
| • 12 mins ago: Issued 2x General Pass to Ankit Raj (₹398.00 Cash Collected)                       |
| • 45 mins ago: Online booking via your link: Saurav Mehra (₹199.00 UPI)                            |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `QuotaRadialMeter.tsx`: Circular animated radial dial tracking sold tickets against target quota.
  - `CashFloatWarningPill.tsx`: Dynamic badge that turns Cyber Amber at 70% float and Neon Crimson at 90% float.
  - `LiveLeaderboardTable.tsx`: Real-time ranking table with micro-animations on rank changes.
  - `QuickPosFloatingCta.tsx`: Persistent high-contrast bottom action button for rapid ticket issuance.
- **The 4 Fundamental States**:
  - **Loading State**: Pulsing skeleton metrics boxes and shimmering leaderboard table.
  - **Empty State**: (If new promoter) Welcome onboarding card: *"Welcome to Tick8's Ambassador Crew! Your initial quota is 50 passes. Start by sharing your WhatsApp link or issuing tickets via cash."*
  - **Active / Populated State**: Live metrics reacting to WebSocket ticket issue events.
  - **Error / Offline State**: Banner: *"Offline mode active: You can still issue cash tickets up to your local float limit."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/promoters/dashboard`
  - Supabase tables: `promoters`, `orders`, `commission_ledgers`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface PromoterDashboardResponse {
  promoterId: string;
  name: string;
  assignedEventId: string;
  eventTitle: string;
  quotaAssigned: number;
  quotaSold: number;
  currentCashFloat: number;
  maxFloatLimit: number;
  commissionRate: number; // 0.10 for 10%
  totalCommissionEarned: number;
  leaderboardRank: number;
  leaderboard: Array<{
    rank: number;
    promoterName: string;
    campusName: string;
    ticketsSold: number;
  }>;
}
```
- **Local Cache & Storage**: Cached in PWA `localStorage.tick8s_promoter_metrics`.

### 4. Edge Cases & Resilience Mechanisms
- **Float Cap Approaching (₹10,000 Limit)**: When cash float exceeds ₹9,000, UI flashes Amber warning and prompts promoter to initiate a settlement handshake with the host.
- **Concurrent Leaderboard Shifts**: Ranks update smoothly using `framer-motion` layout animations without jarring re-renders.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Sold quota percentage and progress bar calculate accurately.
- [ ] Cash float updates instantly after cash ticket issuance.
- [ ] Float cap warning appears when balance exceeds 80% of limit.
- [ ] Offline indicator accurately reflects network connectivity state.

---

## Page 09: Affiliate Link Generator & WhatsApp Promo Hub
- **Route / File Path**: `apps/pwa-promoter/app/(marketing)/promoter/links/page.tsx`
- **Target Persona & Access Level**: Campus Ambassador / Student Promoter.
- **Core User Goal**: Create customized campaign links, download localized WhatsApp promo graphics, and share pre-drafted Hindi/English marketing copy.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Promo headline: `font-display text-xl font-bold text-[#F0F4F8]`. Campaign link: `font-mono text-sm text-[#00FFA3]`. Copy snippets: `font-sans text-sm text-[#8B9BB4]`.
- **Geometric Silhouettes**: Pre-formatted WhatsApp message preview card styled like a mobile chat bubble with chamfered borders. Downloadable poster cards with 9:16 aspect ratio markers.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< DASHBOARD]                    WHATSAPP PROMO & AFFILIATE HUB               [🔗 3 ACTIVE LINKS]  |
+----------------------------------------------------------------------------------------------------+
| YOUR MASTER AFFILIATE LINK:                                                                        |
| +------------------------------------------------------------------------------------------------+ |
| | https://tick8s.com/events/genesis-2026?ref=priya_resonance_batch                                | |
| | [📋 COPY LINK]               [📲 1-CLICK SHARE TO WHATSAPP]             [🖼️ QR STICKER PNG]     | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| CAMPAIGN LINK CUSTOMIZER:                                                                          |
| Campaign Tag: [ JEE_Batch_Morning      ]  Discount: [ 10% Batch Discount (Auto-Applied) ▼ ]     |
| [⚡ CREATE NEW TRACKED LINK]                                                                        |
+----------------------------------------------------------------------------------------------------+
| READY-TO-SHARE WHATSAPP PROMO TEMPLATES:                                                           |
| +------------------------------------------------------------------------------------------------+ |
| | 🟢 TEMPLATE 1: HINDI/HINGLISH HOSTEL BLAST                                                     | |
| | "Bhai Genesis Fest 2026 ke passes out ho gaye hain! ⚡ Mere link se book karo aur squad pass   | |
| | mein flat 20% OFF pao. Agar cash dena hai toh mujhe library mein milo. Link: https://... "      | |
| | [📲 Share to WhatsApp Status]    [📋 Copy Message Text]                                        | |
| +------------------------------------------------------------------------------------------------+ |
| | 🟢 TEMPLATE 2: OFFICIAL COLLEGE GROUP BROADCAST                                                 | |
| | "Official Notice: Genesis Annual Fest 2026 tickets are now live. Certified by Police & SDO NOC.  | |
| | Book early to secure front-row wristbands. Link: https://... "                                 | |
| | [📲 Share to WhatsApp Group]     [📋 Copy Message Text]                                        | |
| +------------------------------------------------------------------------------------------------+ |
| DOWNLOADABLE WHATSAPP STORY POSTERS (WITH EMBEDDED AFFILIATE QR):                                  |
| [🖼️ Poster 1: EDM Night (9:16)]    [🖼️ Poster 2: Band Lineup (9:16)]    [🖼️ Poster 3: Squad Pass]   |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `MasterAffiliateLinkBox.tsx`: One-tap copy box with animated feedback tooltip.
  - `WhatsAppDeepLinkCard.tsx`: Formatted message templates with direct WhatsApp Web / Native intent triggers.
  - `DynamicPosterQrInjector.tsx`: Client-side canvas utility that stamps promoter's affiliate QR code directly onto festival marketing posters.
  - `CampaignTagCreator.tsx`: Form to append custom tracking parameters for specific student hostels or coaching classes.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer cards for link box and poster thumbnails.
  - **Empty State**: (If no custom links) Master link displayed with option to generate custom tags.
  - **Active / Populated State**: Interactive buttons for instant WhatsApp broadcast and clipboard copy.
  - **Error / Offline State**: Warning banner: *"Poster generator requires network to download high-resolution templates."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/promoters/affiliate-links`
  - `POST /api/v1/promoters/affiliate-links/create`
  - Supabase table: `promoter_links`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface AffiliateLinkItem {
  id: string;
  campaignTag: string;
  fullUrl: string;
  clicksCount: number;
  conversionsCount: number;
  totalRevenueGenerated: number;
  createdAt: string;
}
```
- **Local Cache & Storage**: Saved link history stored in `localStorage.tick8s_promoter_links`.

### 4. Edge Cases & Resilience Mechanisms
- **WhatsApp String Encoding**: Template text properly escapes Hindi unicode characters and URL query delimiters to prevent link breakage.
- **Low Memory Devices**: Canvas image compositing runs at scaled 1080x1920 resolution without crashing budget Android WebViews.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Tapping "Copy Link" copies URL to clipboard with visual toast confirmation.
- [ ] WhatsApp intent opens WhatsApp with pre-filled message text on mobile.
- [ ] Generated posters contain scannable QR codes that resolve to the promoter's affiliate URL.
- [ ] Click counts update within $\le 5\text{ seconds}$ of link visits.

---

## Page 10: Digital POS In-Person Cash / UPI Terminal
- **Route / File Path**: `apps/pwa-promoter/app/(pos)/promoter/pos/page.tsx`
- **Target Persona & Access Level**: Campus Ambassador issuing tickets in-person to a student buyer; Authenticated Promoter Role.
- **Core User Goal**: Issue an official digital festival ticket to a buyer in under 10 seconds via physical paper cash or direct UPI.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Rapid input fields: `font-mono text-xl text-[#F0F4F8]`. Price total: `font-mono text-3xl font-black text-[#00FFA3]`. Cash collected badge: `bg-[#00FFA3] text-[#090D16] font-mono font-black text-sm px-3 py-1`.
- **Geometric Silhouettes**: High-contrast, touch-optimized numeric keypad and chamfered quantity toggles designed for rapid one-handed mobile operation.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< DASHBOARD]                   10-SECOND RAPID POS TERMINAL              [FLOAT: ₹7,562 / ₹10k]   |
+----------------------------------------------------------------------------------------------------+
| STEP 1: SELECT TICKET TIER & QUANTITY                                                              |
| [● GENERAL PASS - ₹199]           [  VIP PASS - ₹499  ]           [  SQUAD PASS (4x) - ₹636.80  ]  |
|                                                                                                    |
| QUANTITY:   [ - ]     [  2 PASSES  ]     [ + ]        TOTAL TO COLLECT: ₹398.00                    |
+----------------------------------------------------------------------------------------------------+
| STEP 2: BUYER DETAILS (RAPID CAPTURE)                                                              |
| Buyer Mobile (WhatsApp)*: [ +91 98350 22114                                                      ] |
| Buyer Full Name (Optional): [ Amit Kumar                                                          ] |
| Coaching / College: [ Shershah College, Sasaram                                                 ▼ ] |
+----------------------------------------------------------------------------------------------------+
| STEP 3: SELECT PAYMENT MODE                                                                        |
| [💵 PHYSICAL CASH COLLECTED (₹398)]          [⚡ DIRECT UPI TO PROMOTER PHONEPE]                    |
+----------------------------------------------------------------------------------------------------+
| ⚡ TICK8'S INSTANT DISPATCH GUARANTEE:                                                             |
| Upon tapping Issue, the buyer receives their official pass instantly via WhatsApp & SMS.          |
|                                                                                                    |
| [⚡ CONFIRM CASH & ISSUE PASS NOW (₹398) →]                                                        |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `RapidTierSelectorGrid.tsx`: Large touch targets for fast ticket tier selection.
  - `QuickPhoneInput.tsx`: Auto-formatting phone number input with Indian carrier validation.
  - `CashCollectionVerificationModal.tsx`: High-visibility confirmation dialogue to prevent accidental cash entries.
  - `InstantTicketDispatchWorker.tsx`: Client-side dispatch coordinator triggering WhatsApp notification and local ledger recording.
- **The 4 Fundamental States**:
  - **Loading State**: Disabled issue button with spinner during ticket token generation.
  - **Empty State**: (If promoter float is full) Screen locks with warning: *"Cash Float Limit Reached (₹10,000). You must settle collected cash with the event host before issuing more tickets."*
  - **Active / Populated State**: Responsive form with real-time total recalculation and validation.
  - **Error / Offline State**: Offline mode active: POS issues tickets using local offline quota and saves transaction to IndexedDB for sync when network returns.

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `POST /api/v1/promoters/pos/issue-cash-ticket`
  - Supabase tables: `orders`, `tickets`, `cash_float_transactions`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface IssueCashTicketRequest {
  promoterId: string;
  eventId: string;
  tierId: string;
  quantity: number;
  buyerPhone: string;
  buyerName?: string;
  buyerInstitution?: string;
  paymentMethod: 'CASH' | 'DIRECT_UPI';
  collectedAmount: number;
  clientTimestamp: string;
}

export interface IssueCashTicketResponse {
  ticketIds: string[];
  orderId: string;
  whatsAppStatus: 'DISPATCHED' | 'QUEUED';
  newCashFloatBalance: number;
}
```
- **Local Cache & Storage**: Pending offline sales stored in `IndexedDB (tick8s_pos_offline_sales)`.

### 4. Edge Cases & Resilience Mechanisms
- **Total Network Blackout During Cash Sale**: The PWA generates an offline cryptographically signed receipt code and issues the ticket locally from the promoter's pre-allocated offline quota. Transaction syncs automatically when network reconnects.
- **Wrong Phone Number Input**: Promoter can trigger an instant SMS/WhatsApp re-dispatch within 2 minutes of sale from the transaction confirmation banner.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Complete cash transaction completes in $\le 8\text{ seconds}$ from initial tap to confirmation.
- [ ] Buyer receives official WhatsApp ticket pass within $\le 5\text{ seconds}$ of network receipt.
- [ ] Promoter cash float updates immediately in state without requiring page reload.
- [ ] Attempting to issue tickets when float cap is exceeded hard-blocks the transaction.

---

## Page 11: Cash Float Meter & Daily Host Settlement Handshake
- **Route / File Path**: `apps/pwa-promoter/app/(settlement)/promoter/settlement/page.tsx`
- **Target Persona & Access Level**: Campus Ambassador meeting the event host at the end of the day; Authenticated Promoter Role.
- **Core User Goal**: Settle physical cash collected with the host using a secure 6-digit cryptographic TOTP handshake and reset cash float meter.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Cash balance: `font-mono text-4xl font-black text-[#FFB800]`. Handshake OTP: `font-mono text-3xl font-black tracking-widest text-[#00FFA3]`. Audit labels: `font-mono text-xs text-[#8B9BB4]`.
- **Geometric Silhouettes**: Dual-card handshake interface. Top card displays financial reconciliation breakdown; bottom card renders glowing cryptographic settlement OTP with circular timer.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< DASHBOARD]                   HOST CASH SETTLEMENT HANDSHAKE             [🔒 ENCRYPTED ESCROW]   |
+----------------------------------------------------------------------------------------------------+
| 💵 CASH FLOAT AUDIT SUMMARY                                                                        |
| Total Physical Cash Collected Today:                          ₹7,562.00                            |
| Less: Promoter Commission Retained (10%):                    -₹756.20                              |
| NET CASH TO HAND OVER TO HOST:                                ₹6,805.80                            |
+----------------------------------------------------------------------------------------------------+
| 🤝 SECURE CRYPTOGRAPHIC HANDSHAKE PROCESS:                                                         |
| Step 1: Hand over ₹6,805.80 in physical paper currency to the event host (Aarav Sharma).          |
| Step 2: Show this 6-Digit Handshake OTP to the host or scan their Organizer QR:                     |
|                                                                                                    |
|                        +------------------------------------------+                                |
|                        |          7  4  8  9  1  2                |                                |
|                        |   [🔄 CODE EXPIRES IN: 42 SECONDS]       |                                |
|                        +------------------------------------------+                                |
|                                                                                                    |
| Step 3: Once the host inputs this OTP into their Organizer Command Center, your cash float         |
| will reset to ₹0.00 and an official digital settlement receipt will be issued.                     |
+----------------------------------------------------------------------------------------------------+
| [📸 SCAN HOST'S SETTLEMENT QR CODE INSTEAD]                 [🧾 VIEW PAST SETTLEMENT RECEIPTS]     |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `FloatReconciliationSummary.tsx`: Detailed mathematical breakdown of gross cash, commissions, and net remittance.
  - `CryptographicHandshakeOtp.tsx`: 60-second time-based OTP generated via HMAC-SHA256 derived from promoter and host keys.
  - `HostQrScannerModal.tsx`: Camera scanner allowing promoter to scan host's settlement QR as an alternative to manual OTP.
  - `SettlementConfirmedModal.tsx`: Confirmed receipt screen showing settlement timestamp and updated zero-float balance.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmering balance card with loading spinner on OTP container.
  - **Empty State**: (If float is ₹0) Banner: *"Zero Cash Float: You currently have no physical cash to settle with the host."*
  - **Active / Populated State**: Live 60-second OTP countdown and real-time WebSocket listener for host verification callback.
  - **Error / Offline State**: Cryptographic OTP engine operates offline using local private keys; displays offline verification badge.

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/promoters/settlement/summary`
  - `POST /api/v1/promoters/settlement/verify-handshake`
  - Supabase table: `settlement_records`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface SettlementSummaryResponse {
  promoterId: string;
  hostId: string;
  hostName: string;
  grossCashCollected: number;
  commissionRetained: number;
  netCashDue: number;
  unsettledOrdersCount: number;
  currentTotpCode: string;
  expiresInSeconds: number;
}
```
- **Local Cache & Storage**: Settlement receipts stored in `IndexedDB (tick8s_settlement_receipts)`.

### 4. Edge Cases & Resilience Mechanisms
- **Host Network Offline During Settlement**: Handshake OTP can be entered into the Host's offline Android scanner; verification is recorded locally and signed with public/private key pair.
- **Cash Discrepancy at Handover**: Host can enter actual counted cash; system automatically creates an audited variance line item (`cash_variance`).
- **Emergency Event Cancellation & Promoter Cash Refund Mode**:
  - When the event is marked `CANCELLED`, Page 11 dynamically switches into **"Cash Refund Liability Mode"**.
  - Renders the promoter's outstanding cash refund liability (`outstanding_promoter_liability`) derived from `promoter_refund_liabilities`.
  - Provides a rapid OTP refund modal: Promoter enters attendee's Ticket ID and dynamic 6-digit Refund OTP presented on attendee's revoked pass.
  - Calls `POST /api/v1/promoters/refund-settlement` which triggers `reconcile_promoter_cash_refund()`.
  - Atomically decrements promoter liability and physical float, marks ticket `refunded`, and logs double-entry reversal. Prevents duplicate cash claims.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Mathematical formula (`Gross - Commission = Net Due`) computes accurately with exact rupee precision.
- [ ] OTP refreshes smoothly every 60 seconds without visual flicker.
- [ ] Successful handshake resets promoter cash float meter to ₹0.00 immediately.
- [ ] Immutable settlement receipt is generated and downloadable as a PDF.

---

# 🏢 APPLICATION SUITE 3: ORGANIZER COMMAND CENTER (`apps/web-organizer`)

---

## Page 12: Host Workspace & Multi-Tenant Setup
- **Route / File Path**: `apps/web-organizer/app/(dashboard)/organizer/workspaces/page.tsx`
- **Target Persona & Access Level**: Event Convener / Organization Owner (e.g., Aarav Sharma, 21, Convener of Genesis Fest 2026); Clerk Authenticated Admin/Owner.
- **Core User Goal**: Switch between college societies or event organizations, configure workspace profiles, and invite core team members with zero upfront cost.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Organization title: `font-display text-3xl font-extrabold text-[#F0F4F8]`. Active plan pill: `font-mono text-xs text-[#00FFA3] bg-[#00FFA3]/10 border border-[#00FFA3]/30 px-3 py-1 rounded-full`. Metric values: `font-mono text-2xl font-bold text-[#F0F4F8]`.
- **Geometric Silhouettes**: Workspace cards feature 45° chamfered corners with glass surfaces (`rgba(18, 26, 43, 0.75)`). Active workspace marked with a vertical glowing mint border strip (`border-l-4 border-l-[#00FFA3]`).
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [TICK8'S ORGANIZER OS]      [🏢 Shershah College Cultural Society ▼]         [🔔 3] [👤 Aarav Sharma]|
+----------------------------------------------------------------------------------------------------+
| 🏛️ SELECT OR CREATE AN EVENT WORKSPACE                                                             |
| Zero upfront software subscription. Monetized exclusively via a transparent 5%-8% convenience fee.|
+----------------------------------------------------------------------------------------------------+
| CURRENT WORKSPACES:                                                                                |
| +------------------------------------------------------------------------------------------------+ |
| | [LOGO]  SHERSHAH COLLEGE CULTURAL SOCIETY                     STATUS: 🟢 ACTIVE (OWNER)        | |
| |         District: Sasaram (Rohtas), Bihar • Created: Oct 2026                                   | |
| |         Active Events: 1 (Genesis Fest 2026) | Team Members: 15 Collaborators                   | |
| |         Gross Box Office To Date: ₹3,42,800.00                                                 | |
| |         [⚡ ENTER COMMAND CENTER →]                  [👥 Manage Team RBAC]   [⚙️ Workspace Settings]|
| +------------------------------------------------------------------------------------------------+ |
| | [LOGO]  ROHTAS CRICKET LEAGUE ASSOCIATION                    STATUS: ⚪ INACTIVE ARCHIVE        | |
| |         District: Dehri-on-Sone, Bihar • Created: Jan 2026                                      | |
| |         Past Events: 2 Tournaments | Total Historical Attendees: 4,800                          | |
| |         [⚡ ACTIVATE WORKSPACE]                      [📜 View Historical Audits]                | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| [⚡ + CREATE NEW EVENT WORKSPACE (100% FREE SETUP)]                                                |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `WorkspaceCardGrid.tsx`: Grid of multi-tenant workspaces with active status indicators.
  - `CreateWorkspaceModal.tsx`: Modal form capturing organization name, slug, logo, and home district.
  - `OrganizationSwitcherHeader.tsx`: Global navigation header dropdown synchronizing with Clerk Organizations.
  - `ZeroCostTrustSeal.tsx`: Explanatory banner confirming zero upfront charges or hidden monthly SaaS fees.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer cards with pulsating logo boxes and disabled action buttons.
  - **Empty State**: First-time organizer onboarding: *"No workspaces created yet. Create your college society or festival committee workspace in 30 seconds."*
  - **Active / Populated State**: Interactive cards with real-time Gross Merchandise Value (GMV) metrics and direct entry triggers.
  - **Error / Offline State**: Warning banner: *"Failed to fetch organization list. Please check your internet connection."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/organizer/workspaces`
  - `POST /api/v1/organizer/workspaces/create`
  - Supabase tables: `organizations`, `organization_members`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface OrganizationWorkspace {
  orgId: string;
  clerkOrgId: string;
  name: string;
  slug: string;
  logoUrl?: string;
  homeDistrict: string;
  role: 'OWNER' | 'ADMIN' | 'COORDINATOR' | 'FINANCE_AUDITOR';
  activeEventsCount: number;
  totalTeamMembers: number;
  grossRevenueToDate: number;
}
```
- **Local Cache & Storage**: Active workspace context stored in `sessionStorage.tick8s_active_org_id`.

### 4. Edge Cases & Resilience Mechanisms
- **Clerk Org Sync Delay**: If a new user creates an organization in Clerk, the Fastify webhook handles user provisioning idempotently with Svix signature validation.
- **Unauthorized Tenant Access**: Supabase PostgreSQL Row-Level Security (RLS) policies strictly enforce `auth.jwt() ->> 'org_id' = org_id`.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Switching workspaces updates navigation context and re-queries event data within $\le 150\text{ ms}$.
- [ ] Non-owner users cannot see or access workspace deletion controls.
- [ ] District selector restricts suggestions to recognized Tier-2/3 regional clusters.
- [ ] Zero upfront cost messaging is prominently displayed during workspace creation.

---

## Page 13: 8-Step Event Creation Studio & 1-Click Police/SDO NOC Generator
- **Route / File Path**: `apps/web-organizer/app/(events)/organizer/events/new/page.tsx`
- **Target Persona & Access Level**: Event Convener / Production Lead; Authenticated Admin/Owner.
- **Core User Goal**: Complete an 8-step wizard to launch an event and generate official, legally compliant Police and Sub-Divisional Officer (SDO) NOC applications.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Wizard step tracker: `font-mono text-xs uppercase tracking-widest text-[#00FFA3]`. Section headers: `font-display text-2xl font-black text-[#F0F4F8]`. Form labels: `font-sans text-sm font-medium text-[#8B9BB4]`.
- **Geometric Silhouettes**: 8-step horizontal stepper bar with 45° angled breadcrumbs. Document preview pane styled like a formal government stamp paper (`border border-white/20 bg-[#121A2B]/90`).
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< WORKSPACES]             8-STEP EVENT CREATION STUDIO & NOC GENERATOR               [DRAFT SAVED]|
+----------------------------------------------------------------------------------------------------+
| [1. Overview] > [2. Media] > [3. Artists] > [4. Police NOC] > [5. Tiers] > [6. Squads] > [7. POS] > [8. Publish]
+----------------------------------------------------------------------------------------------------+
| STEP 4: ONE-CLICK POLICE & SDO COMPLIANCE ENGINE (CRITICAL REGIONAL GATEWAY)                       |
| Generate official legal affidavits for Sub-Divisional Magistrate (SDM), Town Police, and Fire Dept.|
|                                                                                                    |
| Organization Legal Name: [ Shershah College Students Executive Committee                         ] |
| Convenor Name & Aadhar:  [ Aarav Sharma (Aadhar: XXXX-XXXX-4819)                                 ] |
| Venue Details:           [ Sasaram Sports Stadium Ground, GT Road Bypass                         ] |
| Expected Peak Ingress:   [ 3,500 Attendees                                                       ] |
| Sound System Operator:   [ Shiva Sound & Stage Services, Sasaram (Sound Limit: 75 dB)            ] |
| Private Security Agency: [ Rohtas Tiger Bouncer Squad (24 Verified Guards)                       ] |
|                                                                                                    |
| +------------------------------------------------------------------------------------------------+ |
| | 📜 AUTOMATED LEGAL AFFIDAVIT PREVIEW (BNSS 2023 / IPC CROWD COMPLIANCE):                       | |
| | "To, The Sub-Divisional Officer (SDO), Sasaram Subdivision, Rohtas District, Bihar.            | |
| | Subject: Application for Permission to host Genesis Annual Fest 2026 and Sound Permit.         | |
| | Respectfully Sheweth: That the applicant undertakes to deploy 24 bouncers, maintain sound      | |
| | below 75dB as per the Noise Pollution (Regulation) Rules, and ensure zero traffic obstruction..."| |
| | [📥 DOWNLOAD SIGNED PDF AFFIDAVIT]        [🖨️ PRINT OFFICIAL STAMP APPLICATION]                | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| [← BACK: STEP 3 (ARTISTS)]                                     [NEXT: STEP 5 (TICKET TIERS) →]     |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `WizardStepProgressRail.tsx`: 8-step interactive progress navigation bar with validation state checks.
  - `MultiRatioMediaUploader.tsx`: Automatically crops event banner into 16:9 (Desktop Hero), 3:4 (Feed Card), and 9:16 (WhatsApp Story).
  - `PoliceNocGeneratorPanel.tsx`: Auto-fills legal compliance templates based on event capacity and venue location.
  - `DynamicTierBuilder.tsx`: Component to configure tier pricing, quotas, and squad discount rules.
- **The 4 Fundamental States**:
  - **Loading State**: Form loads with cached draft data from local storage.
  - **Empty State**: Clean form defaults pre-populated with organizer profile information.
  - **Active / Populated State**: Reactive inputs with live document preview rendering.
  - **Error / Offline State**: Validation error badges appear on failed wizard steps preventing progression.

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `POST /api/v1/organizer/events/draft`
  - `POST /api/v1/organizer/compliance/generate-noc-pdf`
  - Supabase tables: `events`, `ticket_tiers`, `performers`, `compliance_documents`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface CreateEventWizardPayload {
  workspaceId: string;
  step1Overview: {
    title: string;
    category: string;
    venueName: string;
    district: string;
    startDate: string;
    endDate: string;
  };
  step4Compliance: {
    applicantName: string;
    applicantAadharLast4: string;
    expectedCrowdSize: number;
    soundVendorName: string;
    privateSecurityVendorName: string;
    emergencyDoctorName: string;
    fireExtinguisherCount: number;
  };
  step5Tiers: Array<{
    tierName: string;
    price: number;
    capacity: number;
    squadMinQuantity?: number;
    squadDiscountPct?: number;
  }>;
}
```
- **Local Cache & Storage**: Auto-saves every 5 seconds to `localStorage.tick8s_event_wizard_draft`.

### 4. Edge Cases & Resilience Mechanisms
- **Accidental Browser Refresh**: Form state persists across browser reloads via client draft autosave.
- **Legal Jurisdiction Auto-Mapping**: District selection automatically maps the correct jurisdictional Police Station (e.g., Sasaram Town PS vs Dehri PS) and SDM office address.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Multi-ratio uploader produces sharp crops for 16:9, 3:4, and 9:16 aspect ratios.
- [ ] Police NOC PDF generates with exact legal terminology and date stamps.
- [ ] Tier builder enforces positive pricing and realistic capacity limits.
- [ ] Event publishing immediately provisions database records and Redis inventory counters.

---

## Page 14: Project Plan OS: 248-Task 5-Column Kanban Command Room
- **Route / File Path**: `apps/web-organizer/app/(events)/organizer/events/[id]/plan/page.tsx`
- **Target Persona & Access Level**: Event Convener, Department Heads (Stage, Police, Marketing, Ticketing); Authenticated Organizer Roles.
- **Core User Goal**: Coordinate the complete 248-task operational lifecycle across 9 departmental workstreams with real-time readiness scoring.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Readiness score: `font-mono text-4xl font-black text-[#00FFA3]`. Task titles: `font-sans text-sm font-semibold text-[#F0F4F8]`. Department tags: `font-mono text-[10px] uppercase tracking-wider`.
- **Geometric Silhouettes**: 5-column Kanban board with dark glass backgrounds (`rgba(18, 26, 43, 0.6)`). Task cards feature 45° chamfered corners with color-coded severity borders (Crimson for Critical, Amber for Medium).
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< EVENT OVERVIEW]       GENESIS FEST 2026: 248-TASK OPERATIONS KANBAN            [⚡ READINESS: 74%] |
+----------------------------------------------------------------------------------------------------+
| DEPARTMENTS: [All (248)] [🏛️ Police/NOC (18)] [🎭 Artists (24)] [🔊 Stage (32)] [🎟️ Ticketing (28)]  |
|              [💵 Promoters (42)] [🛡️ Security (30)] [📢 Marketing (46)] [🧹 Post-Event (28)]       |
+----------------------------------------------------------------------------------------------------+
| 1. PENDING (42)       | 2. IN PROGRESS (38)   | 3. BLOCKED (4)        | 4. REVIEW (12) | 5. DONE (152)      |
| +-------------------+ | +-------------------+ | +-------------------+ | +------------+ | +----------------+ |
| | #NOC-04: Fire NOC | | | #STG-12: Line Array| | | #ART-02: Flights  | | | #SEC-01    | | | #TIX-01: Tiers | |
| | Dept: Police/NOC  | | | Dept: Stage Sound | | | Dept: Artists     | | | Bouncer PIN| | | Live on App    | |
| | Due: 5 Nov • Aarav| | | Due: 10 Nov • Amit| | | BLOCKED: Patna Fog| | | Due: Today  | | | Solved: 28 Oct | |
| | [🔴 CRITICAL]     | | | [🟡 MEDIUM]       | | | [🔴 CRITICAL]     | | | [🟢 DONE]  | | | [🟢 VERIFIED]  | |
| +-------------------+ | +-------------------+ | +-------------------+ | +------------+ | +----------------+ |
| | #PRO-18: Float Cap| | | #MKT-22: WhatsApp | |                       |                |                    |
| | Dept: Promoters   | | | Dept: Marketing   | |                       |                |                    |
| | Due: 8 Nov • Priya| | | Due: 12 Nov       | |                       |                |                    |
| | [🟡 MEDIUM]       | | | [🟢 LOW]          | |                       |                |                    |
| +-------------------+ | +-------------------+ | +-------------------+ | +------------+ | +----------------+ |
+----------------------------------------------------------------------------------------------------+
| [⚡ + ADD CUSTOM TASK]     [📥 EXPORT MASTER RUN-SHEET PDF]     [📲 BROADCAST OVERDUE ALERTS]       |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `KanbanColumnLane.tsx`: Drag-and-drop column container implementing `@hello-pangea/dnd`.
  - `TaskKanbanCard.tsx`: Chamfered task card with severity badges, assignee avatars, and due date counters.
  - `EventReadinessGauge.tsx`: Algorithmic score visualizer calculating readiness:
    $$\text{Readiness} = \left(\frac{\sum W_{\text{completed}}}{\sum W_{\text{total}}}\right) \times 100$$
  - `DepartmentFilterStrip.tsx`: Horizontal selector for the 9 operational workstreams.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmering task lanes with ghost task cards.
  - **Empty State**: (If filter yields no tasks) State: *"No tasks found for department 'Artists' in column 'Blocked'."*
  - **Active / Populated State**: Interactive drag-and-drop with instant optimistic state updates and backend synchronization.
  - **Error / Offline State**: Toast notification: *"Failed to save card movement. Reverting to previous position."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/organizer/events/:id/tasks`
  - `PATCH /api/v1/organizer/events/:id/tasks/:taskId/status`
  - Supabase table: `event_tasks`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface KanbanTaskItem {
  id: string;
  eventId: string;
  department: 'POLICE_NOC' | 'STAGE_SOUND' | 'ARTISTS' | 'TICKETING' | 'PROMOTERS' | 'SECURITY' | 'MARKETING' | 'POST_EVENT';
  title: string;
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'BLOCKED' | 'REVIEW' | 'COMPLETED';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  weight: number; // 1 to 5
  assigneeName?: string;
  assigneeAvatar?: string;
  dueDate: string;
  isBlocked: boolean;
  blockerReason?: string;
}
```
- **Local Cache & Storage**: Optimistic cache updates via TanStack Query.

### 4. Edge Cases & Resilience Mechanisms
- **Concurrent Task Moves**: Optimistic UI updates with rollback on server error; uses task version counters to prevent lost updates.
- **Critical Path Alerts**: If a `CRITICAL` task (e.g., Police NOC approval) becomes overdue, the event readiness gauge turns Neon Crimson and sends WhatsApp notifications to the convenor.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Drag-and-drop task movement responds within $\le 16\text{ ms}$ (60 FPS animation).
- [ ] Algorithmic readiness formula recalculates correctly when tasks transition to `COMPLETED`.
- [ ] Filtering by department updates visible task cards instantly without network roundtrips.
- [ ] Export master run-sheet generates a printer-friendly operational PDF.

---

## Page 15: Live Event Day Ingress Odometer & Capacity Meter
- **Route / File Path**: `apps/web-organizer/app/(events)/organizer/events/[id]/live/page.tsx`
- **Target Persona & Access Level**: Event Convener, Chief Security Officer, Police Liaison; Authenticated Organizer Roles.
- **Core User Goal**: Monitor live stadium gate ingress speed, current crowd count inside the venue, and BLE mesh connectivity under high pressure.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Stadium crowd counter: `font-mono text-6xl font-black text-[#00FFA3]`. Ingress velocity: `font-mono text-3xl font-bold text-[#FFB800]`. Gate breakdown headers: `font-display text-lg font-bold text-[#F0F4F8]`.
- **Geometric Silhouettes**: Circular stadium occupancy speedometer. High-contrast chamfered gate status tiles with pulsing live health indicators.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< KANBAN ROOM]           GENESIS FEST 2026: LIVE EVENT INGRESS ODOMETER             [🔴 LIVE STREAM]|
+----------------------------------------------------------------------------------------------------+
| TOTAL VENUE OCCUPANCY:                                                                             |
|                                                                                                    |
|                       [ 2,842 / 3,500 ATTENDEES INSIDE VENUE ]                                     |
|                       81.2% STADIUM CAPACITY REACHED [██████████████████░░░░]                      |
|                       Current Ingress Rate: 48 Scans / Minute                                      |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
| GATE BREAKDOWN (REAL-TIME SCAN SPEED):                                                             |
| +-----------------------------------+ +-----------------------------------+ +--------------------+ |
| | GATE 1: MAIN STADIUM TURNSTILES   | | GATE 2: SOUTH VIP INGRESS         | | GATE 3: EAST FIELD | |
| | Scanned: 1,640 Passes             | | Scanned: 482 Passes               | | Scanned: 720 Passes| |
| | Speed: 28 scans/min • 🟢 NORMAL   | | Speed: 8 scans/min • 🟢 NORMAL    | | Speed: 12 scans/min| |
| | Bouncers: 4 Devices Active        | | Bouncers: 2 Devices Active        | | Bouncers: 2 Active | |
| | BLE Mesh Status: 🟢 8 Nodes Synced| | BLE Mesh Status: 🟢 Synced       | | BLE Mesh: 🟢 Synced| |
| +-----------------------------------+ +-----------------------------------+ +--------------------+ |
+----------------------------------------------------------------------------------------------------+
| SECURITY AUDIT & DUPLICATE ATTEMPT LOG (LAST 5 MINS):                                              |
| • 19:42:11 - 🔴 DUPLICATE REJECTED: Pass #T8-2026-9481 already scanned 14m ago at Gate 1 (Gate 3) |
| • 19:41:04 - 🟢 VALID ENTRY: Pass #T8-2026-1029 (General Tier 1) at Gate 1                         |
| • 19:40:22 - 🟢 VALID ENTRY: Pass #T8-2026-1030 (VIP + Wristband Paired) at Gate 2                |
+----------------------------------------------------------------------------------------------------+
| [🚨 EMERGENCY GATE LOCKDOWN]        [📢 BROADCAST ALERT TO ALL BOUNCERS]    [📊 EXPORT INGRESS LOG]|
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `CapacityRadialSpeedometer.tsx`: SVG odometer rendering stadium crowd fill percentage and safe threshold margins.
  - `GatePerformanceCard.tsx`: Real-time card showing scan velocity, active bouncers, and BLE sync status per gate.
  - `SecurityAuditFeed.tsx`: Live scrolling terminal showing valid entries and intercepted duplicate scan attempts.
  - `EmergencyLockdownModal.tsx`: Two-factor authorization modal to temporarily pause gate scanning across all devices.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmering stadium odometer with empty gate tiles.
  - **Empty State**: (Before gates open) Screen displays countdown: *"Doors scheduled to open at 04:00 PM. Bouncer devices are currently downloading offline manifests."*
  - **Active / Populated State**: Real-time WebSocket streaming scan packets and animating velocity dials.
  - **Error / Offline State**: Amber indicator: *"Cloud connection lost. Showing local mesh aggregate data."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - WebSocket: `/ws/v1/events/:id/ingress-odometer`
  - `GET /api/v1/organizer/events/:id/live-stats`
  - Supabase table: `ticket_scans`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface LiveIngressStatsResponse {
  eventId: string;
  totalCapacity: number;
  currentInsideVenue: number;
  ingressVelocityPerMinute: number;
  gates: Array<{
    gateId: string;
    gateName: string;
    totalScanned: number;
    currentSpeedPerMin: number;
    activeBouncersCount: number;
    bleMeshHealthy: boolean;
  }>;
  recentIncidents: Array<{
    id: string;
    timestamp: string;
    type: 'VALID_ENTRY' | 'DUPLICATE_REJECTED' | 'INVALID_TOKEN' | 'MANUAL_OVERRIDE';
    ticketSerialNumber: string;
    gateName: string;
    bouncerName: string;
  }>;
}
```
- **Local Cache & Storage**: Real-time metrics kept in memory with 50-item circular incident buffer.

### 4. Edge Cases & Resilience Mechanisms
- **Venue Tower Blackout During Ingress**: The command center can run completely offline connected to the venue's local Wi-Fi router / BLE bridge, aggregating scan packets directly from bouncer devices.
- **Sudden Surge / Gate Stampede Risk**: If velocity at any single gate exceeds 50 scans/minute, the UI triggers a visual amber alert recommending bouncer reinforcement.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Odometer updates without UI freezing when handling up to 100 incoming scan events per second.
- [ ] Duplicate scan attempts appear in the security audit feed within $\le 200\text{ ms}$.
- [ ] Emergency lockdown button triggers immediate broadcast packet to all connected bouncer scanners.
- [ ] Final ingress report reconciles with total database ticket scan records.

---

## Page 16: Promoter Management & Central Cash Ledger
- **Route / File Path**: `apps/web-organizer/app/(events)/organizer/events/[id]/promoters/page.tsx`
- **Target Persona & Access Level**: Event Convener, Finance Lead; Authenticated Organizer Roles.
- **Core User Goal**: Manage student ambassador quotas, audit circulating campus cash floats, and execute cryptographic settlement OTP handshakes.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Total cash floating: `font-mono text-3xl font-black text-[#FFB800]`. Confirmed cash in vault: `font-mono text-3xl font-black text-[#00FFA3]`. Promoter table headers: `font-sans text-xs uppercase text-[#8B9BB4]`.
- **Geometric Silhouettes**: Chamfered financial summary tiles. Embedded host settlement terminal modal with glowing numeric key entry fields.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< EVENT OVERVIEW]            PROMOTER MANAGEMENT & CENTRAL CASH LEDGER           [+ INVITE PROMOTER]
+----------------------------------------------------------------------------------------------------+
| FINANCIAL SUMMARY (CASH ESCROW CONTROLS):                                                          |
| Total Cash Floating Across Campuses:  ₹42,560.00 (Across 18 Ambassadors)                           |
| Confirmed Physical Cash in Host Safe: ₹1,84,200.00                                                 |
| Total Ambassador Commissions Due:     ₹22,676.00                                                   |
+----------------------------------------------------------------------------------------------------+
| 🤝 RECEIVE CASH FROM PROMOTER (ENTER 6-DIGIT OTP SHOWN ON PROMOTER'S PHONE):                       |
| [ Enter 6-Digit Handshake OTP: _ _ _ _ _ _ ]  [ Amount Handed Over: ₹ ________ ]  [⚡ VERIFY CASH]   |
+----------------------------------------------------------------------------------------------------+
| AMBASSADOR ROSTER & LIVE AUDIT TRAIL:                                                              |
| NAME & CAMPUS                 QUOTA SOLD      FLOAT IN HAND   STATUS          ACTIONS              |
| +------------------------------------------------------------------------------------------------+ |
| | Priya Verma                 38 / 50 Passes  ₹7,562.00       🟡 HIGH FLOAT   [🤝 Settle Cash]     | |
| | Resonance Sasaram Batch A   (76% Sold)      (Cap: ₹10,000)                  [✏️ Adjust Quota]    | |
| +------------------------------------------------------------------------------------------------+ |
| | Aman Tiwari                 31 / 50 Passes  ₹2,100.00       🟢 NORMAL       [🤝 Settle Cash]     | |
| | Allen Institute Sasaram     (62% Sold)      (Cap: ₹10,000)                  [✏️ Adjust Quota]    | |
| +------------------------------------------------------------------------------------------------+ |
| | Rahul Mathur                48 / 50 Passes  ₹9,800.00       🔴 FLOAT NEAR CAP [🤝 Settle Cash]   | |
| | Shershah Engineering Coll   (96% Sold)      (Cap: ₹10,000)  [BLOCKED SOON]  [✏️ Adjust Quota]    | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| [📥 DOWNLOAD FULL AUDIT CSV]    [📱 BROADCAST CASH COLLECTION REMINDER TO ALL PROMOTERS VIA WHATSAPP]
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `CashEscrowMetricsBar.tsx`: Real-time ledger summary displaying circulating float vs safe balance.
  - `HostOtpVerificationBox.tsx`: Interactive verification interface to validate promoter's 6-digit cryptographic handshake OTP.
  - `PromoterRosterTable.tsx`: Filterable table with color-coded float health badges and action triggers.
  - `FloatCapAdjustmentModal.tsx`: Drawer allowing host to raise or lower an ambassador's maximum allowed cash float.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer cards for financial metrics and skeleton table rows.
  - **Empty State**: (If zero promoters onboarded) Welcome banner: *"No promoters added yet. Invite coaching batch coordinators and college influencers to drive cash sales."*
  - **Active / Populated State**: Interactive table with live search and instantaneous settlement verification.
  - **Error / Offline State**: Amber warning banner: *"Offline: Cash handshakes can still be verified using offline cryptographic keys."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/organizer/events/:id/promoters`
  - `POST /api/v1/organizer/settlement/verify-otp`
  - Supabase tables: `promoters`, `cash_float_transactions`, `settlement_records`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface HostSettlementVerifyRequest {
  eventId: string;
  promoterId: string;
  otpCode: string;
  countedCashAmount: number;
  notes?: string;
}

export interface PromoterRosterItem {
  promoterId: string;
  name: string;
  phone: string;
  campusName: string;
  quotaAssigned: number;
  quotaSold: number;
  currentCashFloat: number;
  maxFloatLimit: number;
  status: 'NORMAL' | 'HIGH_FLOAT' | 'CAP_EXCEEDED' | 'SETTLED';
  lastSettlementDate?: string;
}
```
- **Local Cache & Storage**: Promoter roster cached in TanStack Query; settlement transaction logs saved locally.

### 4. Edge Cases & Resilience Mechanisms
- **Physical Cash Discrepancy**: If the host counts ₹7,000 but the system expected ₹7,562, the host can enter the actual amount counted; the system records an explicit variance and flags the promoter's record for audit.
- **Ambassador Reaches Float Cap (₹10,000)**: The ambassador's POS app automatically disables further ticket issuance until this host settlement handshake is successfully executed.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Entering a valid 6-digit OTP instantly settles the promoter's float and issues a receipt.
- [ ] Entering an invalid or expired OTP displays clear error copy without locking the form.
- [ ] Float alert badges trigger dynamically based on balance percentage ($>70\%$ Amber, $>90\%$ Crimson).
- [ ] Full audit CSV exports all cash transactions with exact rupee amounts and timestamps.

---

## Page 17: Attendee & Guest Management Drawer
- **Route / File Path**: `apps/web-organizer/app/(events)/organizer/events/[id]/attendees/page.tsx`
- **Target Persona & Access Level**: Event Convener, Guest Relations Lead; Authenticated Organizer Roles.
- **Core User Goal**: Search, filter, and audit all 3,500+ attendees, inspect individual attendee dossiers via slide-out drawer, issue complimentary passes, and execute manual gate overrides.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Table headers: `font-sans text-xs uppercase text-[#8B9BB4]`. Attendee names: `font-sans text-sm font-semibold text-[#F0F4F8]`. Ticket IDs: `font-mono text-xs text-[#00FFA3]`. Check-in badges: `font-mono text-xs font-bold`.
- **Geometric Silhouettes**: Slide-out inspection drawer (width: 480px on desktop, 100% on mobile) framed in dark glass (`rgba(18, 26, 43, 0.95)` with `backdrop-blur-xl`). Chamfered status tags.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< EVENT OVERVIEW]               ATTENDEE & GUEST MANAGEMENT ROSTER            [+ ISSUE COMP PASS] |
+----------------------------------------------------------------------------------------------------+
| SEARCH & FILTERS:                                                                                  |
| [🔍 Search name, phone (+91), student ID, or ticket hash...               ] [FILTERS ▼] [EXPORT CSV]|
| Tiers: [● All (3,500)] [General (2,800)] [VIP (400)] [Squad (300)] | Ingress: [Checked In] [Not Checked]
+----------------------------------------------------------------------------------------------------+
| ATTENDEE NAME & PHONE    TIER & PASS ID          PAYMENT / SOURCE        INGRESS STATUS  ACTIONS   |
| +------------------------------------------------------------------------------------------------+ |
| | Rahul Kumar            Squad General Pass      ₹636.80 (Split UPI)     🟢 CHECKED IN   [INSPECT] |
| | +91 98765 43210        #T8-2026-9481           Resonance Batch A       Gate 1 (19:41)  [•••]     |
| +------------------------------------------------------------------------------------------------+ |
| | Sneha Kumari           VIP Pass + Wristband    ₹499.00 (PhonePe)       🟢 CHECKED IN   [INSPECT] |
| | +91 94310 88291        #T8-2026-1030           Online Direct           Gate 2 (19:40)  [•••]     |
| +------------------------------------------------------------------------------------------------+ |
| | Vikash Pandey          General Pass            ₹199.00 (Cash POS)      ⚪ NOT IN VENUE [INSPECT] |
| | +91 91220 44556        #T8-2026-4402           Ambassador Priya        -               [•••]     |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| >>> SLIDE-OUT DOSSIER DRAWER (ACTIVATED ON "INSPECT"):                                              |
| +------------------------------------------------------------------------------------------------+ |
| | ATTENDEE DOSSIER: RAHUL KUMAR (#T8-2026-9481)                                      [CLOSE (X)]  | |
| | Contact: +91 98765 43210 • Institution: Resonance Sasaram Batch A • Verified Student: YES       | |
| | Order Reference: ORD-849102-SPLIT • Booked: 28 Oct 2026, 14:22 via WhatsApp Split-Pay           | |
| | Ingress Verification: Scanned at Gate 1 Turnstile by Bouncer Suraj Yadav (Device #BNC-04)        | |
| | Paired Physical Credential: Tyvek Wristband #TYV-90412 (Zone A General)                         | |
| | ---------------------------------------------------------------------------------------------- | |
| | ADMINISTRATIVE CONTROLS:                                                                       | |
| | [🔄 Re-send WhatsApp Pass]   [🚫 Revoke Ticket Pass]   [⚡ Execute Manual Gate Override Entry]   | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `AttendeeVirtualizedTable.tsx`: High-performance virtualized table rendering thousands of attendees smoothly.
  - `AttendeeDossierDrawer.tsx`: Slide-out inspection drawer detailing purchase source, wristband pairing, and gate logs.
  - `IssueCompPassModal.tsx`: Form to issue free VIP/guest passes to local authorities or VIP sponsors.
  - `ManualGateOverrideDialog.tsx`: Privileged bypass tool for resolving edge cases at the gate.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer rows with placeholder chips and disabled search inputs.
  - **Empty State**: (If query yields no match) State: *"No attendees found matching '+91 99999'. Clear filters to view full roster."*
  - **Active / Populated State**: Interactive virtualized rows with instantaneous drawer slide-out on row selection.
  - **Error / Offline State**: Toast alert: *"Failed to load attendee roster. Retrying with local cache..."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/organizer/events/:id/attendees?page=1&limit=50&q={query}&tier={tier}&status={status}`
  - `POST /api/v1/organizer/events/:id/attendees/issue-comp`
  - Supabase tables: `attendees`, `tickets`, `orders`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface AttendeeRecord {
  id: string;
  ticketId: string;
  ticketSerialNumber: string;
  fullName: string;
  phone: string;
  institutionName?: string;
  tierName: string;
  amountPaid: number;
  paymentRail: string;
  issuedByPromoterName?: string;
  checkedIn: boolean;
  checkedInAt?: string;
  checkedInGate?: string;
  wristbandSerialNumber?: string;
  isRevoked: boolean;
}
```
- **Local Cache & Storage**: Cached page results in TanStack Query.

### 4. Edge Cases & Resilience Mechanisms
- **Large Dataset Performance**: Virtualization via `@tanstack/react-virtual` ensures smooth 60 FPS scrolling across 3,500+ records.
- **Lost Physical Pass at Gate**: Host can look up attendee by mobile number in the drawer and click `[Execute Manual Gate Override Entry]`, which immediately broadcasts a check-in packet across the venue BLE mesh.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Virtualized table scrolls without layout lag or blank flickers on mobile and desktop.
- [ ] Searching by 10-digit mobile number yields matching dossier in $\le 100\text{ ms}$.
- [ ] Issuing a complimentary pass dispatches an official WhatsApp ticket with zero price tag.
- [ ] Export CSV downloads full attendee roster with all compliance fields.

---

## Page 18: Turnkey Agency Marketplace ("Hire Us")
- **Route / File Path**: `apps/web-organizer/app/(marketplace)/organizer/marketplace/page.tsx`
- **Target Persona & Access Level**: Event Convener looking to hire local equipment, bouncers, or artists; Authenticated Organizer.
- **Core User Goal**: Procure verified local event infrastructure packages (sound, stage, bouncers, RFID bands) with zero upfront platform cost and milestone escrow protection.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Marketplace headline: `font-display text-3xl font-black text-[#F0F4F8]`. Package price: `font-mono text-2xl font-black text-[#00FFA3]`. Verified vendor pill: `font-mono text-xs text-[#00FFA3] bg-[#00FFA3]/10 border border-[#00FFA3]/30 px-2 py-0.5 rounded`.
- **Geometric Silhouettes**: Service package cards feature 45° chamfered corners with dark glass styling (`rgba(18, 26, 43, 0.75)`). Verified vendor badges with star emblems.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< COMMAND CENTER]           TURNKEY PRODUCTION MARKETPLACE ("HIRE US")           [🛒 2 PACKAGES]  |
+----------------------------------------------------------------------------------------------------+
| ⚡ TICK8'S TURNKEY PRODUCTION NETWORK (SASARAM, DEHRI & PATNA CLUSTER)                             |
| 100% Free ticketing platform. We earn when you hire verified local vendors through our escrow.     |
+----------------------------------------------------------------------------------------------------+
| CATEGORIES: [All Services] [🔊 Stage & Sound] [🛡️ Bouncers & Security] [🎟️ RFID Bands] [📸 Media]   |
+----------------------------------------------------------------------------------------------------+
| POPULAR TURNKEY PRODUCTION BUNDLES:                                                                |
| +-----------------------------------+ +-----------------------------------+ +--------------------+ |
| | [PHOTO: LINE ARRAY RIG]           | | [PHOTO: UNIFORMED BOUNCERS]       | | [PHOTO: RFID BANDS]| |
| | COMPLETE FESTIVAL STAGE & SOUND   | | CROWD DEFENSE & BOUNCER SQUAD     | | RFID & TYVEK BANDS | |
| | Vendor: Shiva Sound, Sasaram      | | Agency: Rohtas Tiger Security     | | Provider: Tick8s   | |
| | • JBL V20 Line Array + Digital Rig| | • 20 Trained Bouncers + 2 Leads   | | • 3,500 Waterproof | |
| | • LED Video Wall (24x12 ft)       | | • Metal Detector Door Frames      | | • Custom Hologram  | |
| | • Sound limits compliant (<75dB)  | | • Police Liaison Coordination     | | • Barcode + NFC    | |
| | Package: ₹65,000.00 (All Inc)     | | Package: ₹28,000.00 (All Inc)     | | Rate: ₹8.50 / Band | |
| | [⚡ REQUEST QUOTE / BOOK ESCROW]  | | [⚡ REQUEST QUOTE / BOOK ESCROW]  | | [⚡ ORDER BUNDLE]  | |
| +-----------------------------------+ +-----------------------------------+ +--------------------+ |
+----------------------------------------------------------------------------------------------------+
| HOW TICK8'S ESCROW PROTECTS YOU:                                                                   |
| [1. Book via Advance (30%)] → [2. Vendor Sets Up on Site (50%)] → [3. Release Balance Post-Event]  |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `ServicePackageCard.tsx`: Chamfered package card with vendor credentials, equipment specs, and pricing.
  - `EscrowMilestoneTimeline.tsx`: Visual timeline detailing 30% advance, 50% on-site setup, and 20% final balance.
  - `VendorBookingRequestModal.tsx`: Interactive dialogue to request customized quotes and dates.
  - `AgencyTrustGuaranteeBadge.tsx`: Certified vendor seal ensuring backup equipment availability.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer cards with skeleton vendor details.
  - **Empty State**: (If category has no local vendors) Banner: *"No verified sound vendors listed in this district yet. Our team can source one for you within 24 hours."*
  - **Active / Populated State**: Interactive cards with detailed specification drawers and instant quote triggers.
  - **Error / Offline State**: Warning banner: *"Vendor marketplace requires an active network connection."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/organizer/marketplace/packages?district={district}&category={category}`
  - `POST /api/v1/organizer/marketplace/bookings/initiate`
  - Supabase tables: `marketplace_vendors`, `marketplace_packages`, `vendor_escrow_orders`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface MarketplacePackageItem {
  id: string;
  vendorId: string;
  vendorName: string;
  category: 'STAGE_SOUND' | 'BOUNCERS_SECURITY' | 'WRISTBANDS' | 'DRONE_MEDIA' | 'GENERATOR_POWER';
  title: string;
  description: string;
  deliverables: string[];
  basePrice: number;
  priceModel: 'FIXED_PACKAGE' | 'PER_UNIT';
  district: string;
  verifiedByTick8s: boolean;
}
```
- **Local Cache & Storage**: Catalog cached in TanStack Query.

### 4. Edge Cases & Resilience Mechanisms
- **Vendor Non-Appearance on Event Day**: Tick8’s escrow contract guarantees an emergency replacement vendor from the Dehri/Patna network or 100% immediate escrow refund.
- **Milestone Disputes**: Funds are held in RBI-compliant escrow accounts and released only upon convenor digital signature verification.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Vendor packages filter accurately by district and category.
- [ ] Escrow payment schedule is transparently itemized before order confirmation.
- [ ] Booking request generates a notification to the vendor via automated WhatsApp bot.
- [ ] Custom wristband builder calculates price based on quantity tiers ($<1,000 \rightarrow \text{₹}12$, $>3,000 \rightarrow \text{₹}8.50$).

---

## Page 19: Team Settings & Granular RBAC Permission Matrix
- **Route / File Path**: `apps/web-organizer/app/(settings)/organizer/settings/team/page.tsx`
- **Target Persona & Access Level**: Organization Owner / Event Convener; Authenticated Owner/Admin.
- **Core User Goal**: Invite committee members, assign granular operational roles, and enforce strict permission boundaries across box office and cash ledgers.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Role badges: `font-mono text-xs uppercase px-2.5 py-1 rounded-full font-bold`. Table text: `font-sans text-sm text-[#F0F4F8]`. Permission descriptions: `font-sans text-xs text-[#8B9BB4]`.
- **Geometric Silhouettes**: RBAC matrix grid styled with dark glass panels (`rgba(18, 26, 43, 0.75)`). Checkbox controls feature custom chamfered borders with electric mint check icons.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< SETTINGS]                 TEAM SETTINGS & GRANULAR RBAC MATRIX               [+ INVITE MEMBER]  |
+----------------------------------------------------------------------------------------------------+
| 👥 WORKSPACE TEAM MEMBERS (SHERSHAH COLLEGE CULTURAL SOCIETY):                                     |
| NAME & MOBILE NUMBER          ASSIGNED ROLE           STATUS          LAST ACTIVE     ACTIONS      |
| +------------------------------------------------------------------------------------------------+ |
| | Aarav Sharma (You)          👑 WORKSPACE OWNER      🟢 ACTIVE       Now             [MANAGE]     |
| | +91 98765 00001             Full Super-Admin Access                                              |
| +------------------------------------------------------------------------------------------------+ |
| | Amit Kumar Singh            🛡️ GATE SECURITY LEAD   🟢 ACTIVE       10m ago         [EDIT ROLE]  |
| | +91 94310 11223             Bouncer PINs & Manifests                                [REMOVE]     |
| +------------------------------------------------------------------------------------------------+ |
| | Priya Verma                 🎟️ PROMOTER COORDINATOR 🟢 ACTIVE       1h ago          [EDIT ROLE]  |
| | +91 98350 22114             Cash Ledger & Floats                                    [REMOVE]     |
| +------------------------------------------------------------------------------------------------+ |
| | Sneha Gupta                 ⚖️ FINANCE AUDITOR      ⚪ INVITED      Pending OTP     [RESEND]     |
| | +91 91220 99881             Read-Only Invoices                                      [CANCEL]     |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| 🔐 GRANULAR ROLE PERMISSION MATRIX:                                                                |
| PERMISSION DOMAIN             OWNER           ADMIN           COORDINATOR     FINANCE AUDITOR      |
| Modify Event Pricing / Tiers  [✅ ALLOWED]    [✅ ALLOWED]    [❌ DENIED]     [❌ DENIED]          |
| Settle Promoter Cash Floats   [✅ ALLOWED]    [✅ ALLOWED]    [✅ ALLOWED]    [❌ DENIED]          |
| Download Offline Gate Manifest[✅ ALLOWED]    [✅ ALLOWED]    [✅ ALLOWED]    [❌ DENIED]          |
| View Attendee Phone / PII     [✅ ALLOWED]    [✅ ALLOWED]    [❌ MASKED]     [❌ MASKED]          |
| Withdraw Bank Remittance      [✅ ALLOWED]    [❌ DENIED]     [❌ DENIED]     [❌ DENIED]          |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `TeamRosterTable.tsx`: Filterable list of team members with status indicators.
  - `InviteMemberModal.tsx`: Dialogue to add collaborators by Indian mobile number and role.
  - `GranularPermissionMatrixGrid.tsx`: Visual matrix of operational permissions against roles.
  - `RoleChangeConfirmationDialog.tsx`: Warning prompt when granting sensitive financial roles.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer table rows with placeholder permission checkmarks.
  - **Empty State**: (If single-member workspace) State: *"No collaborators added yet. Invite your committee heads to distribute event tasks."*
  - **Active / Populated State**: Interactive table with toggleable role selectors and permission audit views.
  - **Error / Offline State**: Warning banner: *"Permission changes cannot be made while offline."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/organizer/team/members`
  - `POST /api/v1/organizer/team/invite`
  - `PATCH /api/v1/organizer/team/members/:memberId/role`
  - Supabase tables: `organization_members`, `roles_permissions`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface TeamMemberItem {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  role: 'OWNER' | 'ADMIN' | 'COORDINATOR' | 'FINANCE_AUDITOR';
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED';
  invitedAt: string;
  lastActiveAt?: string;
}

export interface RbacPermissionRow {
  permissionKey: string;
  permissionLabel: string;
  allowedRoles: Array<'OWNER' | 'ADMIN' | 'COORDINATOR' | 'FINANCE_AUDITOR'>;
}
```
- **Local Cache & Storage**: Session permissions stored in Clerk JWT claims.

### 4. Edge Cases & Resilience Mechanisms
- **Owner Self-Demotion Prevention**: The system enforces that at least one active `OWNER` must exist per workspace.
- **Attendee PII Protection**: Non-admin roles (e.g., Promoter Coordinators) view attendee phone numbers in masked format (`+91 98765 XXXXX`) to prevent student data scraping.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Inviting a collaborator dispatches an instant SMS invite containing an authentication link.
- [ ] Modifying a user's role updates their permission boundaries immediately upon next request.
- [ ] Non-owner users cannot see bank account details or remittance payout controls.
- [ ] Attendee PII masking correctly hides the last 5 digits of phone numbers for restricted roles.

---

## Page 20: Financial Settlements & 0% Cost Remittance Ledger
- **Route / File Path**: `apps/web-organizer/app/(finances)/organizer/finances/page.tsx`
- **Target Persona & Access Level**: Organization Owner, Finance Lead; Authenticated Owner Role.
- **Core User Goal**: Audit gross festival box office revenue, inspect platform fee deductions (5%-8%), and trigger automated bank payouts to the host's account.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Net payout amount: `font-mono text-4xl font-black text-[#00FFA3]`. Gross box office: `font-mono text-2xl font-bold text-[#F0F4F8]`. Convenience fee rate: `font-mono text-sm text-[#FFB800]`. Payout status badges: `font-mono text-xs uppercase px-2.5 py-1 rounded-full font-bold`.
- **Geometric Silhouettes**: Financial ledger card with physical-style perforated tear-off slip styling. Bank verification card framed with an electric mint checkmark seal.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< COMMAND CENTER]           FINANCIAL SETTLEMENTS & 0% REMITTANCE LEDGER         [🧾 GST INVOICES]|
+----------------------------------------------------------------------------------------------------+
| ⚡ TICK8'S TRANSPARENT 0% UPFRONT COST FINANCIAL MODEL:                                            |
| No SaaS license fees. Platform fee is paid by buyers via convenience fee (6%) or deducted at split.|
+----------------------------------------------------------------------------------------------------+
| REVENUE RECONCILIATION SUMMARY (GENESIS FEST 2026):                                                |
| +-------------------------------+ +-------------------------------+ +----------------------------+ |
| | GROSS BOX OFFICE COLLECTED    | | CASH COLLECTED VIA PROMOTERS  | | DIGITAL REVENUE IN ESCROW  | |
| | ₹5,24,600.00                  | | ₹1,84,200.00 (In Host Safe)   | | ₹3,40,400.00 (In Gateway)  | |
| | Total Tickets: 2,636 Passes   | | Settled by 18 Ambassadors    | | Razorpay / UPI Escrow      | |
| +-------------------------------+ +-------------------------------+ +----------------------------+ |
|                                                                                                    |
| DEDUCTIONS & NET REMITTANCE CALCULATION:                                                           |
| Gross Digital Revenue:                                                        ₹3,40,400.00         |
| Less: Platform Convenience Fee (6.0%):                                       -₹20,424.00          |
| Less: Payment Gateway Processing Fee (1.8% + GST):                           -₹7,223.30           |
| Less: Approved Turnkey Vendor Payouts (Marketplace Escrow):                  -₹93,000.00          |
| -------------------------------------------------------------------------------------------------- |
| NET BANK REMITTANCE READY FOR TRANSFER:                                       ₹2,19,752.70         |
+----------------------------------------------------------------------------------------------------+
| VERIFIED HOST BANK ACCOUNT (PENNY-DROP VERIFIED):                                                  |
| Bank: State Bank of India (Sasaram Main Branch) | A/C: XXXXXXXXX4819 | IFSC: SBIN0000178           |
| Account Holder: Shershah College Students Executive Committee • Status: 🟢 VERIFIED                |
|                                                                                                    |
| [⚡ INITIATE INSTANT NEFT/IMPS REMITTANCE PAYOUT (₹2,19,752.70) →]                                  |
+----------------------------------------------------------------------------------------------------+
| PAST REMITTANCE TRANSFERS & SETTLEMENT LOG:                                                        |
| DATE          TRANSACTION ID          AMOUNT          PAYMENT MODE    STATUS       RECEIPT         |
| 28 Oct 2026   TXN-SBIN-8491028        ₹50,000.00      IMPS Transfer   🟢 COMPLETED [📥 PDF Voucher]|
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `RevenueLedgerBreakdown.tsx`: Mathematical balance sheet reconciling cash, digital escrow, and deductions.
  - `BankPayoutInitiationModal.tsx`: Two-factor SMS confirmation dialogue for releasing escrow payouts.
  - `PennyDropVerificationCard.tsx`: Bank account verification display with verified green badge.
  - `PastPayoutsTable.tsx`: Historical log of bank wire transfers with downloadable bank vouchers.
- **The 4 Fundamental States**:
  - **Loading State**: Shimmer cards with skeleton currency metrics and disabled payout button.
  - **Empty State**: (If zero tickets sold) Ledger displays zero balances: *"Revenue will accumulate here as attendees book tickets."*
  - **Active / Populated State**: Interactive ledger with live fee calculations and active payout triggers.
  - **Error / Offline State**: Warning banner: *"Financial transfers are disabled while in offline mode."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/organizer/finances/summary`
  - `POST /api/v1/organizer/finances/request-payout`
  - Supabase tables: `financial_ledgers`, `payout_records`, `bank_accounts`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface FinancialSummaryResponse {
  eventId: string;
  grossBoxOffice: number;
  promoterCashTotal: number;
  digitalEscrowTotal: number;
  platformFeeRate: number; // 0.06
  platformFeeDeducted: number;
  gatewayProcessingFee: number;
  marketplaceVendorDeductions: number;
  netRemittanceAvailable: number;
  bankAccount: {
    bankName: string;
    accountNumberMasked: string;
    ifscCode: string;
    accountHolderName: string;
    isVerified: boolean;
  };
  payoutHistory: Array<{
    id: string;
    referenceNumber: string;
    amount: number;
    channel: 'IMPS' | 'NEFT' | 'RTGS';
    status: 'COMPLETED' | 'PROCESSING' | 'FAILED';
    timestamp: string;
  }>;
}
```
- **Local Cache & Storage**: Financial summaries cached in TanStack Query (staleTime: 30s).

### 4. Edge Cases & Resilience Mechanisms
- **Two-Factor Authorization for Payouts**: Escrow releases require an SMS OTP sent to the verified Owner phone number to prevent unauthorized fund diversions.
- **Bank Server Outages**: If an IMPS transfer returns pending status from the banking switch, the transaction state locks to `PROCESSING` and polls via automated Upstash QStash webhook until final confirmation.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Net remittance formula calculates with exact rupee precision ($340,400 - 20,424 - 7,223.30 - 93,000 = 219,752.70$).
- [ ] Bank account penny-drop verification status is verified before enabling payout button.
- [ ] Payout requests trigger SMS 2FA prompt to the workspace owner.
- [ ] PDF payment vouchers download with complete GST breakdown and transaction UTR numbers.

---

# 🛡️ APPLICATION SUITE 4: GATE SECURITY & BOUNCER SCANNER APP (`apps/mobile-scanner`)

---

## Page 21: Bouncer PIN Authentication & Gate Selection
- **Route / File Path**: `apps/mobile-scanner/lib/views/login_gate_selection_view.dart` (Flutter Native Android)
- **Target Persona & Access Level**: Local Venue Bouncer / Security Volunteer (e.g., Suraj Yadav, 26, Rohtas Tiger Security Lead); 4-Digit Gate Access PIN issued by Organizer.
- **Core User Goal**: Authenticate using a simple 4-digit PIN, select the designated physical venue turnstile, and initialize the gate scanning session.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Large numeric keypad: `font-mono text-3xl font-black text-[#F0F4F8]`. Active PIN dots: `w-4 h-4 rounded-full bg-[#00FFA3]`. Gate selection labels: `font-display text-xl font-bold text-[#F0F4F8]`.
- **Geometric Silhouettes**: Touch-first high-contrast buttons (height: 72px) with chamfered corners (`clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)`) optimized for one-handed thumb entry in low light.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
|  TICK8'S GATE DEFENSE OS           [🔋 92%] [📶 OFFLINE READY]             VERSION 1.0 (BUILD 48)  |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|                             🛡️ BOUNCER ACCESS AUTHENTICATION                                       |
|                                                                                                    |
|                       ENTER 4-DIGIT PIN ASSIGNED BY ORGANIZER:                                     |
|                                                                                                    |
|                                    [ ●   ●   ●   ● ]                                               |
|                                                                                                    |
|                        +---------------+---------------+---------------+                           |
|                        |       1       |       2       |       3       |                           |
|                        +---------------+---------------+---------------+                           |
|                        |       4       |       5       |       6       |                           |
|                        +---------------+---------------+---------------+                           |
|                        |       7       |       8       |       9       |                           |
|                        +---------------+---------------+---------------+                           |
|                        |   [CLEAR]     |       0       |   [ENTER ↵]   |                           |
|                        +---------------+---------------+---------------+                           |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
| SELECT YOUR PHYSICAL GATE TURNSTILE:                                                               |
| [● GATE 1: MAIN STADIUM TURNSTILES (GENERAL ENTRY)]                                                |
| [  GATE 2: SOUTH VIP & MEDIA INGRESS (WRISTBAND MANDATORY)]                                        |
| [  GATE 3: EAST FIELD & STAGE CREW INGRESS]                                                        |
+----------------------------------------------------------------------------------------------------+
| [⚡ INITIALIZE GATE SCANNER (Chamfered Mint Button)]                                                |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `BouncerNumericPinPad.dart`: High-contrast numeric keypad with haptic tap feedback.
  - `PinCodeIndicatorDots.dart`: Visual state indicator displaying filled vs empty PIN slots.
  - `GateTurnstileSelector.dart`: Radio-list of configured physical gates for the festival.
  - `DeviceBatteryMeshStatusHeader.dart`: Native header showing battery level, storage space, and mesh status.
- **The 4 Fundamental States**:
  - **Loading State**: Disabled keypad with spinner while validating PIN against local encrypted database.
  - **Empty State**: 4 empty indicator dots waiting for user keypad input.
  - **Active / Populated State**: Keypad inputs respond with immediate vibration and filled indicator dots.
  - **Error / Offline State**: (If PIN is incorrect) Indicator dots shake with Neon Crimson border and heavy haptic buzz: *"Invalid Gate PIN. Contact your security head."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - Local Encrypted SQLite Cipher database: `bouncer_credentials` table (pre-synced).
  - Fallback API (if online): `POST /api/v1/gate/bouncer-login`.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface BouncerLoginRequest {
  eventId: string;
  gatePin: string; // "8491"
  gateId: string;
  deviceHardwareId: string;
  deviceModel: string;
}

export interface BouncerSessionData {
  bouncerId: string;
  bouncerName: string;
  gateId: string;
  gateName: string;
  allowedTiers: string[]; // e.g. ["GENERAL", "VIP"]
  sessionToken: string;
}
```
- **Local Cache & Storage**: Session token and assigned gate stored in encrypted Flutter Secure Storage.

### 4. Edge Cases & Resilience Mechanisms
- **Zero Cellular Data During Login**: Bouncer credentials and PIN hashes are pre-cached in local encrypted SQLite during manifest sync; login operates with 100% offline capability.
- **Bouncer Device Replaced Mid-Shift**: Organizers can generate a temporary replacement PIN that invalidates previous tokens across the BLE mesh.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Keypad responds to touch events within $\le 8\text{ ms}$ with tactile vibration feedback.
- [ ] Entering 4 correct digits transitions to gate selection without network roundtrip.
- [ ] Invalid PIN triggers unmistakable visual and haptic error signals.
- [ ] Selected gate profile enforces tier permissions (e.g., Gate 2 permits VIP passes only).

---

## Page 22: Offline Manifest Cache Sync & BLE Mesh Diagnostic
- **Route / File Path**: `apps/mobile-scanner/lib/views/sync_mesh_diagnostic_view.dart` (Flutter Native Android)
- **Target Persona & Access Level**: Security Lead, Gate Supervisor; Authenticated Bouncer Session.
- **Core User Goal**: Pre-download encrypted ticket manifest (<3MB for 3,500 tickets), verify local SQLite cipher, and test Google Nearby Connections BLE gossip mesh radio.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Manifest status: `font-mono text-2xl font-black text-[#00FFA3]`. Mesh node count: `font-mono text-3xl font-black text-[#00FFA3]`. Latency value: `font-mono text-sm text-[#FFB800]`. Diagnostic log: `font-mono text-xs text-[#8B9BB4]`.
- **Geometric Silhouettes**: Circular radar visualization displaying active nearby bouncer scanner nodes within 80m radio range. Chamfered action cards.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< LOGOUT]                  GATE SYNC & BLE MESH DIAGNOSTIC                [⚡ MESH ACTIVE: 6 NODES]|
+----------------------------------------------------------------------------------------------------+
| 📦 OFFLINE TICKET MANIFEST (AES-256 ENCRYPTED SQLITE CIPHER):                                      |
| Total Tickets Cached Locally: 3,500 Passes (2.4 MB) • Manifest Version: v1.0.4                     |
| Last Full Sync: Today, 03:45 PM via High-Speed Wi-Fi                                               |
| Status: 🟢 100% OPERATIONAL (Ready for total cellular blackout)                                    |
| [🔄 FORCE RE-SYNC MANIFEST (REQUIRES INTERNET)]                                                    |
+----------------------------------------------------------------------------------------------------+
| 📡 P2P BLE GOSSIP MESH DIAGNOSTIC (GOOGLE NEARBY CONNECTIONS - ZERO INTERNET):                     |
|                                                                                                    |
|                            ( ( (   [DEVICE: BNC-01]   ) ) )                                        |
|                                       /      \                                                     |
|                         [BNC-02: Gate 1]    [BNC-03: Gate 2]                                       |
|                                       \      /                                                     |
|                                    [BNC-04: Gate 3]                                                |
|                                                                                                    |
| Active Radio Range: 80 Meters | Mesh Inter-Node Ping: 42ms | Unsynced Scan Packets: 0              |
+----------------------------------------------------------------------------------------------------+
| CONNECTED PEER NODES:                                                                              |
| DEVICE ID     ASSIGNED GATE   SIGNAL (RSSI)   PENDING SYNC    BATTERY      STATUS                  |
| BNC-01 (You)  Gate 1 Turnst   -               0 Packets       92%          🟢 MASTER NODE          |
| BNC-02        Gate 1 Turnst   -42 dBm (Strong)0 Packets       88%          🟢 CONNECTED            |
| BNC-03        Gate 2 VIP      -58 dBm (Good)  0 Packets       76%          🟢 CONNECTED            |
| BNC-04        Gate 3 East     -71 dBm (Fair)  0 Packets       81%          🟢 CONNECTED            |
+----------------------------------------------------------------------------------------------------+
| [⚡ RUN PEER PING TEST]             [📡 BROADCAST TEST PACKET]            [🚀 PROCEED TO SCANNER →]|
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `ManifestSyncProgressBar.dart`: Visual progress indicator showing SQLite manifest download and decryption progress.
  - `BleMeshRadarVisualizer.dart`: Animated radar screen showing nearby bouncer phones and relative signal strengths (RSSI).
  - `PeerNodeHealthTable.dart`: Roster of connected scanner devices with battery and unsynced scan packet counts.
  - `PingTestTriggerButton.dart`: Diagnostic trigger measuring inter-device radio latency across the mesh.
- **The 4 Fundamental States**:
  - **Loading State**: Progress bar spinning during manifest chunk downloads and cryptographic key verification.
  - **Empty State**: (If zero mesh peers detected) Alert box: *"No nearby bouncers detected on BLE mesh. Ensure Bluetooth and Location permissions are enabled on all devices."*
  - **Active / Populated State**: Animated node radar showing active BLE mesh with real-time RSSI signal bars.
  - **Error / Offline State**: Warning banner: *"Internet unavailable: Operating in strict local mesh mode. Scans will synchronize across peer bouncers via BLE."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - `GET /api/v1/gate/manifest/:eventId` (Downloads encrypted SQLite database file).
  - P2P Native Protocol: Google Nearby Connections API (`Strategy.P2P_CLUSTER`, Service ID: `tick8s_mesh`).
- **Payload Schema / TypeScript Interface**:

```typescript
export interface GateManifestPayload {
  eventId: string;
  manifestVersion: string;
  totalTickets: number;
  encryptionAlgorithm: 'AES-256-GCM';
  checksumSha256: string;
  manifestBinaryUrl: string;
}

export interface BleMeshGossipPacket {
  packetType: 'TICKET_SCANNED' | 'WRISTBAND_PAIRED' | 'PING';
  ticketSerialNumber: string;
  totpWindowScanned: number;
  scannedAtGate: string;
  bouncerDeviceId: string;
  timestamp: number;
  meshSignature: string;
}
```
- **Local Cache & Storage**: Encrypted SQLite Cipher database stored on device flash memory (`/data/user/0/.../databases/tick8s_manifest.db`).

### 4. Edge Cases & Resilience Mechanisms
- **Node Drops Out of Mesh**: If a bouncer walks out of radio range (e.g., to the parking lot), their device queues scans locally in SQLite; when they walk back within 80m, the mesh automatically fires an anti-entropy reconciliation sync.
- **Split-Brain Network Partition**: Two separate clusters of bouncers at opposite stadium wings synchronize as soon as any single roaming device passes between them.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Complete manifest for 3,500 tickets downloads and validates in $\le 4\text{ seconds}$ on Wi-Fi.
- [ ] Encrypted SQLite Cipher database unlocks with local private key without network connectivity.
- [ ] BLE mesh forms automatically between devices within 10 seconds of app launch.
- [ ] Test broadcast packet reaches all connected nodes in $\le 150\text{ ms}$.

---

## Page 23: Low-Light Ingress Viewfinder Scanner
- **Route / File Path**: `apps/mobile-scanner/lib/views/viewfinder_scanner_view.dart` (Flutter Native Android)
- **Target Persona & Access Level**: Venue Bouncer scanning tickets under nighttime lighting conditions; Authenticated Bouncer Session.
- **Core User Goal**: Scan attendee QR codes continuously in under 150ms per scan with hardware-accelerated low-light compensation and auto-torch.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Viewfinder guidance text: `font-display text-lg font-bold text-[#F0F4F8]`. Scans per minute counter: `font-mono text-sm text-[#00FFA3]`. Battery indicator: `font-mono text-xs text-[#8B9BB4]`.
- **Geometric Silhouettes**: Chamfered neon reticle overlay (`#00FFA3`) with 45° corner target brackets. Glass control buttons floating at the bottom with high contrast opacity (`rgba(9, 13, 22, 0.85)`).
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [⚙️ DIAGNOSTIC]            GATE 1: MAIN STADIUM TURNSTILES              [⚡ TORCH: ON] [🔋 91%]     |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|                       SCAN VELOCITY: 34 SCANS / MIN | TOTAL INGRESS: 1,640                         |
|                                                                                                    |
|                   + - - - - - - - - - - - - - - - - - - - - - - - - +                              |
|                   |  ┌                                           ┐  |                              |
|                   |                                                 |                              |
|                   |                                                 |                              |
|                   |                [ CAMERA VIEWFINDER ]            |                              |
|                   |                                                 |                              |
|                   |             ALIGN ATTENDEE QR CODE HERE         |                              |
|                   |             (AUTO-EXPOSURE & NIGHT BOOST)       |                              |
|                   |                                                 |                              |
|                   |                                                 |                              |
|                   |  └                                           ┘  |                              |
|                   + - - - - - - - - - - - - - - - - - - - - - - - - +                              |
|                                                                                                    |
|                 ⚡ SCAN TIME: <120ms | 🟢 BLE MESH ACTIVE | 📶 0 kbps RESILIENT                    |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
| CONTROLS & MANUAL SEARCH:                                                                          |
| [🔦 TOGGLE FLASHLIGHT]    [🔍 SEARCH MOBILE / ID MANUALLY]    [🎟️ PAIR WRISTBAND]    [⏸️ PAUSE]   |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `CameraPreviewScannerStream.dart`: Low-latency camera preview using Google ML Kit Barcode Scanning with continuous autofocus.
  - `ChamferedReticleOverlay.dart`: High-visibility geometric reticle that pulses on target acquisition.
  - `AutoTorchLightController.dart`: Ambient light sensor monitor that automatically suggests or enables flashlight in dark environments.
  - `ManualLookupBottomSheet.dart`: Slide-up sheet allowing bouncers to look up attendees by mobile number when screen is shattered.
- **The 4 Fundamental States**:
  - **Loading State**: Camera initialization spinner with hardware sensor calibration.
  - **Empty State**: Active live viewfinder waiting for barcode/QR to enter bounding box.
  - **Active / Populated State**: Barcode detected within frame; immediate freeze-frame capture and transition to feedback screen.
  - **Error / Offline State**: (If camera fails) Fallback dialogue: *"Camera sensor busy or hardware fault. Tap here to restart camera service or use manual search."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - Local Camera Video Stream (1280x720 @ 60 FPS).
  - Local SQLite Cipher table: `tickets` (queries `totp_secret_seed`, `scan_status`, `tier_name` in <10ms).
- **Payload Schema / TypeScript Interface**:

```typescript
export interface ScannedQrPayload {
  version: number;
  ticketSerialNumber: string;
  currentTotpCode: string;
  salt: string;
}

export interface LocalScanVerificationResult {
  status: 'VALID' | 'DUPLICATE' | 'EXPIRED_TOTP' | 'INVALID_TOKEN' | 'WRONG_GATE';
  ticketSerialNumber: string;
  attendeeName: string;
  tierName: string;
  gateAssigned: string;
  initialScanTimestamp?: string;
  initialScanGate?: string;
}
```
- **Local Cache & Storage**: SQLite index on `ticket_serial_number` ensures sub-10ms query execution.

### 4. Edge Cases & Resilience Mechanisms
- **Nighttime Floodlight Glare & Phone Reflections**: The camera pipeline applies real-time contrast stretching and threshold binarization to read screens even through scratched protective films and glare.
- **Cracked Attendee Phone Screens**: ML Kit multi-format engine decodes distorted or partially damaged QR symbols without bouncer intervention.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] End-to-end scan detection and verification takes $\le 150\text{ ms}$ on entry-level Android devices.
- [ ] Viewfinder runs smoothly at 60 FPS without overheating phone battery.
- [ ] Flashlight toggle responds instantaneously to single tap.
- [ ] App operates indefinitely with device in Airplane Mode.

---

## Page 24: Multi-State Scan Feedback Screen (Green / Crimson / Amber / Blue)
- **Route / File Path**: `apps/mobile-scanner/lib/views/scan_feedback_modal_view.dart` (Flutter Native Android)
- **Target Persona & Access Level**: Venue Bouncer needing immediate, unambiguous visual and auditory feedback; Authenticated Bouncer Session.
- **Core User Goal**: Receive unmissable full-screen visual signaling (Green, Crimson, Amber, Blue), haptic vibration pulses, and audio cues to admit or halt attendees.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Full-screen status banner: `font-display text-4xl font-black text-[#090D16] tracking-wider`. Attendee name: `font-display text-2xl font-black`. Pass details: `font-mono text-lg font-bold`.
- **Geometric Silhouettes**: Full-screen color immersion covering 100% of the display viewport. Giant central status icon with chamfered detail card.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  ████████████████████████████████████████████████████████████████████████████████████████████████  |
|  ██                                                                                            ██  |
|  ██                             🟢 STATE 1: VALID TICKET - ENTRY GRANTED                       ██  |
|  ██                                                                                            ██  |
|  ██                                        ✅ [ACCESS GRANTED]                                  ██  |
|  ██                                                                                            ██  |
|  ██                             ATTENDEE: RAHUL KUMAR                                          ██  |
|  ██                             TIER: GENERAL STUDENT PASS (ZONE A)                            ██  |
|  ██                             PASS SERIAL: #T8-2026-9481                                     |
|  ██                                                                                            ██  |
|  ██                             [SOUND: DOUBLE HIGH CHIME ♫]                                   ██  |
|  ██                             [HAPTIC: RAPID DOUBLE PULSE]                                   ██  |
|  ██                                                                                            ██  |
|  ████████████████████████████████████████████████████████████████████████████████████████████████  |
|                                                                                                    |
|  ------------------------------------------------------------------------------------------------  |
|                                                                                                    |
|  ████████████████████████████████████████████████████████████████████████████████████████████████  |
|  ██                                                                                            ██  |
|  ██                             🔴 STATE 2: DUPLICATE SCAN - PASS REJECTED!                    ██  |
|  ██                                                                                            ██  |
|  ██                                        ⛔ [HALT ATTENDEE]                                  ██  |
|  ██                                                                                            ██  |
|  ██                             TICKET ALREADY SCANNED 14 MINUTES AGO!                         ██  |
|  ██                             FIRST SCANNED AT: GATE 1 TURNSTILE (19:41 PM)                  ██  |
|  ██                             ATTENDEE: RAHUL KUMAR (#T8-2026-9481)                          ██  |
|  ██                                                                                            ██  |
|  ██                             [SOUND: LOUD KLAXON BUZZ 🚨]                                    ██  |
|  ██                             [HAPTIC: LONG CONTINUOUS HEAVY BUZZ]                           ██  |
|  ██                                                                                            ██  |
|  ████████████████████████████████████████████████████████████████████████████████████████████████  |
|                                                                                                    |
|  ------------------------------------------------------------------------------------------------  |
|                                                                                                    |
|  🟡 STATE 3: AMBER (EXPIRED TOTP / CLOCK DRIFT)   | 🔵 STATE 4: BLUE (VIP - PAIR WRISTBAND REQUIRED)|
|  "Ask attendee to refresh their Tick8's app"      | "Valid VIP Pass: Tap button to pair RFID band"  |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
| [⚡ TAP ANYWHERE ON SCREEN OR WAIT 1.2s TO RETURN TO VIEWFINDER]                                   |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `FullScreenStatusCard.dart`: Dynamic full-screen container transitioning background colors:
    - **Green (`#00FFA3`)**: Valid pass; access permitted.
    - **Crimson (`#FF3366`)**: Duplicate pass or revoked pass; halt attendee.
    - **Amber (`#FFB800`)**: Expired 15s TOTP token; ask attendee to open live pass.
    - **Blue (`#00BFFF`)**: Valid VIP tier requiring physical wristband fast-pairing.
  - `HapticFeedbackEngine.dart`: Native Android vibration pattern generator triggering distinct tactile alerts.
  - `AudioChimePlayer.dart`: Low-latency audio synthesizer playing recognizable auditory cues even in noisy stadium environments.
  - `AutoResetTimer.dart`: 1.2-second auto-dismiss timer returning back to active scanner without requiring touch.
- **The 4 Fundamental States**:
  - **Loading State**: (Brief 20ms transition while evaluating hash).
  - **Active State (Green)**: Full-screen mint glow with attendee name, tier, and green checkmark.
  - **Reject State (Crimson)**: Full-screen red alert showing initial scan timestamp, initial gate, and warning siren.
  - **Action Required State (Blue/Amber)**: Prompts bouncer to take secondary action (pair wristband or request live app refresh).

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - In-Memory Validation Engine: Evaluates scanned TOTP hash against local SQLite attendee secret seed:
    $$\text{TOTP} = \text{Truncate}(\text{HMAC-SHA1}(K, \lfloor(T - T_0)/15\rfloor))$$
  - Broadcast Engine: Emits `BleMeshGossipPacket` across BLE mesh immediately upon green scan.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface ScanFeedbackState {
  screenColor: 'GREEN' | 'CRIMSON' | 'AMBER' | 'BLUE';
  headerText: string;
  subText: string;
  attendeeName: string;
  ticketTier: string;
  ticketSerialNumber: string;
  duplicateDetails?: {
    firstScannedGate: string;
    firstScannedTime: string;
    minutesElapsed: number;
  };
  wristbandActionRequired: boolean;
}
```
- **Local Cache & Storage**: Scan record appended to local SQLite `scanned_passes` table and queued for cloud sync.

### 4. Edge Cases & Resilience Mechanisms
- **Aggressive Pass-Back Over Gate Turnstile**: If an attendee passes their phone back over the turnstile to a friend in line, the friend’s scan triggers the Crimson Screen (`DUPLICATE`) within 10 milliseconds, showing the exact gate and photo of the first entry.
- **High Background Noise**: Bouncer feels the physical haptic vibration pattern even if stage speakers are blasting at 100 dB.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] Green screen displays with high-contrast text visible in bright sunlight or darkness.
- [ ] Crimson screen fires immediately upon re-scanning the same ticket token.
- [ ] Haptic feedback patterns are tactilely distinct between valid and duplicate scans.
- [ ] Screen auto-dismisses back to active viewfinder within $1.2\text{ seconds}$.

---

## Page 25: Physical Credential & Serialized RFID/Tyvek Fast-Pairing
- **Route / File Path**: `apps/mobile-scanner/lib/views/wristband_pairing_view.dart` (Flutter Native Android)
- **Target Persona & Access Level**: VIP Gate Bouncer / Credential Desk Volunteer; Authenticated Bouncer Session.
- **Core User Goal**: Bind a physical serialized Tyvek wristband or RFID/NFC chip to an attendee's digital pass in under 1 second.

### 1. Design Tokens & Visual Layout
- **Typography & Color Hierarchy**: Pairing title: `font-display text-2xl font-bold text-[#F0F4F8]`. Scanned wristband serial: `font-mono text-3xl font-black text-[#00FFA3]`. Instructions: `font-sans text-sm text-[#8B9BB4]`.
- **Geometric Silhouettes**: NFC radio target circle pulsing with cyber mint rings. Dual-column pairing card showing digital pass on the left and physical wristband on the right.
- **ASCII Wireframe / Layout Blueprint**:

```
+----------------------------------------------------------------------------------------------------+
| [< CANCEL]                 PHYSICAL WRISTBAND FAST-PAIRING                 [GATE 2: VIP INGRESS]   |
+----------------------------------------------------------------------------------------------------+
| DIGITAL PASS VERIFIED:                                                                             |
| +------------------------------------------------------------------------------------------------+ |
| | ATTENDEE: SNEHA KUMARI                                      TIER: VIP FRONT-ROW PIT PASS       | |
| | PASS SERIAL: #T8-2026-1030                                  STATUS: 🟢 READY FOR PAIRING       | |
| +------------------------------------------------------------------------------------------------+ |
|                                                                                                    |
| STEP 2: PAIR PHYSICAL CREDENTIAL (TYVEK BARCODE OR RFID NFC CHIP):                                 |
|                                                                                                    |
|                                     (( 📡 RFID / NFC TARGET ))                                     |
|                                                                                                    |
|                                 HOLD WRISTBAND CHIP AGAINST PHONE                                  |
|                                      OR SCAN TYVEK 1D BARCODE                                      |
|                                                                                                    |
|                        +------------------------------------------+                                |
|                        | WRISTBAND DETECTED: #TYV-90412           |                                |
|                        | CHIP UID: 04:A2:8F:12:90:61 (NTAG213)    |                                |
|                        +------------------------------------------+                                |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
| ⚡ TICK8'S INSTANT BINDING ENGINE:                                                                 |
| Binding this wristband locks the credential to Sneha Kumari. Any subsequent scan of this wristband  |
| at backstage or VIP lounge gates will instantly verify her identity without requiring her phone.   |
|                                                                                                    |
| [⚡ CONFIRM PAIRING & ADMIT GUEST (Chamfered Mint Button) →]                                       |
+----------------------------------------------------------------------------------------------------+
```

### 2. Key Components & Interactive State Machine
- **Component Breakdown**:
  - `NfcChipReaderStream.dart`: Native Android NFC reader listening for ISO 14443 Type A / NTAG213 chips.
  - `Barcode128ReaderStream.dart`: Camera barcode reader for physical Tyvek wristband serialized 1D barcodes.
  - `CredentialBindingAnimation.dart`: Visual lock animation confirming cryptographic pairing of digital pass ID with physical serial.
  - `WristbandReassignmentDialog.dart`: Supervisor override dialogue if a wristband was snapped or damaged.
- **The 4 Fundamental States**:
  - **Loading State**: NFC radio active and listening; camera scanner active for barcode fallback.
  - **Empty State**: Waiting for physical wristband tap or barcode scan.
  - **Active / Populated State**: Wristband serial detected; details render in neon green with confirmation button.
  - **Error / Offline State**: (If wristband already used) Crimson alert: *"Wristband #TYV-90412 is already paired to another attendee! Grab a fresh wristband from the box."*

### 3. Data Ingress / Egress & Backend Contracts
- **Primary Data Sources**:
  - Local NFC Sensor: Reads physical chip UID.
  - Local SQLite Cipher table: `wristband_registry` (checks uniqueness and binds serial to ticket record).
  - BLE Mesh Broadcast: Emits `WRISTBAND_PAIRED` packet to all peer bouncers.
- **Payload Schema / TypeScript Interface**:

```typescript
export interface WristbandPairingRecord {
  ticketSerialNumber: string;
  wristbandSerialNumber: string;
  wristbandChipUid?: string;
  pairedByBouncerId: string;
  pairedAtGate: string;
  pairedTimestamp: number;
}
```
- **Local Cache & Storage**: Written directly to local SQLite database and synchronized across mesh in $<150\text{ ms}$.

### 4. Edge Cases & Resilience Mechanisms
- **Duplicate Wristband Fraud**: If a staff member accidentally scans a wristband that was already issued to someone else, the local database rejects the pairing instantly with an audible error tone.
- **Phone Battery Dies Post-Entry**: Once paired, the attendee can re-enter VIP lounges or backstage areas solely by tapping their physical wristband against any bouncer's phone.

### 5. Acceptance Criteria & QA Gate Checklist
- [ ] NFC chip detection and UID capture occurs within $\le 300\text{ ms}$ of contact.
- [ ] Tyvek 1D barcode scanner decodes Code 128 barcodes reliably in low ambient light.
- [ ] Pairing an already-assigned wristband displays an unmistakable duplicate warning.
- [ ] Paired wristband record propagates across all gate bouncers via BLE mesh within $\le 500\text{ ms}$.

---

## 📊 MASTER SPECIFICATION VERIFICATION & ROUTE AUDIT MATRIX

| Page # | Page Title | Route Path | Primary Persona | Core Resilience Mechanism |
| :---: | :--- | :--- | :--- | :--- |
| **01** | Hyperlocal Discovery Homepage | `apps/web-consumer/app/(discovery)/page.tsx` | Student Attendee | Service Worker Cache + Offline Card Rendering |
| **02** | Global Search & Filter Matrix | `apps/web-consumer/app/(discovery)/search/page.tsx` | Attendee / Student | Debounced Client-Side Index + Fuzzy Postgres Matching |
| **03** | Event Detail & Performer Showcase | `apps/web-consumer/app/(discovery)/events/[slug]/page.tsx` | Attendee / Student | Police NOC Seal Verification + Multi-Ratio Media |
| **04** | Smart Checkout & Squad Discount Engine | `apps/web-consumer/app/(checkout)/checkout/[eventId]/page.tsx` | Authenticated Buyer | Upstash Redis Redlock 15-Minute Seat Hold |
| **05** | Viral WhatsApp Split-Payment Screen | `apps/web-consumer/app/(checkout)/checkout/[eventId]/split/page.tsx`| Squad Leader | WebSocket UPI Settlement + Auto-Refund Timeout |
| **06** | Digital Pass & Vault Wallet | `apps/web-consumer/app/(wallet)/tickets/[ticketId]/page.tsx` | Ticket Holder | 15s Dynamic RFC 6238 TOTP + Anti-Screenshot Engine |
| **07** | User Profile & Historical Ledger | `apps/web-consumer/app/(profile)/profile/page.tsx` | Registered User | IndexedDB Ticket Vault + Offline GST Receipts |
| **08** | Promoter Dashboard & Quota Leaderboard | `apps/pwa-promoter/app/(dashboard)/promoter/dashboard/page.tsx` | Campus Ambassador | Real-time Radial Quota Meter + Float Warnings |
| **09** | Affiliate Link Generator & WhatsApp Hub | `apps/pwa-promoter/app/(marketing)/promoter/links/page.tsx` | Campus Ambassador | Dynamic Canvas QR Injection + WhatsApp Intents |
| **10** | Digital POS In-Person Cash Terminal | `apps/pwa-promoter/app/(pos)/promoter/pos/page.tsx` | Campus Ambassador | 10-Second Rapid Cash Sale + Offline Quota Issue |
| **11** | Cash Float Meter & Settlement Handshake | `apps/pwa-promoter/app/(settlement)/promoter/settlement/page.tsx`| Campus Ambassador | 6-Digit Cryptographic Handshake OTP Escrow |
| **12** | Host Workspace & Multi-Tenant Setup | `apps/web-organizer/app/(dashboard)/organizer/workspaces/page.tsx`| Event Convener | Multi-Tenant Clerk Isolation + Zero Upfront SaaS |
| **13** | 8-Step Event Creation & Police NOC Studio | `apps/web-organizer/app/(events)/organizer/events/new/page.tsx` | Event Convener | 1-Click Police/SDO Legal Affidavits Generator |
| **14** | Project Plan OS: 248-Task Kanban Room | `apps/web-organizer/app/(events)/organizer/events/[id]/plan/page.tsx`| Committee Heads | Algorithmic Event Readiness Scoring Formula |
| **15** | Live Ingress Odometer & Capacity Meter | `apps/web-organizer/app/(events)/organizer/events/[id]/live/page.tsx`| Security Chief | Real-Time WebSocket Odometer + Stampede Alerts |
| **16** | Promoter Management & Central Cash Ledger | `apps/web-organizer/app/(events)/organizer/events/[id]/promoters/page.tsx`| Finance Lead | Cash Escrow Float Tracking + Host Settlement Modal |
| **17** | Attendee & Guest Management Drawer | `apps/web-organizer/app/(events)/organizer/events/[id]/attendees/page.tsx`| Guest Relations | Virtualized 3.5k Roster + Slide-Out Dossier Drawer |
| **18** | Turnkey Agency Marketplace ("Hire Us") | `apps/web-organizer/app/(marketplace)/organizer/marketplace/page.tsx`| Event Convener | Milestone Escrow Payouts + Verified Local Vendors |
| **19** | Team Settings & Granular RBAC Matrix | `apps/web-organizer/app/(settings)/organizer/settings/team/page.tsx` | Organization Owner | Granular Permission Matrix + Attendee PII Masking |
| **20** | Financial Settlements & Remittance Ledger| `apps/web-organizer/app/(finances)/organizer/finances/page.tsx` | Organization Owner | 0% Upfront Cost Remittance + 2FA Bank Payouts |
| **21** | Bouncer PIN Auth & Gate Selection | `apps/mobile-scanner/lib/views/login_gate_selection_view.dart` | Venue Bouncer | 4-Digit Offline PIN Verification + Gate Lock |
| **22** | Offline Manifest Sync & BLE Diagnostic | `apps/mobile-scanner/lib/views/sync_mesh_diagnostic_view.dart` | Security Lead | <3MB AES-256 SQLite Cipher + 80m BLE Gossip Mesh |
| **23** | Low-Light Ingress Viewfinder Scanner | `apps/mobile-scanner/lib/views/viewfinder_scanner_view.dart` | Venue Bouncer | <150ms ML Kit Scanning + Auto-Torch Night Mode |
| **24** | Multi-State Scan Feedback Screen | `apps/mobile-scanner/lib/views/scan_feedback_modal_view.dart` | Venue Bouncer | Full-Screen Visual Signals (Green/Red/Amber/Blue) |
| **25** | Serialized RFID/Tyvek Fast-Pairing | `apps/mobile-scanner/lib/views/wristband_pairing_view.dart` | VIP Gate Staff | <1s NFC/Barcode Credential Binding & Mesh Sync |

---

> [!IMPORTANT]
> **Production Verification Gate**: All 25 pages defined in this specification are mathematically modeled, architecturally coupled with the Tick8's zero-cost cloud topology, and conform to the Tick8's Cyber-Hyperlocal Design System. No additional views or routes may be added without revising this master specification.
