# 📱 Tick8’s™ Master Mobile-First Architecture & Viewport Specification (`mobile-view.md`)

> **Single Source of Truth (SSOT)**: Master Mobile UX, Anti-Slop Visual System, Viewport Ergonomics & 60 FPS Performance Specification  
> **System Classification**: Tick8’s Cyber-Hyperlocal Mobile Operating System  
> **Authoring Authority**: Principal Mobile UX Architect, Anti-Slop Design Director & Mobile Performance Lead  
> **Target Monorepo Applications**:
> 1. `apps/web-consumer` (Consumer Discovery PWA, Split-Pay Squads, Digital Pass Wallet)
> 2. `apps/pwa-promoter` (Campus Ambassador Mobile POS & Cash Float Hub)
> 3. `apps/mobile-scanner` (Gate Security & Bouncer Offline BLE Scanner — Flutter 3.29)
> 4. `apps/web-organizer` (Mobile Emergency Dashboard & Ingress Monitor)

---

## 🧭 Executive Architecture & System Navigation

```
==================================================================================================
                     TICK8’S™ MOBILE-FIRST OPERATIONAL ARCHITECTURE
==================================================================================================
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 1: THE BHARAT MOBILE ERGONOMICS & "THUMB-ZONE" LAW                                  │
 │ 40% Bottom Thumb Zone, Dynamic Viewport Height (100dvh), Safe-Area Insets & Fluid Typography │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Enforced By
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 2: ANTI-SLOP MOBILE VISUAL COMMANDMENTS (TELL → WHY → FIX)                           │
 │ Elimination of 6 fatal mobile design tells: Header Bloat, Scroll Traps, Microscopic CTAs     │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Visualized In
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 3: SCREEN-BY-SCREEN MOBILE LAYOUT ARCHITECTURE (EXACT 375PX ASCII WIREFRAMES)         │
 │ Consumer Home & Pass Wallet, Promoter 10s POS, Bouncer Scanner HUD & Emergency Ingress       │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Calibrated For
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 4: TOUCH ERGONOMICS & HAPTIC FEEDBACK MATRIX                                         │
 │ 48px/56px Touch Boundaries, 8px Buffer Clearance, Web Vibration API & Flutter Haptics        │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Optimized With
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 5: MOBILE MICRO-MOTION & 60 FPS PERFORMANCE BUDGETS                                  │
 │ Transform/Opacity Compositing, 60ms Stagger Rule, Spring Physics & Zero-Jank Animation       │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Hardened In
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 6: EXTREME LIGHTING, OUTDOOR GLARE & 0 KBPS OFFLINE RESILIENCE                      │
 │ 100,000 Lux Direct Sunlight (WCAG AAA > 14:1), Night Stadium 0 Lux Strobe, IndexedDB Offline  │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Audited By
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 7: MOBILE VISUAL QA PROTOCOL WITH AGENTATION MCP                                     │
 │ Automated On-Page Viewport Emulation (360px, 390px, 412px) & Annotation Resolution Loop       │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Certified Through
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ SECTION 8: THE PRE-SHIP MOBILE AUDIT GATE                                                    │
 │ The Mandatory 10-Point Pre-Push & Pre-Deploy Compliance Gate                                 │
 └──────────────────────────────────────────────────────────────────────────────────────────────┘
==================================================================================================
```

---

## 🏛️ Executive Ethos & The Bharat Mobile Ground Realities

### The Hardware Reality of Tier-2/3 Bharat
Tick8’s is engineered from first principles for the operational ground realities of Tier-2 and Tier-3 Indian youth and campus ecosystems (**Sasaram, Gaya, Patna, Kota, Dehri-on-Sone, Varanasi**). Our interfaces never assume high-end flagship smartphones or seamless 5G connectivity. They are optimized for:

- **The Device Fleet**: Sub-₹15,000 budget Android hardware (**Redmi Note 10/11/12, Realme C-series, Samsung Galaxy M/F-series, Vivo Y/T-series, Poco C/M-series**).
- **Silicon & Memory Constraints**: Entry-level SoCs (MediaTek Helio G85/G88/G99, Snapdragon 680/685) paired with Mali-G52/G57 or Adreno 610 GPUs. Systems have 3GB to 6GB RAM, with aggressive background process killing enforced by aggressive OS shells (MIUI, ColorOS, Realme UI).
- **Thermal Throttling Under Ambient Heat**: Under direct 42°C Indian summer sunlight, budget phone processors aggressively throttle within 90 seconds, halving screen refresh rates from 90Hz/120Hz to unsteady 30–50 FPS if layouts cause GPU overdraw.
- **Physical Wear & Tear**: Cracked tempered glass screen protectors, degraded oleophobic coatings covered in dust and sweat, and phantom touches along display borders.

### The Viewport Matrix
Mobile viewports must strictly scale across three empirical viewport tiers without introducing a single pixel of horizontal overflow:
1. **360px × 800px (The Bharat Base)**: Budget 20:9 panels (Realme C21, Redmi 9A, Infinix Smart). Every card, modal, and button must breathe without text truncation or horizontal overflow.
2. **375px × 812px (The Baseline Standard)**: Historical iOS/Android golden ratio; used as our primary ASCII architectural wireframe standard.
3. **390px × 844px & 412px × 915px (Modern Tier-2 Flagship / Phablet)**: Samsung Galaxy M34, Redmi Note 12 Pro, Pixel 7.

### The Dual Physical Extremes
1. **Midday Coaching Hubs (Kota, Sasaram, Patna)**: 100,000 lux outdoor ambient illumination. Students standing outside Allen, Physics Wallah, or Khan GS Research Centre under direct sunlight trying to book cultural fest passes or split payments. Screens reflect bright blue sky; standard gray-on-white text is completely invisible.
2. **Night Stadium Grounds (0–5 lux, 110dB Bass)**: Nighttime college festivals and sports fests. Pitch-black darkness illuminated only by stage lasers and mobile flashlights. Ambient roar from 1,000-watt subwoofers vibrating phone microphones. Gate turnstiles experience intense physical crowd surges, and cellular towers collapse under congestion (**0 kbps packet loss**).

---

## ⚡ The Operational Power of Our Installed Skills Roster

To guarantee that Tick8's mobile experience remains unassailable, this specification synthesizes the exact operational mechanics of the repository's installed skills:

1. **Anti-Slop & Cyber-Hyperlocal UI Suite**:
   - `anti-slop-antislop`, `anti-slop-antislop-ui`, `anti-slop-antislop-layoutmobile`, `anti-slop-antislop-human`, `anti-slop-antislop-copywriting`, `taste-skill`, `ui-ux-pro-max-skill`, `ui-skills`, `frontend-design`, `transitions.dev`.
   - *Applied Power*: Eradicates mobile AI slop (tiny close buttons, nested scroll traps, header bloat), enforces Obsidian Void (`#090D16`) with Electric Mint (`#00FFA3`), 45° chamfered geometry, and fluid viewport reflow without horizontal scrollbars.
2. **Motion Performance & Accessibility Suite**:
   - `fixing-motion-performance`, `fixing-accessibility`, `baseline-ui`.
   - *Applied Power*: Hardware-accelerated 60 FPS transitions (`transform`, `opacity`), 60ms staggered entrances, zero layout thrashing on budget Android devices, and WCAG 2.1 AAA contrast under blazing Indian sunlight.
3. **Security, Auditing & Pre-Deploy Gate**:
   - `security-audit-skill` (Cloudflare), `project-codeguard`, `SecuritySkills`, `secure-agent-playbook` (OWASP), `secrets-scan`.
   - *Applied Power*: Hardens mobile client storage (IndexedDB, PWA Service Worker caching) against token leakage, prevents QR screenshot passback attacks via rolling 15-second TOTP cryptography, and audits mobile data boundaries.
4. **System Design & Architecture Suite**:
   - `system-design-skills`, `architecture-designer`, `caching`.
   - *Applied Power*: Guarantees sub-1.5s First Contentful Paint (FCP) on throttled 3G/4G, zero-network SQLite cipher offline operations, and local P2P BLE mesh synchronization.
5. **Visual QA & Live Feedback Loop**:
   - `agentation` MCP (`localhost:4747`).
   - *Applied Power*: Establishes automated on-page mobile viewport validation across 360px, 375px, 390px, and 412px viewports, directly resolving user feedback annotations.

---

## 📱 1. The Bharat Mobile Ergonomics & "Thumb-Zone" Law

### 1.1 The 40% Bottom Thumb Zone Rule

Modern smartphones average 6.5 to 6.7 inches diagonal with tall 20:9 aspect ratios. On these devices, the upper 60% of the screen is physiologically unreachable with one-handed single-thumb grip without precarious hand gymnastics that risk dropping the device.

```
==================================================================================================
                     THE 3-TIER ERGONOMIC VIEWPORT ALLOCATION (375px x 812px)
==================================================================================================

  0px ┌────────────────────────────────────────────────────────┐
      │ [10:42] 🔋 📶               SASARAM POLYTECHNIC ⌵   [🔍] │ ◄── STATUS / BREADCRUMB
      ├────────────────────────────────────────────────────────┤
      │                                                        │
      │   ZONE 1: DANGER STRETCH ZONE (Top 25% | 0 - 200px)     │
      │   • Reachability: Extreme finger strain / 2-hand shift  │
      │   • Allowed: Read-only info, city selector, status     │
      │   • Strictly Banned: Primary CTAs, checkout triggers    │
      │                                                        │
200px ├────────────────────────────────────────────────────────┤
      │                                                        │
      │   ZONE 2: NEUTRAL REACH ZONE (Middle 35% | 200 - 485px)│
      │   • Reachability: Comfortable eye glance, medium thumb  │
      │   • Allowed: Event banner posters, ticket tier details,│
      │     dynamic TOTP QR codes, description copy             │
      │                                                        │
485px ├────────────────────────────────────────────────────────┤
      │                                                        │
      │   ZONE 3: THE GOLDEN THUMB ZONE (Bottom 40% | 485-812px)│
      │   • Reachability: Natural, effortless single-thumb arc │
      │   • Mandated: ALL primary conversion actions:          │
      │     - [ PAY ₹199 VIA UPI / SPLIT-PAY ]                 │
      │     - [ ISSUE PASS & COLLECT CASH ]                    │
      │     - [ TOGGLE TORCH 🔦 ] (Bouncer Scanner)            │
      │     - 56px Numeric Touch Keypad (Promoter POS)         │
      │     - Bottom Navigation Bar (48px targets)             │
      │                                                        │
812px └────────────────────────────────────────────────────────┘
==================================================================================================
```

#### The Radial Thumb Arc Geometry
Whether held in the right or left hand, human thumb biomechanics sweep an elliptical arc anchored at the bottom corner of the palm. High-frequency conversion controls must sit inside this radial sweet spot:

```
Right-Hand Grip Arc:                   Left-Hand Grip Arc:
┌────────────────────────┐             ┌────────────────────────┐
│                        │             │                        │
│                        │             │                        │
│        . - ~ - .       │             │       . - ~ - .        │
│    . '           ' .   │             │   . '           ' .    │
│  /      NATURAL      \ │             │ /      NATURAL      \  │
│ |      THUMB ARC      |│             │|      THUMB ARC      | │
│  \                   / │             │ \                   /  │
│   ' .             . '  │             │   ' .             . '   │
│       ` - . _ . - '  (Thumb Pivot)   │ (Thumb Pivot) - . _ . -'
└────────────────────────┘             └────────────────────────┘
```

#### Non-Negotiable Thumb-Zone Invariants:
1. **The Primary CTA Floor**: Primary checkout, reservation, or pass-issuance buttons must NEVER sit at the top of a scroll container or beneath arbitrary form inputs. They must dock in a fixed bottom floating tray (`sticky bottom-0` or `fixed bottom-0 left-0 right-0`) with safe-area padding.
2. **Two-Thumb Bouncer Emergency Exception**: In `apps/mobile-scanner`, secondary controls like manual ticket ID entry or flashlight toggle must sit symmetrically at the bottom-left and bottom-right edges to support instant one-tap trigger without obscuring the camera viewfinder.

---

### 1.2 Dynamic Viewport Unit Discipline (`100dvh` vs `100vh`)

#### The Fatal `100vh` Bug on Mobile Browsers
When a web application uses `height: 100vh`, mobile browsers (Chrome on Android, Safari on iOS) calculate the viewport height based on the screen *excluding* the dynamic browser address bar and navigation controls. 
- When the user scrolls, the address bar retracts, causing `100vh` to jump by 56px–72px.
- When the address bar is visible, `100vh` pushes bottom-anchored CTAs off-screen beneath the fold, triggering unintentional vertical scrolling and hiding critical action buttons.

#### The Mandatory Viewport Solution
All full-screen mobile viewports, drawers, and scan viewfinders in Tick8's must use `100dvh` (Dynamic Viewport Height) with fallback to `100svh` (Small Viewport Height) or `-webkit-fill-available`:

```css
/* Core CSS Viewport Standard in packages/ui/src/styles/globals.css */
.min-h-screen-safe {
  min-height: 100vh; /* Fallback for legacy webviews */
  min-height: 100svh; /* Small viewport fallback */
  min-height: 100dvh; /* Dynamic viewport height standard */
}

.h-screen-safe {
  height: 100vh;
  height: 100svh;
  height: 100dvh;
}
```

```tsx
// Tailwind v4 Utility Class Application
<main className="min-h-dvh w-full bg-[#090D16] text-[#F0F4F8] flex flex-col justify-between overflow-x-hidden">
  {/* Content Layer */}
</main>
```

#### Safe-Area Inset Architecture
Modern Android devices feature diverse hardware interruptions: center punch-hole cameras, waterdrop notches, left-aligned punch holes, and Android 13/14 gestural home indicator lines.

Every full-height layout, bottom sheet, and fixed action tray must incorporate CSS environment variables:

```css
/* Safe-area insets applied via Tailwind v4 arbitrary values */
.pt-safe {
  padding-top: env(safe-area-inset-top, 0px);
}
.pb-safe {
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
.pb-safe-tray {
  padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
}
.px-safe {
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: env(safe-area-inset-right, 0px);
}
```

```tsx
// Standard Bottom Floating Action Tray in apps/web-consumer
<div className="fixed bottom-0 left-0 right-0 z-50 bg-[#090D16]/95 backdrop-blur-md border-t border-white/10 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.6)]">
  <button className="h-14 w-full bg-[#00FFA3] text-[#090D16] font-display font-bold text-base uppercase tracking-wider rounded-none [clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%)] active:scale-[0.98] transition-transform">
    Pay ₹199 via UPI
  </button>
</div>
```

---

### 1.3 Fluid Clamped Typography Scale

To ensure that text never wraps into clumsy 4-line blocks on narrow 360px screens while maintaining punchy impact on 414px devices, all typography sizes are governed by mathematical CSS `clamp()` functions:

$$\text{font-size} = \text{clamp}(\text{MIN}, \text{VIEWPORT\_SCALING}, \text{MAX})$$

```
==================================================================================================
                           FLUID CLAMPED TYPOGRAPHY REFERENCE TABLE
==================================================================================================
Role / Level       CSS Clamp Formula                                360px Width  414px Width  Font Family
──────────────────────────────────────────────────────────────────────────────────────────────────
Display Hero (H1)  clamp(1.50rem, 4.0vw + 0.50rem, 2.25rem)         28.8px       34.5px       Plus Jakarta Sans (800)
Section Title (H2) clamp(1.25rem, 3.0vw + 0.35rem, 1.75rem)         24.0px       27.8px       Plus Jakarta Sans (700)
Card Heading (H3)  clamp(1.10rem, 2.2vw + 0.30rem, 1.35rem)         20.0px       21.8px       Plus Jakarta Sans (600)
Price Display      clamp(1.75rem, 5.0vw + 0.50rem, 2.50rem)         34.0px       39.7px       JetBrains Mono (700)
Data / Counters    clamp(1.00rem, 2.0vw + 0.25rem, 1.25rem)         17.0px       18.8px       JetBrains Mono (600)
Body Regular       clamp(0.875rem, 1.2vw + 0.50rem, 1.00rem)        14.5px       15.5px       Inter (400/500)
Micro Badge/Label  clamp(0.6875rem, 0.8vw + 0.45rem, 0.75rem)       11.5px       12.0px       JetBrains Mono (600)
==================================================================================================
```

#### Tailwind v4 Typography Rules:
- **Price Integrity**: All currency symbols and figures (`₹199`) MUST use `font-mono tabular-nums` to prevent horizontal jitter when live countdown tickers or inventory hold counters update.
- **Word Wrapping Invariant**: Event titles in cards must use `line-clamp-2 break-words` to eliminate horizontal scroll bleed.

---

## 🚫 2. Anti-Slop Mobile Visual Commandments (Tell → Why → Fix)

Harnessing `anti-slop-antislop-layoutmobile`, `taste-skill`, and `anti-slop-antislop-ui`, all Tick8's interfaces must ruthlessly eliminate the 6 fatal mobile design tells:

```
==================================================================================================
                         THE 6 FATAL MOBILE SLOP TELLS & ARCHITECTURAL FIXES
==================================================================================================
```

### 1. The Floating Header Screen Cannibal
- **Tell**: A massive sticky top header (>80px tall) loaded with a full-size logo, search bar, city dropdown, and notifications icon that permanently consumes 15% to 20% of the vertical screen.
- **Why It Fails**: On an 800px tall phone, once the user triggers the virtual keyboard or scrolls, the active readable canvas is choked down to a claustrophobic 300px slit. The user feels trapped in an interactive letterbox.
- **The Tick8’s Fix**:
  - Ultra-slim 52px header (`h-[52px]`).
  - Scroll-direction detection: Auto-hides on downward scroll (`translate-y-[-100%]`) using hardware-accelerated CSS `transform`.
  - Re-emerges instantly on a 15px upward thumb scroll (`translate-y-0`).
  - Compact icon-only search pill with modal expander instead of an inline text field.

```tsx
// Implementation Pattern in apps/web-consumer/components/MobileHeader.tsx
export function MobileHeader() {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 60) {
        setIsVisible(false); // Auto-hide on scroll down
      } else {
        setIsVisible(true);  // Restore on scroll up
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 h-[52px] z-40 bg-[#090D16]/90 backdrop-blur-md border-b border-white/10 px-4 flex items-center justify-between transition-transform duration-200 ease-out ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="flex items-center gap-2">
        <span className="font-display font-extrabold text-base tracking-wider text-[#00FFA3]">TICK8’S</span>
        <span className="text-xs font-mono text-[#8B9BB4] border-l border-white/20 pl-2">SASARAM ⌵</span>
      </div>
      <button aria-label="Search Events" className="h-9 w-9 min-h-[48px] min-w-[48px] -mr-2 flex items-center justify-center text-[#F0F4F8]">
        <SearchIcon className="w-5 h-5" />
      </button>
    </header>
  );
}
```

---

### 2. The Horizontal Scroll Trap
- **Tell**: Full-width carousels with cards spanning 100% of the screen width and zero margin peek, nested directly inside a vertically scrolling page.
- **Why It Fails**: The user’s thumb tries to flick vertically to scroll down the page, but lands on the carousel. The touch handler intercepts the gesture, halting vertical movement and triggering an accidental horizontal card slide. The user gets stuck in a "scroll trap".
- **The Tick8’s Fix**:
  - Exact Card Peek Indicator: Cards must have a defined width of `82vw` (max `310px`), leaving exactly 16px of the next card clearly visible on the right edge.
  - CSS Scroll Snap: Enforce `snap-x snap-mandatory` with `scroll-pl-4` and `overscroll-x-contain`.
  - Vertical Stacking Priority: Event lists, ticket tiers, and promoter logs default to vertical stacks; carousels are strictly limited to featured event highlights.

```tsx
// Anti-Trap Carousel in apps/web-consumer/components/FeaturedCarousel.tsx
<div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-pl-4 px-4 pb-4 pt-1 overscroll-x-contain no-scrollbar">
  {events.map((event) => (
    <div key={event.id} className="w-[82vw] max-w-[310px] shrink-0 snap-start bg-[#121A2B]/80 border border-white/10 [clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%)]">
      {/* 16:9 Aspect Poster + Content */}
    </div>
  ))}
</div>
```

---

### 3. The Microscopic Close / Back Button
- **Tell**: A 20px–24px gray 'X' or back chevron placed at `top: 8px, right: 8px` on dialogs and modal screens.
- **Why It Fails**: On a moving auto-rickshaw or in a jostling gate crowd, tapping a 20px target results in a 65% mis-tap rate. Users accidentally tap background elements, exit forms involuntarily, or fail to dismiss dialogs, resulting in furious drop-offs.
- **The Tick8’s Fix**:
  - Strict Bounding Target: Minimum $48\text{px} \times 48\text{px}$ touch target via `-m-3 p-3` hit-box expansion or explicit `min-h-[48px] min-w-[48px]`.
  - High Optical Contrast: White icon on dark glass backdrop (`bg-white/10 hover:bg-white/20 active:bg-white/30`).
  - Active Press Feedback: `active:scale-90 transition-transform` giving immediate tactile visual proof of tap.

```tsx
// Resilient 48px Touch Back Button
<button
  type="button"
  onClick={() => router.back()}
  aria-label="Go back"
  className="h-12 w-12 min-h-[48px] min-w-[48px] flex items-center justify-center rounded-none bg-white/5 border border-white/10 text-[#F0F4F8] active:scale-90 active:bg-white/15 transition-all"
>
  <ChevronLeftIcon className="w-6 h-6 stroke-[2.5]" />
</button>
```

---

### 4. The Keyboard Shifting Layout Disaster
- **Tell**: Fixed bottom navigation bars or conversion buttons floating on top of input fields or getting pushed into the middle of the screen when the Android soft keyboard (Gboard) deploys.
- **Why It Fails**: When the virtual keyboard appears, the screen height drops from 800px to ~360px. A fixed bottom bar will directly cover the phone number or OTP input field, rendering typing blind.
- **The Tick8’s Fix**:
  - Keyboard-Aware Flex Container: Layout uses `min-h-dvh flex flex-col justify-between`.
  - CSS Focus Detection: Hide non-essential bottom navigation bars when inputs inside the form receive focus:
    `has-[:focus]:hidden` or via `window.visualViewport` resize listening.
  - Smooth Scroll Into View: Auto-center active input within visible window on focus:
    `element.scrollIntoView({ block: 'center', behavior: 'smooth' })`.

```tsx
// Promoter POS Form with Keyboard Protection in apps/pwa-promoter
<div className="flex flex-col min-h-dvh justify-between px-4 py-3">
  <form className="flex-1 space-y-4">
    <input
      type="tel"
      placeholder="10-digit Phone Number"
      onFocus={(e) => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' })}
      className="h-14 w-full bg-[#121A2B] border border-white/15 px-4 font-mono text-lg text-[#F0F4F8] focus:border-[#00FFA3] focus:outline-none"
    />
  </form>
  {/* Conversion CTA auto-adjusts above keyboard via flexbox flow */}
  <div className="pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))]">
    <button className="h-14 w-full bg-[#00FFA3] text-[#090D16] font-display font-bold text-base uppercase">
      Collect ₹199 & Issue Pass
    </button>
  </div>
</div>
```

---

### 5. The Unresponsive Horizontal Table Slop
- **Tell**: Dumping an 8-column desktop relational table (attendee lists, promoter cash float ledgers, ticket transaction histories) onto mobile screens with an ugly horizontal scrollbar.
- **Why It Fails**: Unreadable on mobile; users cannot compare columns without horizontal panning; swiping horizontally frequently triggers Android’s system "Back" gesture, navigating the user away and dumping unsaved work.
- **The Tick8’s Fix**:
  - Full Card-Stack Transformation: Convert every row into a standalone, chamfered mobile data card.
  - Tabular Key-Value Micro Grid: Left-aligned slate labels (`#8B9BB4`), right-aligned monospace values (`font-mono text-[#F0F4F8]`).
  - Prominent Status Chip: Visual tag in the top-right corner of each card.

```
Desktop Table Slop (BANNED):
| ID | Attendee | Phone | Tier | Price | Time | Status | Action |
[ === Awkward Horizontal Scroll Bar === ]

Tick8's Chamfered Mobile Card (MANDATED):
┌──────────────────────────────────────────────┐
│ #T8-88219                  [ 🟢 CHECKED IN ] │
├──────────────────────────────────────────────┤
│ Attendee:  Vikram Kumar (Sasaram Poly)       │
│ Phone:     +91 98350 *****                   │
│ Tier:      Student Early Bird (₹199)         │
│ Scanned:   21:04:12 @ Gate 2 (Bouncer Ajay)  │
└──────────────────────────────────────────────┘
```

---

### 6. The Washed-Out AI Gradient Background
- **Tell**: Blurry purple, pink, or indigo pastel gradients layered under translucent rounded pills.
- **Why It Fails**: Looks like generic AI boilerplate; causes severe dithering and color banding artifacts on budget 6-bit/8-bit LCD phone screens; washes out completely under midday Indian sunlight; accelerates battery drain on budget panels.
- **The Tick8’s Fix**:
  - Solid Obsidian Base: `#090D16` (Deep Obsidian Void) provides a 100% dark canvas that eliminates screen glare and maximizes contrast.
  - Cyber-Hyperlocal Glass Card: `rgba(18, 26, 43, 0.75)` backdrop with `backdrop-blur-md` and crisp `1px border-white/10`.
  - Electric Laser Accents: `#00FFA3` (Electric Mint) used exclusively on high-conversion focus elements.
  - 45° Chamfered Geometry: Ticket-stub silhouettes replace generic rounded bubbles.

---

## 📐 3. Screen-by-Screen Mobile Layout Architecture (ASCII Wireframes)

### 3.1 Consumer Discovery & Ticket Vault (`apps/web-consumer`)

#### Screen A: Mobile Homepage & Discovery Feed (`/`)
- **Viewport**: 375px × 812px
- **Key Modules**: 52px Sticky Auto-Hide Header, 3D Category Filter Strip, Chamfered Featured Event Card, Bottom Thumb Navigation Bar.

```
==================================================================================================
           APPS/WEB-CONSUMER: MOBILE HOMEPAGE & DISCOVERY FEED (375px x 812px)
==================================================================================================
  0px ┌────────────────────────────────────────────────────────┐
      │ [10:42] 📶 82%                                  [🔋]   │ ◄── NATIVE OS STATUS BAR
      ├────────────────────────────────────────────────────────┤
      │ ⚡ TICK8’S               📍 Sasaram ⌵             [🔍] │ ◄── 52px SLIM STICKY HEADER
      ├────────────────────────────────────────────────────────┤
      │ [🔥 All]  [🎵 Concerts]  [🏆 Sports]  [🎓 College Fest]│ ◄── 44px CATEGORY STRIP (SNAP-X)
      ├────────────────────────────────────────────────────────┤
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ ╔════════════════════════════════════════════════╗ │ │
      │ │ ║ [16:9 EVENT POSTER: SASARAM ROCK NIGHT 2026]  ║ │ │ ◄── 16:9 RATIO HERO POSTER
      │ │ ║ 📅 14 NOV • 07:00 PM    📍 ROHTAS STADIUM     ║ │ │
      │ │ ╚════════════════════════════════════════════════╝ │ │
      │ │ Sasaram College Youth Fest '26                     │ │ ◄── CLAMPED H2 (Plus Jakarta Sans)
      │ │ By Sasaram Student Council • 1.2k attending        │ │ ◄── SUBTEXT (Inter, Slate Muted)
      │ │                                                    │ │
      │ │ ┌──────────────────┐    ┌────────────────────────┐ │ │
      │ │ │ ₹199             │    │ [ QUICK BOOK ⚡ ]      │ │ │ ◄── GOLDEN THUMB ZONE ACTION
      │ │ │ font-mono / mint │    │ Chamfered Mint Button  │ │ │
      │ │ └──────────────────┘    └────────────────────────┘ │ │
      │ └────────────────────────────────────────────────────┘ │ ◄── 45° CHAMFERED EVENT CARD
      ├────────────────────────────────────────────────────────┤
      │ POPULAR IN BIHAR                               [See All]│
      │ ┌──────────────────────┐    ┌────────────────────────┐ │
      │ │ 16:9 Mini Poster     │    │ 16:9 Mini Poster       │ │ ◄── 82vw PEEK HORIZONTAL ROW
      │ │ Patna DJ Carnival    │    │ Gaya Folk Fiesta       │ │
      │ │ ₹249                 │    │ ₹149                   │ │
      │ └──────────────────────┘    └────────────────────────┘ │
      ├────────────────────────────────────────────────────────┤
      │   [🏠 Home]      [🔍 Explore]     [🎟️ Passes]    [👥 Squad]│ ◄── 60px BOTTOM THUMB NAV
      │                                                        │ ◄── pb-[env(safe-area-inset-bottom)]
812px └────────────────────────────────────────────────────────┘
==================================================================================================
```

#### Detailed Layout Specifications (`/`):
- **Container**: `min-h-dvh w-full bg-[#090D16] text-[#F0F4F8] flex flex-col justify-between`.
- **Category Pills**: `h-9 px-4 rounded-none bg-[#121A2B] border border-white/10 text-xs font-mono font-semibold tracking-wider text-[#8B9BB4] active:border-[#00FFA3] active:text-[#00FFA3]`.
- **Card Chamfer**: `[clip-path:polygon(0_0,calc(100%-14px)_0,100%_14px,100%_100%,0_100%)]`.
- **Bottom Navigation**: 60px height with safe-area padding. Each tab is `min-h-[48px] min-w-[48px]` with active icon tint `#00FFA3` and micro-label `font-mono text-[10px]`.

---

#### Screen B: Mobile Digital Pass Wallet (`/tickets/[id]`)
- **Viewport**: 375px × 812px
- **Key Modules**: Anti-Fraud Watermark, Rolling 15-Second Dynamic TOTP QR Viewport, Radial Countdown, Split-Pay Squad Status, Offline Storage Indicator.

```
==================================================================================================
           APPS/WEB-CONSUMER: MOBILE DIGITAL PASS WALLET (375px x 812px)
==================================================================================================
  0px ┌────────────────────────────────────────────────────────┐
      │ [ < Back ]            TICKET PASS #88219         [📤]  │ ◄── 52px HEADER (48px TOUCH TARGETS)
      ├────────────────────────────────────────────────────────┤
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ SASARAM ROCK NIGHT 2026                            │ │ ◄── EVENT TITLE
      │ │ STUDENT VIP ACCESS • GATE 2 ONLY                   │ │ ◄── TIER & GATE DESIGNATION
      │ ├────────────────────────────────────────────────────┤ │
      │ │                                                    │ │
      │ │   WATERMARK: ROLL #23CS048 • VIKRAM KUMAR          │ │ ◄── ANTI-SCREENSHOT FRAUD WATERMARK
      │ │                                                    │ │
      │ │        ┌──────────────────────────────────┐        │ │
      │ │        │ █▀▀▀▀▀█ ▄█▄█ █▀▀▀▀▀█             │        │ │ ◄── 240px x 240px HIGH-CONTRAST
      │ │        │ █ ███ █ ▄▀▄█ █ ███ █  [ QR ]     │        │ │     INVERTED DYNAMIC TOTP QR
      │ │        │ ▀▀▀▀▀▀▀ ▀ ▀  ▀▀▀▀▀▀▀             │        │ │     (REFRESHES EVERY 15 SECONDS)
      │ │        └──────────────────────────────────┘        │ │
      │ │                                                    │ │
      │ │        (●) 12s  Refreshing cryptographic token     │ │ ◄── RADICAL COUNTDOWN TIMER
      │ ├────────────────────────────────────────────────────┤ │
      │ │ SQUAD STATUS: [ 3 of 4 Paid ] • ₹199 Each          │ │ ◄── SPLIT-PAY PROGRESSION
      │ │ Amit (Paid) • Rahul (Paid) • Vikram (Paid) • ...   │ │
      │ ├────────────────────────────────────────────────────┤ │
      │ │ 🟢 STORED OFFLINE IN VAULT (0 kbps Gate Ready)     │ │ ◄── DEXIE.JS OFFLINE BADGE
      │ └────────────────────────────────────────────────────┘ │ ◄── CHAMFERED TICKET STUB
      ├────────────────────────────────────────────────────────┤
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ [ ⚡ ADD TO GOOGLE WALLET ]                         │ │ ◄── 52px SECONDARY CTA
      │ └────────────────────────────────────────────────────┘ │
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ [ 💬 SHARE PASS ON WHATSAPP ]                      │ │ ◄── 56px PRIMARY THUMB CTA
      │ └────────────────────────────────────────────────────┘ │
812px └────────────────────────────────────────────────────────┘
==================================================================================================
```

#### Detailed Layout Specifications (`/tickets/[id]`):
- **QR Viewport**: `w-[240px] h-[240px] bg-white p-3 mx-auto shadow-[0_0_24px_rgba(0,255,163,0.3)]`. High-contrast optical white background guarantees reading through cracked screen protectors and direct 100,000 lux sunlight glare.
- **Watermark Layer**: Dynamic diagonal overlay with attendee name, roll number, and live timestamp to prevent WhatsApp screenshot passback fraud.
- **Offline Badge**: `h-8 px-3 bg-[#00FFA3]/10 border border-[#00FFA3]/30 text-[#00FFA3] font-mono text-xs flex items-center justify-center gap-2`.

---

### 3.2 Campus Promoter POS Terminal (`apps/pwa-promoter`)

#### Rapid 10-Second Cash Checkout Terminal (`/promoter/pos`)
- **Viewport**: 375px × 812px
- **Key Modules**: Cash Float Warning Meter, 3-Field Attendee Form, 56px Numeric Touch Keypad, Giant Bottom Issue CTA.

```
==================================================================================================
           APPS/PWA-PROMOTER: RAPID 10-SECOND CASH CHECKOUT POS (375px x 812px)
==================================================================================================
  0px ┌────────────────────────────────────────────────────────┐
      │ PROMOTER POS: ANKIT S. (SASARAM)               [ ⚙️ ]  │ ◄── POS HEADER
      ├────────────────────────────────────────────────────────┤
      │ CASH FLOAT HELD:  ₹6,766 / ₹10,000 LIMIT      [⚠️ 67%] │ ◄── TIGERBEETLE FLOAT METER
      │ [██████████████████████████░░░░░░░░░░]                 │
      ├────────────────────────────────────────────────────────┤
      │ [ Student: ₹199 ]   [ VIP: ₹499 ]   [ Squad: ₹699 ]    │ ◄── TIER SELECTOR CHIPS
      ├────────────────────────────────────────────────────────┤
      │ Attendee Phone Number:                                 │
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ +91 [ 9 8 3 5 0  1 2 3 4 5                       ] │ │ ◄── 52px INPUT FIELD (font-mono)
      │ └────────────────────────────────────────────────────┘ │
      │ Student Name:                                          │
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ Rahul Sharma (Gaya College)                        │ │ ◄── COMPACT 48px NAME FIELD
      │ └────────────────────────────────────────────────────┘ │
      ├────────────────────────────────────────────────────────┤
      │ ┌───────────────┬────────────────┬─────────────────┐   │
      │ │   [ 1 ]       │    [ 2 ]       │     [ 3 ]       │   │ ◄── 56px TOUCH NUMPAD
      │ ├───────────────┼────────────────┼─────────────────┤   │     MINIMUM 56px x 56px
      │ │   [ 4 ]       │    [ 5 ]       │     [ 6 ]       │   │     HAPTIC TICK ON TOUCH
      │ ├───────────────┼────────────────┼─────────────────┤   │     ENGINEERED FOR RAPID
      │ │   [ 7 ]       │    [ 8 ]       │     [ 9 ]       │   │     ONE-HANDED ENTRY
      │ ├───────────────┼────────────────┼─────────────────┤   │
      │ │   [ C ] Clear │    [ 0 ]       │     [ ⌫ ] Del   │   │
      │ └───────────────┴────────────────┴─────────────────┘   │
      ├────────────────────────────────────────────────────────┤
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ [ ⚡ COLLECT ₹199 CASH & ISSUE PASS ]              │ │ ◄── 56px BOTTOM THUMB CTA
      │ └────────────────────────────────────────────────────┘ │     (TRIGGER SMS / WA PASS)
      │ Queue Status: 0 Pending (Online)                       │ ◄── OFFLINE SQLITE STATUS
812px └────────────────────────────────────────────────────────┘
==================================================================================================
```

#### Detailed Layout Specifications (`/promoter/pos`):
- **Float Meter Bar**: Visual progress bar turning from Mint (`#00FFA3`) to Cyber Amber (`#FFB800`) at 70% and Neon Crimson (`#FF3366`) at 90% when cash float reconciliation is mandatory.
- **Numpad Grid**: 3 columns of `h-14` (56px) keys with `bg-[#121A2B] border border-white/10 active:bg-[#00FFA3] active:text-[#090D16] font-mono text-xl font-bold transition-colors`.
- **Conversion CTA**: `h-14 w-full bg-[#00FFA3] text-[#090D16] font-display font-extrabold text-base uppercase tracking-wider active:scale-[0.98]`.

---

### 3.3 Gate Security Bouncer Scanner (`apps/mobile-scanner`)

#### Screen A: Night Viewfinder HUD (`/scanner/viewfinder`)
- **Viewport**: 375px × 812px (Flutter 3.29 Mobile App)
- **Key Modules**: Camera Stream Viewport, Top Mesh Sync Bar, Targeting Neon Reticle, 56px Torch Button, Ingress Velocity Readout.

```
==================================================================================================
           APPS/MOBILE-SCANNER: NIGHT BOUNCER SCANNER HUD (375px x 812px)
==================================================================================================
  0px ┌────────────────────────────────────────────────────────┐
      │ GATE 2: VIP / STUDENT       MESH: 4 PEERS   SYNC: 0s   │ ◄── GATE STATUS & BLE MESH HUD
      ├────────────────────────────────────────────────────────┤
      │                                                        │
      │                                                        │
      │                  ┌                  ┐                  │
      │                                                        │
      │                         [ + ]                          │ ◄── CAMERA VIEWFINDER RETICLE
      │                     SCAN TARGET                        │     (NEON MINT CORNER MARKS)
      │                                                        │
      │                  └                  ┘                  │
      │                                                        │
      │                                                        │
      ├────────────────────────────────────────────────────────┤
      │ CHECKED IN: 1,420 / 2,500          SPEED: 28 scans/min │ ◄── LIVE INGRESS VELOCITY HUD
      ├────────────────────────────────────────────────────────┤
      │ ┌──────────────┐                     ┌───────────────┐ │
      │ │ [ ⌨️ MANUAL ] │                     │   [ 🔦 ON ]   │ │ ◄── 56px ACTION TARGETS
      │ │ Enter Pass ID│                     │ Flash Toggle  │ │     (ANCHORED AT BOTTOM)
      │ └──────────────┘                     └───────────────┘ │
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ [ 🛑 PAUSE SCANNER ]                               │ │ ◄── EMERGENCY GATE PAUSE
      │ └────────────────────────────────────────────────────┘ │
812px └────────────────────────────────────────────────────────┘
==================================================================================================
```

#### Screen B: Full-Screen Strobing Ingress Result Overlays
To cut through blaring 110dB subwoofer audio and 0 lux stadium darkness, scan outcomes do not display timid popups. They trigger **full-screen color strobes** backed by distinct haptic vibration cadences:

```
==================================================================================================
                     FULL-SCREEN BOUNCER STROBE FEEDBACK MODES
==================================================================================================

  🟢 VALID ENTRY (STDefault)           🔴 FRAUD / DUPLICATE (Alert)         🟡 WRONG GATE (Redirect)
┌──────────────────────────────┐     ┌──────────────────────────────┐     ┌──────────────────────────────┐
│                              │     │                              │     │                              │
│         ████████             │     │          ██      ██          │     │              ▲               │
│               ██             │     │           ██    ██           │     │             ███              │
│               ██             │     │            ██  ██            │     │            ██ ██             │
│        ██     ██             │     │             ████             │     │           ██   ██            │
│         ██   ██              │     │             ████             │     │          ██     ██           │
│          ██ ██               │     │            ██  ██            │     │         ███████████          │
│           ███                │     │           ██    ██           │     │                              │
│                              │     │          ██      ██          │     │          WRONG GATE          │
│         VALID ENTRY          │     │                              │     │                              │
│        STUDENT PASS          │     │        FRAUD DETECTED        │     │         GO TO GATE 4         │
│                              │     │     ALREADY SCANNED 21:04    │     │      (GENERAL ADMISSION)     │
│       VIKRAM KUMAR           │     │          AT GATE 1           │     │                              │
│       #23CS048               │     │                              │     │                              │
├──────────────────────────────┤     ├──────────────────────────────┤     ├──────────────────────────────┤
│ Haptic: 50ms Light Impact    │     │ Haptic: 3x 150ms Heavy Buzz  │     │ Haptic: 2x 100ms Medium Tap  │
│ Color:  #00FFA3 (Strobe)     │     │ Color:  #FF3366 (Strobe)     │     │ Color:  #FFB800 (Strobe)     │
│ Audio:  1200Hz High Beep     │     │ Audio:  200Hz Low Siren Buzz │     │ Audio:  440Hz Double Pip     │
└──────────────────────────────┘     └──────────────────────────────┘     └──────────────────────────────┘
==================================================================================================
```

---

### 3.4 Mobile Emergency Dashboard & Ingress Monitor (`apps/web-organizer`)

#### Mobile Ingress & Gate Pressure HUD (`/organizer/live-ingress`)
- **Viewport**: 375px × 812px
- **Key Modules**: Real-Time Gate Flow Velocity, Capacity Gauge, Gate Re-Route Triggers, 1-Tap Emergency Gate Hold.

```
==================================================================================================
           APPS/WEB-ORGANIZER: MOBILE INGRESS & PRESSURE MONITOR (375px x 812px)
==================================================================================================
  0px ┌────────────────────────────────────────────────────────┐
      │ ⚡ TICK8’S EVENT OPS: SASARAM ROCK NIGHT       [ 🔔 ]  │ ◄── OPS HEADER
      ├────────────────────────────────────────────────────────┤
      │ TOTAL VENUE CAPACITY:  2,520 / 3,000          [ 84% ]  │ ◄── REAL-TIME CAPACITY METER
      │ [██████████████████████████████████░░░░]               │
      ├────────────────────────────────────────────────────────┤
      │ GATE INGRESS VELOCITY METERS:                          │
      │                                                        │
      │ Gate 1 (General):   45 scans/min   [ 🟢 NORMAL ]       │
      │ Gate 2 (Student):  142 scans/min   [ ⚠️ HIGH PRESSURE] │ ◄── BOTTLENECK DETECTED
      │ Gate 3 (VIP/Crew):  20 scans/min   [ 🟢 NORMAL ]       │
      ├────────────────────────────────────────────────────────┤
      │ ACTIVE ALERTS:                                         │
      │ ⚠️ Gate 2 queue surge: 250+ students awaiting ingress. │
      │ Estimated delay: 14 mins. Flow diversion recommended. │
      ├────────────────────────────────────────────────────────┤
      │ QUICK MITIGATION ACTIONS:                              │
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ [ 📢 BROADCAST: REDIRECT GATE 2 TO GATE 1 ]        │ │ ◄── 52px DIVERSION BROADCAST
      │ └────────────────────────────────────────────────────┘ │
      │ ┌────────────────────────────────────────────────────┐ │
      │ │ [ 🚨 EMERGENCY GATE HOLD (LOCK ALL GATES) ]        │ │ ◄── 56px EMERGENCY BRAKE CTA
      │ └────────────────────────────────────────────────────┘ │     (CRIMSON ACCENT)
812px └────────────────────────────────────────────────────────┘
==================================================================================================
```

---

## 🖐️ 4. Touch Ergonomics & Haptic Feedback Matrix

Powered by `anti-slop-antislop-human` and `fixing-accessibility`, every interactive control must satisfy exact mechanical target boundaries:

### 4.1 Touch Target Specifications

```
==================================================================================================
                         TICK8’S TOUCH TARGET SPECIFICATION STANDARDS
==================================================================================================
Control Type              Min Bounding Box  Min Touch Hit-Box  Min Clearance  Tailwind v4 Classes
──────────────────────────────────────────────────────────────────────────────────────────────────
Standard Action Button    48px x 48px       48px x 48px        8px            h-12 px-4 min-h-[48px]
Bouncer Action / Torch    56px x 56px       56px x 56px        12px           h-14 w-14 min-h-[56px] min-w-[56px]
POS Keypad Digit          56px x 56px       56px x 56px        8px            h-14 w-full min-h-[56px]
Bottom Nav Tab Icon       48px x 48px       48px x 48px        4px            h-12 w-12 min-h-[48px] min-w-[48px]
Close / Back Chevron      48px x 48px       48px x 48px        8px            h-12 w-12 -m-2 p-2
Filter / Category Chip    36px x 64px       44px x 64px        8px            h-9 px-4 py-2 (with hit-box expansion)
Form Input Field          48px x 100%       48px x 100%        12px           h-12 px-4 text-base
Primary Conversion CTA    56px x 100%       56px x 100%        0px (docked)   h-14 w-full text-base font-bold
==================================================================================================
```

#### The Negative Margin Hit-Box Expansion Trick
When visual aesthetics demand a compact 36px icon or chip, its functional touch boundary must be expanded to $\ge 48\text{px}$ using CSS padding and negative margin:

```css
/* Hit-box expansion: visual size 24px, functional touch target 48px */
.touch-target-expanded {
  position: relative;
}
.touch-target-expanded::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  min-width: 48px;
  min-height: 48px;
  width: 100%;
  height: 100%;
}
```

---

### 4.2 Comprehensive Haptic Feedback Engine

#### Cross-Platform Vibration System
To overcome loud concert venue noise (100dB–115dB) where audio chimes are inaudible, Tick8’s employs sensory vibration patterns via the Web Vibration API (Next.js PWA) and Flutter’s `HapticFeedback` engine:

```
==================================================================================================
                              HAPTIC VIBRATION CADENCE MATRIX
==================================================================================================
Event Trigger          Vibration Pattern (ms)        Web Vibration API                Flutter Native API
──────────────────────────────────────────────────────────────────────────────────────────────────
Valid Gate Scan        [50]                          navigator.vibrate(50)            HapticFeedback.lightImpact()
Cash Float Collected   [100]                         navigator.vibrate(100)           HapticFeedback.mediumImpact()
Duplicate / Fraud Scan [150, 50, 150, 50, 150]       navigator.vibrate([150,50,...])  HapticFeedback.heavyImpact() x3
Wrong Gate Alert       [100, 50, 100]                navigator.vibrate([100,50,100])  HapticFeedback.selectionClick()
Emergency Gate Hold    [300, 100, 300, 100, 500]     navigator.vibrate([300,100...])  HapticFeedback.vibrate()
Numpad Key Press       [20]                          navigator.vibrate(20)            HapticFeedback.selectionClick()
==================================================================================================
```

```typescript
// Shared Utility in packages/ui/src/utils/haptics.ts
export const triggerHaptic = (type: 'valid' | 'cash' | 'fraud' | 'key' | 'emergency') => {
  if (typeof window === 'undefined' || !('vibrate' in navigator)) return;

  switch (type) {
    case 'valid':
      navigator.vibrate(50);
      break;
    case 'cash':
      navigator.vibrate(100);
      break;
    case 'fraud':
      navigator.vibrate([150, 50, 150, 50, 150]);
      break;
    case 'key':
      navigator.vibrate(20);
      break;
    case 'emergency':
      navigator.vibrate([300, 100, 300, 100, 500]);
      break;
  }
};
```

---

## ⚡ 5. Mobile Micro-Motion & 60 FPS Performance Budgets

Powered by `transitions.dev` and `fixing-motion-performance`, all animations must run without a single frame dropped below 60 FPS on budget Mali-G52/G57 hardware:

### 5.1 Hardware-Accelerated Compositing Rules

#### The 2-Property Compositing Mandate
Budget Android GPUs choke when animations trigger CPU layout recalculation or paint cycles.
- ✅ **ALLOWED FOR ANIMATION**: `transform` (`translate3d`, `scale`) and `opacity`.
- ❌ **STRICTLY BANNED FOR ANIMATION**: `width`, `height`, `top`, `left`, `bottom`, `right`, `margin`, `padding`, `border-width`, and `filter: blur()`.

```css
/* ❌ SLOP: Triggers layout recalculation and paint on every frame */
.drawer-slop {
  transition: height 0.3s ease-in-out;
}

/* ✅ ANTI-SLOP: Hardware-composited on GPU compositor thread */
.drawer-performant {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  transform: translate3d(0, 0, 0);
  will-change: transform;
}
```

#### The `will-change` Discipline
Never leave `will-change: transform` active permanently on multiple DOM nodes; doing so exhausts GPU VRAM on 3GB budget Android phones.
- Apply `will-change: transform` only when a gesture starts (`onTouchStart`).
- Remove `will-change` immediately when the transition ends (`onTransitionEnd`).

---

### 5.2 The 60ms Stagger Rule & Spring Physics

Whenever lists of event cards, ticket tiers, or promoter transaction rows enter the screen, their entrance animations must be staggered by exactly 60ms using physics-based spring dampening:

$$\text{Delay}_i = i \times 60\text{ms} \quad (i \le 6)$$

```typescript
// Framer Motion Spring Configuration in packages/ui
export const tick8SpringTransition = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.8,
  restDelta: 0.001
};

export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.060, // Exact 60ms stagger
      delayChildren: 0.050,
    }
  }
};

export const cardEntryVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: tick8SpringTransition
  }
};
```

---

### 5.3 Reduced Motion Accessibility Fallback
Tick8’s respects battery saver modes and user vestibular preferences:

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## ☀️ 6. Extreme Lighting, Outdoor Glare & 0 kbps Offline Resilience

### 6.1 Direct Sunlight Contrast Engine (WCAG 2.1 AAA)

In midday coaching hubs in Sasaram or Kota, direct summer sunlight delivers up to **100,000 lux** of ambient illumination. Under this intense glare, standard mobile gray-on-white text is completely unreadable.

Tick8’s Cyber-Hyperlocal color palette delivers empirical contrast ratios exceeding WCAG 2.1 AAA ($\ge 7:1$):

```
==================================================================================================
                 EMPIRICAL CONTRAST RATIO AUDIT (OBSIDIAN BASE #090D16)
==================================================================================================
Foreground Element Token        Hex Code   Contrast Ratio  WCAG 2.1 AAA Rating  Sunlight Legibility
──────────────────────────────────────────────────────────────────────────────────────────────────
Primary Mint (CTAs & Badges)    #00FFA3    14.65:1         PASS (Triple AAA)    Ultra-Vivid Laser Pop
Ghost White (Headings & Labels) #F0F4F8    15.22:1         PASS (Triple AAA)    Zero-Washout Crisp
Cyber Amber (Holds & Warnings)  #FFB800    11.45:1         PASS (Triple AAA)    Instant Eye Catch
Neon Crimson (Errors & Fraud)   #FF3366    6.21:1          PASS (AA Large Text) High Danger Strobe
Slate Muted (Secondary Subtext) #8B9BB4    7.42:1          PASS (Triple AAA)    Legible Secondary
==================================================================================================
```

#### High-Contrast Inverted QR Viewport
For gate scanning in direct sunlight, the Dynamic TOTP QR code is rendered with inverted optical polarity: **Pure Black `#000000` data modules on a Pure White `#FFFFFF` substrate** with a mandatory 16px white quiet zone. This prevents sunlight glare reflections off the dark OLED screen from confusing the bouncer's camera sensor.

---

### 6.2 0 kbps Venue Blackout UI

At stadium concerts or college festival grounds, thousands of attendees in one compact location cause cellular base stations to saturate, leading to complete packet drop (**0 kbps throughput**).

#### The 4 Commandments of 0 kbps Venue Resilience:
1. **Never Show a Blocking Spinner**: When a network request fails or times out, never trap the user in a full-screen loading spinner.
2. **Persistent Non-Blocking Amber Pill**: Display an unobtrusive, non-blocking offline banner anchored below the header:
   ```tsx
   <div className="bg-[#FFB800]/15 border-b border-[#FFB800]/30 px-3 py-1.5 flex items-center justify-between text-xs font-mono text-[#FFB800]">
     <span>⚡ Offline Vault Active — Passes Scan Instantly</span>
     <span className="text-[10px] bg-[#FFB800]/20 px-1.5 py-0.5">MESH READY</span>
   </div>
   ```
3. **Dexie.js IndexedDB Vault**: In `apps/web-consumer`, all purchased tickets, cryptographic Ed25519 signatures, and rolling TOTP seed keys are cached in client-side IndexedDB. The pass generates valid QR codes indefinitely without calling any backend server.
4. **P2P Mesh Gate Verification**: In `apps/mobile-scanner`, bouncers’ phones sync scanned ticket revocations peer-to-peer using **Flutter Nearby Connections** over local Wi-Fi Direct and Bluetooth Low Energy (BLE), maintaining 100% fraud prevention with zero internet.

---

## 🔍 7. Mobile Visual QA Protocol with `agentation` MCP

To guarantee that no mobile regression slips into production, developers and autonomous coding agents must run the automated Visual QA loop powered by the repository’s running `agentation` server (`localhost:4747`).

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer / AI Agent
    participant Chrome as Chrome Mobile Emulation
    participant Agentation as Agentation MCP (Port 4747)
    participant Codebase as Monorepo Source Code

    Dev->>Chrome: Launch Mobile Viewport (360px, 390px, 412px)
    Dev->>Agentation: Call agentation_get_all_pending()
    Agentation-->>Dev: Return pending mobile visual annotations
    Note over Dev: Analyze annotation: Touch target, overlap, contrast
    Dev->>Codebase: Apply CSS / Tailwind v4 precision fix
    Dev->>Chrome: Verify fix on simulated viewport
    Dev->>Agentation: Call agentation_resolve(annotationId, reason)
    Agentation-->>Dev: Annotation resolved successfully
```

### 7.1 Viewport Emulation Matrix
Before approving a mobile pull request or commit, test across these three viewport widths:
1. **360px × 800px**: Verify no horizontal scrollbar emerges; confirm clamped headings don't wrap into 4 lines.
2. **390px × 844px**: Verify safe-area inset padding on modern iOS/Android gesture pill.
3. **412px × 915px**: Verify card grids scale gracefully without unseemly stretching.

### 7.2 The 4-Step Agentation Resolution Workflow
1. **Step 1: Retrieve Pending Annotations**:
   ```json
   // Invocation: agentation_get_all_pending()
   ```
2. **Step 2: Inspect Element Context**:
   Review the reported `elementPath`, `comment`, `sourceFile`, and `nearbyText` to isolate the offending component.
3. **Step 3: Execute Code Fix**:
   Edit the target component ensuring compliance with Section 1 (Thumb-Zone), Section 2 (Anti-Slop), and Section 4 (Touch Targets).
4. **Step 4: Resolve the Annotation**:
   ```json
   // Invocation: agentation_resolve({ "annotationId": "mvcg50s6-qgjk9v", "resolution": "Applied 52px slim header and 56px touch target" })
   ```

---

## 🛡️ 8. The Pre-Ship Mobile Audit Gate

> [!IMPORTANT]
> **No pull request, git commit, or deployment to Vercel/Render may proceed without satisfying every single item in this 10-point checklist.**

```
==================================================================================================
                         THE 10-POINT PRE-SHIP MOBILE AUDIT GATE
==================================================================================================
```

- [ ] **1. Zero Horizontal Page Overflow on 360px Width**:
  - *Verification*: Evaluated in Chrome DevTools at `width: 360px`. Executed `document.documentElement.scrollWidth <= window.innerWidth`. Zero horizontal scrollbars exist on any screen.
- [ ] **2. 40% Bottom Thumb Zone Compliance**:
  - *Verification*: All primary conversion CTAs ("Pay ₹199", "Issue Pass", "Toggle Torch", "Lock Gates") are docked within the lower 40% of the active viewport.
- [ ] **3. Dynamic Viewport Height & Safe-Area Insets**:
  - *Verification*: Full-height containers use `min-h-dvh` (never `100vh`). Bottom trays include `pb-[calc(1rem+env(safe-area-inset-bottom))]`.
- [ ] **4. Touch Target Boundary Standards**:
  - *Verification*: Standard interactive elements measure $\ge 48\text{px} \times 48\text{px}$. Bouncer action controls and POS numpad buttons measure $\ge 56\text{px} \times 56\text{px}$.
- [ ] **5. Soft-Keyboard Pop-up Resilience**:
  - *Verification*: Focused inputs auto-scroll to center. Fixed navigation bars gracefully hide on focus (`has-[:focus]:hidden`). No CTA covers an active text field.
- [ ] **6. WCAG 2.1 AAA Direct Sunlight Contrast**:
  - *Verification*: Text on Obsidian Void (`#090D16`) satisfies $\ge 7:1$ contrast ratio. Primary Mint (`#00FFA3`) achieves 14.65:1.
- [ ] **7. 60 FPS Hardware-Accelerated Micro-Motion**:
  - *Verification*: Animations strictly touch `transform` and `opacity`. Lists stagger entry by exactly 60ms using spring physics.
- [ ] **8. Multimodal Sensory Haptics**:
  - *Verification*: Haptic vibration triggers on all critical gate scans, cash collections, and error alerts.
- [ ] **9. 0 kbps Offline Resilience & IndexedDB Vault**:
  - *Verification*: Tested under Chrome DevTools "Offline" throttling. Pass wallet displays cached QR code and offline vault badge without blocking modals.
- [ ] **10. Visual QA Resolution via Agentation**:
  - *Verification*: Queried `agentation_get_all_pending()`; all visual mobile annotations on modified screens resolved.

---

## 🏛️ Monorepo Implementation Reference Pointers

To inspect or extend mobile implementations across the Tick8's monorepo, reference these authoritative paths:

| Application / Package | Role & Responsibility | Key Mobile Files |
| :--- | :--- | :--- |
| `apps/web-consumer` | Consumer Discovery & Pass Wallet | `src/app/page.tsx`, `src/app/tickets/[id]/page.tsx`, `src/components/MobileHeader.tsx` |
| `apps/pwa-promoter` | Campus Ambassador Rapid POS | `src/app/promoter/pos/page.tsx`, `src/components/Numpad.tsx`, `src/components/FloatMeter.tsx` |
| `apps/mobile-scanner` | Gate Security & Bouncer Scanner | `lib/screens/viewfinder_screen.dart`, `lib/widgets/strobe_overlay.dart` |
| `apps/web-organizer` | Mobile Ingress & Ops Monitor | `src/app/organizer/live-ingress/page.tsx`, `src/components/GateVelocityMeter.tsx` |
| `packages/ui` | Shared Design System & Tokens | `src/styles/globals.css`, `src/utils/haptics.ts`, `src/components/ChamferCard.tsx` |
| `context-files/` | System Architecture SSOT | `ui-tokens.md`, `ui_rules.md`, `HARVESTED_OPEN_SOURCE_MODULES.md` |

---
*End of Specification — Tick8’s™ Mobile-First Architecture & Viewport Specification (`mobile-view.md`)*
