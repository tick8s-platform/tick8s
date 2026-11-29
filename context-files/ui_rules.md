# 🏛️ Tick8’s™ Master UI & Anti-Slop Visual Rulebook (`ui_rules.md`)

> **Single Source of Truth (SSOT)**: Master Visual Composition, Component Ergonomics & Anti-Slop Design Specification  
> **System Classification**: Tick8’s Cyber-Hyperlocal Design System  
> **Authoring Authority**: Lead Design Systems Architect, Anti-Slop Design Enforcer & Accessibility Specialist  
> **Monorepo Target Applications**:
> 1. `apps/web-consumer` (Next.js 16 + React 19 + Tailwind CSS v4)
> 2. `apps/web-organizer` (Next.js 16 + React 19 + Tailwind CSS v4)
> 3. `apps/pwa-promoter` (Next.js 16 + React 19 + Tailwind CSS v4)
> 4. `apps/mobile-scanner` (Flutter 3.29 + Dart 3.x)
> 5. `packages/ui` (Shared React Component Library)

---

## 🧭 Executive Ethos: The Cyber-Hyperlocal Reality

Tick8’s is custom-engineered for the raw, high-velocity operational realities of Bharat’s Tier-2 and Tier-3 event ecosystems (**Sasaram, Gaya, Patna, Kota, Dehri-on-Sone, Varanasi**). Our interfaces are not designed for air-conditioned Silicon Valley design studios on Apple Studio Displays. They are deployed to:

1. **Student Attendees**: Purchasing passes under blazing midday coaching center sun (100,000 lux ambient sunlight) on budget Android screens (Redmi, Realme, Infinix) with cracked glass and smudged oleophobic coatings.
2. **Campus Promoters & Ambassadors**: Issuing physical cash tickets at college canteen counters in under 10 seconds per student, demanding one-handed speed and error-free numeric input.
3. **Gate Bouncers & Turnstile Security**: Validating 2,500+ attendees per hour in pitch-black stadium grounds (0–5 lux ambient light) amidst heavy acoustic bass vibrations, shouting crowds, and zero-network conditions.

```
==================================================================================================
                               THE 5 OPERATIONAL LAWS OF TICK8'S UI
==================================================================================================
 1. RADICAL ANTI-SLOP DISCIPLINE
    Zero generic purple-blue AI gradients. Zero rounded pill borders on every element. Zero
    floating frosted glass soup. Every shape, token, and line must have a structural purpose.
 --------------------------------------------------------------------------------------------------
 2. BHARAT GROUND ERGONOMICS (THE 48PX / 56PX INVARIANT)
    Every interactive target on mobile surfaces must satisfy >= 48px x 48px bounding boxes
    (56px on numpads and scan triggers). Adjacent controls require >= 8px buffer.
 --------------------------------------------------------------------------------------------------
 3. EXTREME LIGHTING SURVIVABILITY
    All core text must satisfy WCAG 2.1 AAA contrast (>= 7:1) against canvas base for outdoor
    sunlight. Gate scans must trigger full-screen color strobes with redundant icons and haptics.
 --------------------------------------------------------------------------------------------------
 4. TABULAR NUMERIC INTEGRITY
    All prices (₹199), timers (14:59), gate ingress counters, and ticket IDs must use `font-mono`
    with tabular figures (`tnum`) to eliminate layout shift during live updates.
 --------------------------------------------------------------------------------------------------
 5. 60 FPS HARDWARE COMPOSITING BUDGET
    Animate ONLY `transform` and `opacity`. Stagger lists by 60ms using spring physics.
    Never animate layout properties (`width`, `height`, `margin`, `padding`).
==================================================================================================
```

---

## 🛠️ 1. The `ui-skills` Operating Protocol & Agent Routing Rules

To eliminate guesswork and enforce systematic UI hygiene, all human engineers and autonomous AI coding agents (**Antigravity, Cursor, Claude Code, Codex, Windsurf**) must strictly query the `ui-skills` CLI framework before writing, refactoring, or reviewing frontend components.

### 1.1 The Agent Routing Decision Tree

```mermaid
flowchart TD
    UserPrompt["Frontend Task / Feature Request"] --> CheckUI{Is Task UI / Styling Related?}
    CheckUI -->|"No (API/DB/Crypto)"| SkipSkill["Return: No UI Skill Needed"]
    CheckUI -->|"Yes"| StartRouting["Execute: npx ui-skills start"]
    
    StartRouting --> ClassifyCategory["Inspect: npx ui-skills categories"]
    ClassifyCategory --> FilterTopic{Target Concern}
    
    FilterTopic -->|"Touch Targets, Responsive, Grids"| CatLayout["npx ui-skills list --category layout / responsive"]
    FilterTopic -->|"Sunlight Glare, WCAG, Focus Rings"| CatA11y["npx ui-skills list --category accessibility / color"]
    FilterTopic -->|"Springs, Sheet Transitions, Stagger"| CatMotion["npx ui-skills list --category motion"]
    FilterTopic -->|"Deslopping, Hierarchy, Polish"| CatCraft["npx ui-skills list --category craft / visual"]
    
    CatLayout --> LoadSkill["npx ui-skills get <slug>"]
    CatA11y --> LoadSkill
    CatMotion --> LoadSkill
    CatCraft --> LoadSkill
    
    LoadSkill --> CheckCount{Selected Skills Count}
    CheckCount -->|"1 Skill (Preferred)"| ExecuteCode["Implement Frontend Code"]
    CheckCount -->|"2 Skills (Dual Concern)"| ExecuteCode
    CheckCount -->|"3 Skills (Full Redesign)"| ExecuteCode
    CheckCount -->|"> 3 Skills (Context Bloat)"| AbortBloat["REJECT: Trim to <= 3 Skills"]
```

### 1.2 CLI Command Execution Protocol

Autonomous agents must execute commands in this exact sequence:

```bash
# 1. Initialize the routing session
npx ui-skills start

# 2. Inspect available UI categories
npx ui-skills categories

# 3. List skills within the chosen category
npx ui-skills list --category accessibility
npx ui-skills list --category motion
npx ui-skills list --category layout

# 4. Ingest the specific skill markdown into working context
npx ui-skills get baseline-ui
npx ui-skills get antislop-ui
npx ui-skills get antislop-layoutmobile
```

### 1.3 The Rule of 1–2–3 Selection Limits

To prevent LLM context saturation and conflicting instructions, agents must adhere to the **Strict 1–2–3 Selection Rule**:

1. **Prefer Exactly 1 Skill** for targeted UI fixes:
   - Example: Adjusting color contrast, fixing a sticky bottom bar, or updating button padding.
   - Recommended: `baseline-ui` or `fixing-accessibility`.
2. **Use 2 Skills Maximum** only when a task merges two distinct technical concerns:
   - Example: Authoring a responsive mobile ticket wallet that includes spring entry animations.
   - Recommended pairing: `antislop-layoutmobile` + `transitions-dev`.
3. **Use 3 Skills Maximum** exclusively for whole-page architectural redesigns, multi-surface design handoffs, or greenfield page construction:
   - Example: Building the complete `web-organizer` event dashboard from scratch.
   - Recommended trio: `antislop-ui` + `anti-slop-antislop-layoutmobile` + `baseline-ui`.
4. **FORBIDDEN (>3 Skills)**: Never load more than 3 UI skills into a single turn or subagent prompt. Excess context causes instruction dilution and hallucinated CSS rules.

### 1.4 Tick8’s Task-to-Skill Mapping Matrix

| Monorepo Application / Surface | Concrete User / Engineering Task | Target Category | Primary `ui-skills` Slug | Secondary Complementary Slug |
| :--- | :--- | :--- | :--- | :--- |
| `apps/web-consumer` (`/tickets/[id]`) | Chamfered ticket pass rendering & QR refresh ticker | `layout`, `motion` | `antislop-ui` | `transitions-dev` |
| `apps/web-consumer` (`/events/[slug]`) | Midday sunlight readability & checkout contrast audit | `accessibility`, `color` | `fixing-accessibility` | `antislop-human` |
| `apps/pwa-promoter` (`/pos`) | 10-second cash ticket issuance & 56px numeric touch keypad | `layout`, `interaction` | `antislop-layoutmobile` | `baseline-ui` |
| `apps/mobile-scanner` (Flutter Ingress) | Gate bouncer 150ms verification strobe & audio/haptic alert | `interaction`, `accessibility` | `antislop-human` | `fixing-accessibility` |
| `apps/web-organizer` (`/kanban`) | 5-workstream live event command board & critical paths | `layout`, `systems` | `baseline-ui` | `antislop-ui` |
| `packages/ui` (Shared Components) | General deslopping, removing pill buttons & generic gradients | `craft`, `visual` | `baseline-ui` | `antislop-ui` |

---

## 🚫 2. The Anti-Slop Visual Doctrine (The Tell → Why → Fix Pattern)

Tick8’s enforces an uncompromising anti-slop visual standard. We classify and eradicate the **6 Fatal AI Design Tells** that mark uncurated template code.

```
==================================================================================================
                               THE 6 FATAL AI DESIGN TELLS
==================================================================================================
 1. Generic Purple-Blue Gradients   ──> BANNED: Replace with Obsidian Void + Electric Mint
 2. Excessive Glassmorphism (Soup) ──> BANNED: Cap at <= 2 glass surfaces per view
 3. Uniform Pill Border Radii       ──> BANNED: Enforce 45° Chamfered Geometry on tickets & CTAs
 4. Glow Everywhere                 ──> BANNED: Reserve glow exclusively for primary CTA & QR
 5. Soft Floating Drop Shadows      ──> BANNED: Replace with crisp 1px borders (rgba(255,255,255,0.08))
 6. Centered Typography AI Slop     ──> BANNED: Strict left-aligned hierarchy with tabular font-mono
==================================================================================================
```

---

### 2.1 Fatal Tell 1: Generic Purple-Blue & Cyan-Pink Gradients

```
   ❌ AI SLOP TELL:                              ✅ TICK8'S BRAND IDENTITY:
   ┌───────────────────────────────┐             ┌───────────────────────────────┐
   │ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ │             │ #090D16 (Deep Obsidian Void)  │
   │   Generic Indigo-to-Purple    │             │                               │
   │      or Pink-to-Cyan Mesh     │             │   [ #00FFA3 Electric Mint ]   │
   │ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ │             │   High-Energy Kinetic Pop     │
   └───────────────────────────────┘             └───────────────────────────────┘
```

- **Tell**: Hero backgrounds, cards, button fills, or border strokes using `bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600` or `from-cyan-400 to-pink-500`.
- **Why It Is Slop**: Over-represented in synthetic training datasets. It conveys "no corporate identity", eliminates visual contrast in outdoor sunlight, and destroys legibility for low-vision users.
- **Fix**: Ground the entire viewport on **Obsidian Void (`#090D16`)** with cards resting on **Semi-Solid Obsidian Glass (`#121A2B`)**. Reserve **Electric Mint (`#00FFA3`)** strictly for primary kinetic conversion moments.

```tsx
// ❌ FORBIDDEN AI SLOP:
<button className="bg-gradient-to-r from-purple-600 to-blue-500 text-white font-medium px-6 py-3 rounded-full shadow-lg shadow-purple-500/50">
  Book Passes Now
</button>

// ✅ TICK8'S MANDATED SPECIFICATION:
<button className="relative bg-[#00FFA3] hover:bg-[#00E08F] active:bg-[#00B372] text-[#090D16] font-display font-bold text-base tracking-wide px-8 py-4 transition-transform active:scale-[0.98] [clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%)] shadow-[0_0_24px_rgba(0,255,163,0.35)]">
  BOOK PASSES NOW
</button>
```

---

### 2.2 Fatal Tell 2: Excessive Glassmorphism (Frosted Glass Soup)

- **Tell**: Applying `backdrop-blur-md` or `backdrop-blur-xl` to the navbar, hero banner, every individual card, internal card chips, modal popups, and the footer simultaneously.
- **Why It Is Slop**: When every surface is frosted glass, visual depth is completely flattened. The browser composites dozens of blur textures on low-end Mali/Adreno GPUs, dropping frame rates to 18 FPS on budget Redmi phones.
- **Fix**: **The 2-Surface Glass Dose Cap**. A view may feature at most **1 or 2 blurred surfaces** (e.g., the sticky navigation header and an active elevated modal drawer). All other content cards must use crisp, semi-solid obsidian surfaces (`rgba(18, 26, 43, 0.75)`) without continuous expensive backdrop-filter thrashing.

```tsx
// ❌ FORBIDDEN (Frosted Glass Soup):
<div className="bg-white/10 backdrop-blur-md border border-white/20">
  <div className="bg-white/5 backdrop-blur-sm border border-white/10">
    <span className="bg-white/20 backdrop-blur-lg">VIP</span>
  </div>
</div>

// ✅ TICK8'S MANDATED SPECIFICATION (Crisp Semi-Solid Surface):
<div className="bg-[#121A2B]/85 border border-white/[0.08] shadow-[0_2px_8px_rgba(0,0,0,0.35)] p-5">
  <div className="bg-[#1B263B] border border-white/[0.06] p-4">
    <span className="inline-flex items-center px-2.5 py-1 bg-[#00FFA3]/15 border border-[#00FFA3]/30 text-[#00FFA3] font-mono text-xs font-semibold uppercase tracking-wider">
      VIP SQUAD
    </span>
  </div>
</div>
```

---

### 2.3 Fatal Tell 3: Pill-Shape & Border Radius Uniformity

- **Tell**: Assigning `rounded-full` or `rounded-2xl` / `rounded-3xl` uniformly across buttons, input tags, ticket cards, status chips, and image containers.
- **Why It Is Slop**: Uniform bubble curves erase the tactile physical identity of real-world event ticketing. It reads as a generic SaaS template designed for desktop web browsing rather than rugged field ticketing.
- **Fix**: Enforce Tick8’s **45° Chamfered Geometry (`clip-path: polygon(...)`)** on all primary ticket stubs, modal dialog headers, category vibecards, and primary conversion CTAs. Reserve subtle, industrial `rounded-sm` or `rounded-md` (4px–6px) strictly for internal input fields.

```css
/* Tick8's Core Chamfer Presets (Tailwind v4 Utility Classes) */

/* Preset A: Single 12px Top-Right Chamfer (Primary CTA & Card Headers) */
.chamfer-tr-12 {
  clip-path: polygon(0% 0%, calc(100% - 12px) 0%, 100% 12px, 100% 100%, 0% 100%);
}

/* Preset B: Dual Diagonal 14px Chamfer (VIP Tickets & Digital Passes) */
.chamfer-diagonal-14 {
  clip-path: polygon(0% 0%, calc(100% - 14px) 0%, 100% 14px, 100% 100%, 14px 100%, 0% calc(100% - 14px));
}

/* Preset C: Quad 8px Chamfer (Scanner Badges & TOTP Containers) */
.chamfer-quad-8 {
  clip-path: polygon(
    8px 0%, calc(100% - 8px) 0%, 
    100% 8px, 100% calc(100% - 8px), 
    calc(100% - 8px) 100%, 8px 100%, 
    0% calc(100% - 8px), 0% 8px
  );
}
```

---

### 2.4 Fatal Tell 4: Glow Everywhere

- **Tell**: Applying neon colored outer glows (`box-shadow: 0 0 20px ...`) to card borders, list items, search inputs, icon containers, and navigation items.
- **Why It Is Slop**: Glow is an optical attention amplifier. When applied to multiple items simultaneously, it amplifies nothing, creates unreadable visual vibration, and looks like an amateur gamer forum.
- **Fix**: Glow is restricted to **exactly two functional contexts**:
  1. The **Primary Viewport Conversion CTA** (`shadow-[0_0_24px_rgba(0,255,163,0.30)]`).
  2. The **Active Cryptographic TOTP QR Code Viewport** during entry verification.  
  All other surfaces, cards, and borders must remain **matte**.

---

### 2.5 Fatal Tell 5: Soft Floating Drop Shadows

- **Tell**: Massive, blurry black shadows with 30px+ blur radiuses (`shadow-[0_20px_50px_rgba(0,0,0,0.5)]`) applied to standard cards, making content appear to drift untethered.
- **Why It Is Slop**: Destroys grounded spatial layout. In high-glare outdoor sunlight, diffuse shadows vanish completely, leaving low-contrast gray edges invisible.
- **Fix**: Anchor components using **crisp, high-contrast border strokes**:
  - Resting card border: `border border-white/[0.08]`
  - Interactive hover card: `border border-white/[0.20]`
  - Active high-tier ticket: `border border-[#00FFA3]/40`
  - Elevation shadow is capped at `shadow-[0_2px_8px_rgba(0,0,0,0.40)]` for physical realism.

---

### 2.6 Fatal Tell 6: Centered Typography AI Slop

- **Tell**: Centering every paragraph, feature list item, ticket price display, and form label (`text-center` applied globally).
- **Why It Is Slop**: Centered body text creates a jagged left edge that impedes rapid scanning. For a promoter verifying cash in 5 seconds or a student scanning ticket tiers, centered text slows reading comprehension by 30%.
- **Fix**: 
  - All headlines, section titles, and body copy must be **left-aligned** (`text-left`).
  - All numerical counts, currency figures (`₹499`), countdown timers, and serial IDs must be **right-aligned** (`text-right`) or clearly anchored within tabular columns using `font-mono`.
  - Only gate status strobe headlines (`VALID ENTRY`) on the scanner device may be centered for rapid optical acquisition.

---

## 📱 3. Bharat Ground Ergonomics & Mobile-First Constraints

Tier-2 and Tier-3 event operations are governed by physical constraints: sweaty hands, cracked budget screens, one-handed phone use while holding cash, and aggressive gate queue pressure.

```
==================================================================================================
                             BHARAT GROUND ERGONOMIC SPECIFICATIONS
==================================================================================================
 Parameter                 Standard Web Apps       Tick8's Field Invariant (POS / Gate Scanner)
 --------------------------------------------------------------------------------------------------
 Minimum Touch Target      44px x 44px             >= 48px x 48px (Strict Invariant)
 High-Frequency Touch      48px x 48px             56px x 56px (Numpads, Scan Confirm Buttons)
 Adjacent Target Buffer    4px - 6px               >= 8px (Prevents accidental turnstile double-tap)
 Primary CTA Placement     Floating / Top Right    Bottom 40% Viewport (Thumb Reach Zone)
 Baseline Screen Width     390px (iPhone 14)       375px - 414px (Redmi 9A, Realme C-Series)
 Android Gesture Inset     Ignored                 pb-[calc(1rem+env(safe-area-inset-bottom))]
==================================================================================================
```

### 3.1 The Bouncer 48px / 56px Touch Target Invariant

Gate bouncers validate tickets continuously while managing aggressive physical crowd surges. If an interactive button is smaller than 48px, mis-taps surge to over 14%, creating queue bottlenecks.

```
      TOUCH BOUNDING BOX: 56px x 56px
      ┌────────────────────────────────────────────────────────┐
      │  ▲                                                     │
      │  │                                                     │
      │  │      ┌────────────────────────────────────┐         │
      │  56px   │   [⚡ SCAN NEXT ATTENDEE]          │         │
      │  │      └────────────────────────────────────┘         │
      │  │                                                     │
      │  ▼                                                     │
      └────────────────────────────────────────────────────────┘
```

1. **Every button, tab, and icon trigger** on `mobile-scanner` and `pwa-promoter` must have an explicit hit target $\ge 48\text{px} \times 48\text{px}$.
2. **High-Stress Actions** (Numeric keypad keys, Scan trigger, Flashlight toggle, Cash Confirm) must satisfy $\ge 56\text{px} \times 56\text{px}$.
3. **Spacing Protection**: Interactive elements must never touch or have $<8\text{px}$ separation.

```tsx
// ✅ TICK8'S POS NUMERIC KEYPAD BUTTON (56px High Hit Target):
export function POSKeypadButton({ digit, subtext, onClick }: KeypadButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(digit)}
      className="min-h-[56px] h-14 w-full flex flex-col items-center justify-center bg-[#1B263B] hover:bg-[#22314E] active:bg-[#00FFA3] active:text-[#090D16] border border-white/[0.08] text-[#F0F4F8] transition-colors rounded-none [clip-path:polygon(0_0,calc(100%-8px)_0,100%_8px,100%_100%,0_100%)]"
    >
      <span className="font-mono font-bold text-2xl leading-none">{digit}</span>
      {subtext && <span className="font-sans text-[10px] text-[#8B9BB4] uppercase tracking-wider mt-0.5">{subtext}</span>}
    </button>
  );
}
```

### 3.2 The One-Handed Thumb Reach Zone

On mobile displays, the human thumb comfortably sweeps across the lower 40% of the screen. Placing primary actions in the top 30% forces dangerous two-handed regripping.

```
   ┌─────────────────────────────────────────┐  0% Top
   │  STATUS BAR & HEADER                    │
   │  [ FORBIDDEN FOR PRIMARY CTAs ]         │
   │  Only metadata, back arrows, filters    │
   ├─────────────────────────────────────────┤  30%
   │                                         │
   │  STRETCH ZONE (Secondary Controls)      │
   │  Event description, ticket tiers list   │
   │                                         │
   ├─────────────────────────────────────────┤  60%
   │                                         │
   │  NATURAL THUMB REACH ZONE               │
   │  ★ Primary Conversion CTA ("BUY NOW")   │
   │  ★ POS Cash Tender Keypad               │
   │  ★ Bouncer Gate Ingress Trigger         │
   │                                         │
   └─────────────────────────────────────────┘  100% Bottom
      ▲ Safe-Area Inset: pb-[calc(1rem+env(safe-area-inset-bottom))]
```

- **Bottom Dock Invariant**: All high-velocity actions must be anchored to the bottom using sticky/fixed docks with safe-area insets:
  ```tsx
  <div className="fixed bottom-0 left-0 right-0 z-[100] bg-[#090D16]/95 backdrop-blur-md border-t border-white/[0.12] p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
    <button className="w-full h-14 bg-[#00FFA3] text-[#090D16] font-display font-bold text-lg ...">
      CONFIRM CASH PAYMENT (₹499)
    </button>
  </div>
  ```

### 3.3 Target Viewport Baseline & Overflow Prevention

- **375px to 414px Baseline**: All layouts must be verified on 375px (iPhone SE / Redmi 9A) before scaling to tablets or desktops.
- **Zero Horizontal Overflow**: `overflow-x: hidden` on `<body>` is strictly a secondary safety net—it is never an acceptable fix for leaking content.
  - Multi-column tables must reflow into stacked cards on mobile.
  - Long student email addresses and ticket IDs must use `truncate` or `break-all`.
  - Badges must wrap (`flex-wrap gap-2`).

---

## ☀️ 4. Accessibility, Contrast & Extreme Lighting Invariants

### 4.1 Midday Sunlight (100,000 Lux) vs. Night Stadium (0 Lux)

```
==================================================================================================
                              LIGHTING EXTREMES & CONTRAST RATIOS
==================================================================================================
 Ambient Environment          Operational Challenge           Tick8's Invariant Solution
 --------------------------------------------------------------------------------------------------
 Midday Coaching Center Sun   100,000 lux blinding glare      Strict WCAG 2.1 AAA (>= 7:1) text
 (Sasaram/Kota Street Corner) Low-nits budget phone displays   Pure Obsidian-950 (#090D16) background
 --------------------------------------------------------------------------------------------------
 Pitch-Black Stadium Gate     0 - 5 lux near-total darkness   Full-screen strobe feedback flashes
 (Genesis Fest 10:00 PM)      Deafening subwoofers (110 dB)   Triple-redundancy (Color + Icon + Haptics)
==================================================================================================
```

#### Exact Empirical Contrast Audit (Against Canvas Base `#090D16`):

All values computed via the official WCAG 2.x relative luminance equation:
$$\text{Ratio} = \frac{L_1 + 0.05}{L_2 + 0.05}$$

| Color Token | Hex Code | Empirical Contrast vs `#090D16` | WCAG 2.1 Grade | Required Typographic Role |
| :--- | :--- | :--- | :--- | :--- |
| `slate-50` (Ghost White) | `#F0F4F8` | **17.58 : 1** | **AAA Pass** | Primary headings, ticket titles, prices, key inputs |
| `mint-500` (Electric Mint) | `#00FFA3` | **14.65 : 1** | **AAA Pass** | Primary conversion badges, active links, valid indicators |
| `slate-200` (Slate Light) | `#CBD5E1` | **12.45 : 1** | **AAA Pass** | Body paragraphs, form descriptions, terms & conditions |
| `slate-300` (Slate Muted) | `#8B9BB4` | **6.89 : 1** | **AA Pass / AAA Large** | Secondary captions, timestamps, organizer notes |
| `slate-500` (Slate Subtle) | `#4A5568` | **2.58 : 1** | **Non-Text Only** | Inactive divider tracks, disabled state backgrounds |

> [!CAUTION]
> **The Gray-on-Gray Hallucination Ban**:
> Never use text colored `#777777` or `#666666` on `#090D16` or `#121A2B`. At 3.4:1 contrast, it completely fails WCAG AA normal text standards and disappears entirely under Indian summer sun.

### 4.2 Gate Scanner Strobe Feedback System

In a roaring 110 dB stadium environment, gate bouncers cannot hear audio beeps. The scanner interface must visually commandeer the entire smartphone display with high-contrast strobe feedback:

```
+-----------------------------------------------------------------------------------------------+
| TICK8'S SCANNER VERIFICATION STROBE MATRIX                                                    |
+-----------------------------------------------------------------------------------------------+
| OUTCOME             STROBE COLOR        HEX         ICON REQUIRED      HAPTIC PATTERN         |
+-----------------------------------------------------------------------------------------------+
| 1. VALID ENTRY      Electric Mint       #00FFA3     ShieldCheckIcon    Heavy Impact (1x 150ms)|
| 2. DUPLICATE PASS   Neon Crimson        #FF3366     Skull / CrossIcon  Urgent Double (2x 300ms)|
| 3. UNPAID / HOLD    Cyber Amber         #FFB800     ExclamationIcon    Triple Pulse (3x 100ms)|
| 4. WRONG GATE       Electric Blue       #00A3FF     ArrowPathIcon      Single Soft Pulse      |
+-----------------------------------------------------------------------------------------------+
```

### 4.3 Triple-Redundancy State Rule (No Color-Only Indicators)

**Inviolable Law**: Color alone must NEVER be used to communicate status, entry state, or financial outcome. Every status component MUST simultaneously feature:
1. **Semantic Color Tint** (Mint, Crimson, Amber, or Blue).
2. **Explicit High-Contrast SVG Icon** (Check, Alert Triangle, Cross, or Clock).
3. **Bold Uppercase Text Label** (`VALID ENTRY`, `DUPLICATE PASS`, `HOLD FOR CASH`).

```tsx
// ❌ FORBIDDEN (Color Only):
<div className="w-4 h-4 rounded-full bg-green-500" />

// ✅ TICK8'S MANDATED TRIPLE-REDUNDANT BADGE:
<div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#00FFA3]/15 border border-[#00FFA3]/40 [clip-path:polygon(0_0,calc(100%-6px)_0,100%_6px,100%_100%,0_100%)]">
  <svg className="w-4 h-4 text-[#00FFA3]" viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.74-5.25z" clipRule="evenodd" />
  </svg>
  <span className="font-mono text-xs font-bold text-[#00FFA3] tracking-wider uppercase">
    VALID ENTRY
  </span>
</div>
```

### 4.4 Keyboard Navigation & Focus Ring Invariant

Every interactive element across desktop and tablet views must support full keyboard navigation (Tab, Shift+Tab, Enter, Space, Escape) with a non-negotiable high-contrast focus indicator:

```css
/* Tick8's Global Focus Invariant */
:focus-visible {
  outline: 2px solid #00FFA3 !important;
  outline-offset: 2px !important;
  box-shadow: 0 0 12px rgba(0, 255, 163, 0.5) !important;
}
```

---

## 📐 5. Component Anatomy & Construction Rules

This section provides complete, production-ready React 19 + TypeScript + Tailwind CSS v4 component templates enforcing all aesthetic and ergonomic laws.

---

### 5.1 Component 1: The Chamfered Ticket Card (`ChamferedTicketCard.tsx`)

Features physical 45° corner cuts, SVG border overlays, semi-circular perforation tear notches, and tabular price displays.

```tsx
import React from 'react';

export interface TicketCardProps {
  id: string;
  eventName: string;
  venueName: string;
  tierName: string;
  priceInr: number;
  entryStatus: 'valid' | 'used' | 'hold';
  qrSecretToken: string;
  attendeeRollNo?: string;
}

export function ChamferedTicketCard({
  id,
  eventName,
  venueName,
  tierName,
  priceInr,
  entryStatus,
  attendeeRollNo,
}: TicketCardProps) {
  return (
    <div className="relative w-full max-w-[380px] bg-[#121A2B] text-[#F0F4F8] transition-all hover:translate-y-[-2px]">
      {/* Container with Dual 14px Chamfer Cut & Perforation Notch Mask */}
      <div 
        className="relative p-6 border border-white/[0.08] hover:border-[#00FFA3]/40 transition-colors"
        style={{
          clipPath: 'polygon(0% 0%, calc(100% - 14px) 0%, 100% 14px, 100% 100%, 14px 100%, 0% calc(100% - 14px))',
        }}
      >
        {/* Top Header: Festival Brand & Tier Chip */}
        <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] pb-4">
          <div className="flex-1 min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#00FFA3] font-semibold block mb-1">
              OFFICIAL PASS • {id.slice(0, 8).toUpperCase()}
            </span>
            <h3 className="font-display font-bold text-lg text-[#F0F4F8] truncate leading-tight">
              {eventName}
            </h3>
            <p className="font-sans text-xs text-[#8B9BB4] truncate mt-0.5">
              {venueName}
            </p>
          </div>
          
          <div className="shrink-0 bg-[#00FFA3]/15 border border-[#00FFA3]/30 px-2.5 py-1 [clip-path:polygon(0_0,calc(100%-6px)_0,100%_6px,100%_100%,0_100%)]">
            <span className="font-mono text-xs font-bold text-[#00FFA3] uppercase tracking-wider">
              {tierName}
            </span>
          </div>
        </div>

        {/* Perforation Line & Physical Notches Simulation */}
        <div className="relative my-5 flex items-center justify-between">
          <div className="h-[1px] w-full border-t border-dashed border-white/[0.15]" />
          <span className="absolute left-1/2 -translate-x-1/2 bg-[#121A2B] px-3 font-mono text-[9px] text-[#8B9BB4] uppercase tracking-widest">
            TEAR OR SCAN AT GATE
          </span>
        </div>

        {/* Body Details: Roll Number Watermark & Tabular Pricing */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="font-sans text-[11px] text-[#8B9BB4] uppercase tracking-wider block">
              STUDENT ID / ROLL
            </span>
            <span className="font-mono text-sm font-semibold text-[#CBD5E1]">
              {attendeeRollNo || 'GENERAL ACCESS'}
            </span>
          </div>

          <div className="text-right">
            <span className="font-sans text-[11px] text-[#8B9BB4] uppercase tracking-wider block">
              TOTAL FARE
            </span>
            <span className="font-mono font-bold text-2xl text-[#00FFA3] tracking-tight">
              ₹{priceInr.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Status Indicator Bar */}
        <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${entryStatus === 'valid' ? 'bg-[#00FFA3] animate-pulse' : 'bg-[#FFB800]'}`} />
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#CBD5E1]">
              STATUS: <strong className="text-[#F0F4F8]">{entryStatus.toUpperCase()}</strong>
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#8B9BB4]">
            ED25519 VERIFIED
          </span>
        </div>
      </div>
    </div>
  );
}
```

---

### 5.2 Component 2: The Mobile POS Terminal (`MobilePOSTerminal.tsx`)

Designed for campus ambassadors issuing cash tickets in under 10 seconds. Anchored in the bottom 40% thumb zone with 56px touch buttons and instant cash float meters.

```tsx
import React, { useState } from 'react';

export function MobilePOSTerminal({
  promoterName,
  cashFloatLimitInr = 10000,
  currentCashFloatInr = 4250,
  ticketPriceInr = 499,
  onIssueTicket,
}: {
  promoterName: string;
  cashFloatLimitInr?: number;
  currentCashFloatInr?: number;
  ticketPriceInr?: number;
  onIssueTicket: (phone: string, quantity: number) => Promise<void>;
}) {
  const [phone, setPhone] = useState('');
  const [qty, setQty] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const floatRatio = (currentCashFloatInr / cashFloatLimitInr) * 100;
  const isFloatWarning = floatRatio >= 80;

  const handleKeyPress = (num: string) => {
    if (phone.length < 10) setPhone((prev) => prev + num);
  };

  const handleBackspace = () => {
    setPhone((prev) => prev.slice(0, -1));
  };

  const handleSubmit = async () => {
    if (phone.length !== 10) return;
    setIsSubmitting(true);
    await onIssueTicket(phone, qty);
    setPhone('');
    setQty(1);
    setIsSubmitting(false);
  };

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#090D16] text-[#F0F4F8] flex flex-col justify-between p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
      {/* Top Header: Promoter Identity & Float Balance Meter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div>
            <span className="font-mono text-[10px] text-[#00FFA3] uppercase tracking-widest font-semibold block">
              AMBASSADOR POS • SASARAM
            </span>
            <h2 className="font-display font-bold text-base text-[#F0F4F8]">
              {promoterName}
            </h2>
          </div>
          <div className="text-right">
            <span className="font-sans text-[10px] text-[#8B9BB4] uppercase">CASH ESCROW</span>
            <p className="font-mono font-bold text-sm text-[#00FFA3]">
              ₹{currentCashFloatInr} / ₹{cashFloatLimitInr}
            </p>
          </div>
        </div>

        {/* Float Meter Bar */}
        <div className="w-full bg-[#1B263B] h-2 overflow-hidden">
          <div 
            className={`h-full transition-all duration-300 ${isFloatWarning ? 'bg-[#FF3366]' : 'bg-[#00FFA3]'}`}
            style={{ width: `${Math.min(floatRatio, 100)}%` }}
          />
        </div>
      </div>

      {/* Center Phone Display & Quantity Selector */}
      <div className="my-auto py-4 space-y-4">
        {/* Quantity Toggle */}
        <div className="flex items-center justify-center gap-3">
          {[1, 2, 3, 5].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setQty(count)}
              className={`min-h-[48px] px-4 py-2 font-mono font-bold text-sm border transition-all ${
                qty === count 
                  ? 'bg-[#00FFA3] text-[#090D16] border-[#00FFA3]' 
                  : 'bg-[#121A2B] text-[#CBD5E1] border-white/[0.08]'
              }`}
            >
              {count} {count === 1 ? 'PASS' : 'PASSES'}
            </button>
          ))}
        </div>

        {/* Phone Number Display */}
        <div className="bg-[#121A2B] border border-white/[0.12] p-4 text-center">
          <span className="font-sans text-[10px] text-[#8B9BB4] uppercase tracking-wider block mb-1">
            ATTENDEE PHONE NUMBER (+91)
          </span>
          <div className="font-mono font-bold text-3xl tracking-widest text-[#F0F4F8] min-h-[40px]">
            {phone ? phone.padEnd(10, '•') : '••••••••••'}
          </div>
        </div>
      </div>

      {/* Bottom 40% Zone: 56px Numeric Touch Keypad & Instant Confirm Trigger */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === 'C') setPhone('');
                else if (key === '⌫') handleBackspace();
                else handleKeyPress(key);
              }}
              className="min-h-[56px] h-14 bg-[#1B263B] hover:bg-[#22314E] active:bg-[#00FFA3] active:text-[#090D16] border border-white/[0.08] font-mono font-bold text-xl text-[#F0F4F8] transition-colors flex items-center justify-center"
            >
              {key}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={phone.length !== 10 || isSubmitting}
          onClick={handleSubmit}
          className="w-full min-h-[56px] h-14 bg-[#00FFA3] hover:bg-[#00E08F] active:bg-[#00B372] disabled:bg-[#2D3748] disabled:text-[#8B9BB4] text-[#090D16] font-display font-bold text-lg tracking-wide transition-all shadow-[0_0_24px_rgba(0,255,163,0.30)] [clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%)] mt-2"
        >
          {isSubmitting 
            ? 'ISSUING PASS...' 
            : `ISSUE ${qty} PASS • COLLECT ₹${(qty * ticketPriceInr).toLocaleString('en-IN')}`
          }
        </button>
      </div>
    </div>
  );
}
```

---

### 5.3 Component 3: The Dynamic QR Viewport (`DynamicQRViewport.tsx`)

Features rolling 15-second TOTP progress ticker, inverted high-contrast QR bed for instant optical camera focus, and security roll number watermarking.

```tsx
import React, { useEffect, useState } from 'react';

export function DynamicQRViewport({
  ticketId,
  studentRollNo,
  qrPayloadValue,
  validitySeconds = 15,
}: {
  ticketId: string;
  studentRollNo: string;
  qrPayloadValue: string;
  validitySeconds?: number;
}) {
  const [timeLeft, setTimeLeft] = useState(validitySeconds);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? validitySeconds : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [validitySeconds]);

  const progressPercent = (timeLeft / validitySeconds) * 100;

  return (
    <div className="relative w-full max-w-[320px] mx-auto bg-[#121A2B] border border-white/[0.08] p-5 text-center [clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%)]">
      {/* Top Security Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4">
        <span className="font-mono text-[10px] text-[#00FFA3] uppercase tracking-wider font-semibold">
          DYNAMIC TOTP QR
        </span>
        <span className="font-mono text-xs font-bold text-[#CBD5E1]">
          {ticketId.slice(0, 8).toUpperCase()}
        </span>
      </div>

      {/* Inverted High-Contrast QR Bed with Glow Boundary */}
      <div className="relative p-3 bg-white mx-auto w-fit shadow-[0_0_24px_rgba(0,255,163,0.25)] border-2 border-[#00FFA3]">
        {/* Placeholder for SVG / Canvas QR Generator (e.g., qrcode.react) */}
        <div className="w-[200px] h-[200px] bg-white flex flex-col items-center justify-center p-2">
          {/* Simulated High-Density QR Matrix */}
          <div className="w-full h-full bg-[#090D16] flex items-center justify-center text-center p-2">
            <span className="font-mono text-xs text-[#00FFA3] break-all leading-none">
              {qrPayloadValue.slice(0, 32)}...
            </span>
          </div>
        </div>

        {/* Security Watermark Badge */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
          <span className="font-mono font-bold text-2xl text-black rotate-[-30deg]">
            {studentRollNo}
          </span>
        </div>
      </div>

      {/* Rolling 15-Second Progress Ticker */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between font-mono text-xs text-[#8B9BB4]">
          <span>ROLLING REFRESH</span>
          <span className="text-[#00FFA3] font-bold">{timeLeft}s REMAINING</span>
        </div>

        <div className="w-full h-1.5 bg-[#1B263B] overflow-hidden">
          <div 
            className="h-full bg-[#00FFA3] transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <p className="font-sans text-[11px] text-[#8B9BB4] mt-3 leading-relaxed">
        Screenshots strictly invalid. Dynamic QR rotates cryptographically every 15 seconds.
      </p>
    </div>
  );
}
```

---

### 5.4 Component 4: The Kanban Workstream Column (`KanbanWorkstreamColumn.tsx`)

5-column live event management workstream featuring task priority badges and critical-path warning highlights.

```tsx
import React from 'react';

export interface KanbanTask {
  id: string;
  title: string;
  assigneeDepartment: 'Operations' | 'Bouncers' | 'Ticketing' | 'VIP' | 'Facilities';
  priority: 'low' | 'medium' | 'high' | 'critical';
  isCriticalPath: boolean;
  dueDate: string;
}

export function KanbanWorkstreamColumn({
  title,
  taskCount,
  tasks,
}: {
  title: string;
  taskCount: number;
  tasks: KanbanTask[];
}) {
  return (
    <div className="w-[320px] shrink-0 bg-[#090D16] border border-white/[0.08] flex flex-col max-h-[85vh]">
      {/* Column Header */}
      <div className="p-4 border-b border-white/[0.08] bg-[#121A2B]/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-display font-bold text-sm text-[#F0F4F8] uppercase tracking-wide">
            {title}
          </h3>
          <span className="font-mono text-xs px-2 py-0.5 bg-[#1B263B] text-[#00FFA3] border border-white/[0.06]">
            {taskCount}
          </span>
        </div>
        <button 
          type="button" 
          aria-label="Add Task"
          className="w-8 h-8 flex items-center justify-center text-[#8B9BB4] hover:text-[#00FFA3] hover:bg-[#1B263B] transition-colors"
        >
          +
        </button>
      </div>

      {/* Task List Canvas */}
      <div className="p-3 space-y-3 overflow-y-auto flex-1">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`p-4 bg-[#121A2B] border transition-all hover:translate-y-[-2px] ${
              task.isCriticalPath 
                ? 'border-[#FF3366] shadow-[0_0_12px_rgba(255,51,102,0.25)]' 
                : 'border-white/[0.08] hover:border-[#00FFA3]/40'
            }`}
          >
            {/* Priority & Critical Badges */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 ${
                task.priority === 'critical' ? 'bg-[#FF3366]/20 text-[#FF3366]' :
                task.priority === 'high' ? 'bg-[#FFB800]/20 text-[#FFB800]' :
                'bg-[#00FFA3]/20 text-[#00FFA3]'
              }`}>
                {task.priority}
              </span>

              {task.isCriticalPath && (
                <span className="font-mono text-[10px] text-[#FF3366] font-bold uppercase flex items-center gap-1">
                  ⚠️ CRITICAL PATH
                </span>
              )}
            </div>

            <h4 className="font-display font-bold text-sm text-[#F0F4F8] leading-snug">
              {task.title}
            </h4>

            {/* Footer Metadata */}
            <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between font-mono text-[11px] text-[#8B9BB4]">
              <span>{task.assigneeDepartment}</span>
              <span className="text-[#CBD5E1]">{task.dueDate}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

### 5.5 Component 5: Discovery Homepage Composition & Design Asset Pipeline Standards

Enforcing 100% fidelity to `Context/Homepage/` (`Homepage.pdf`, `homepage_mockup.png`, and parts 1–4):

#### 1. The 3D Coverflow Stage Standard (`Hero3DCoverflow.tsx`)
- Container sets `perspective: 1200px` with hardware-accelerated transforms.
- Active slide: `scale(1.0) translateZ(0px)` with high-contrast electric mint CTA pill (`#00FFA3` bg, `#090D16` text).
- Flanking preview slides: `scale(0.85) rotateY(±25deg) translateZ(-100px) opacity(0.55)` with smooth swipe / keyboard / arrow controls.
- Active pagination pill: `w-6 h-1.5 bg-[#00FFA3] rounded-full` transitioning between slides.

#### 2. Explore Events 3D Icon Asset Pipeline & Graceful Fallback Standard (`ExploreEventsGrid.tsx`)
- **Asset Collection Invariant**: The user is currently collecting custom 3D green transparent isometric icons (**Music** [Speaker], **Nightlife** [Disco Ball], **Comedy** [Vintage Mic], **Theatre** [Drama Masks], **Food & Drinks** [Cloche with Flute], **Social Mixers** [Toasting Flutes]).
- **Asset Slot Architecture**:
  - Image target path: `public/assets/homepage/explore-events/<slug>.png` (or `.webp`).
  - Target dimensions: `512x512px` transparent 32-bit PNG or WebP with alpha channel.
  - Ambient glow styling: `filter: drop-shadow(0 12px 24px rgba(0, 255, 163, 0.28))`.
  - While assets are being collected by the user, the component MUST render an animated vector glowing SVG placeholder with identical bounding geometry so layout shift (CLS) is exactly 0.00.

#### 3. Circular Neon Artist Avatars (`ArtistsInDistrictCarousel.tsx`)
- Perfect circular portraits (`w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden`).
- Double concentric glowing mint border: `ring-2 ring-[#00FFA3] ring-offset-2 ring-offset-[#090D16] shadow-[0_0_18px_rgba(0,255,163,0.35)]`.
- Artist name in Ghost White (`#F0F4F8`); genre tags in slate muted/mint (`#8B9BB4` / `#00FFA3`).

#### 4. The 4-Column All Events Grid & Tabular Pricing Standard (`EventCardGrid.tsx`)
- Responsive columns: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`.
- Card silhouette: 3:4 aspect ratio event poster (`aspect-[3/4] rounded-xl overflow-hidden`).
- Timestamp: `font-sans text-xs font-semibold text-[#FFB800]` (Cyber Amber).
- Price format: Tabular monospace `font-mono text-base font-bold text-[#00FFA3]` (`₹399 onwards` or exact amount).
- "LOAD MORE" CTA: High-contrast centered kinetic pill button in `#00FFA3`.

#### 5. 5-Column Discovery Footer & App Download QR Card (`DiscoveryFooter.tsx`)
- Background: Base Obsidian `#090D16` with hairline divider `border-t border-white/[0.08]`.
- Brand column: Large mint logo + 6 mint square social buttons (FB, Instagram, X, YouTube, Threads, Telegram).
- Navigation links: 3 vertical lists (Help, Quick Links [with `List your events` in mint], Useful Links).
- Download App Card: Dark glass container with live rendered QR code, "Scan to Download", and "Available on iOS & Android".

---

## ⚡ 6. Micro-Motion, Spring Physics & Frame Budgets

Tick8’s strictly repudiates sluggish corporate transitions (`transition: all 0.3s ease`). All motion is modeled on **real physical spring dynamics** to provide instant kinetic feedback on low-cost Android hardware.

```
==================================================================================================
                              TICK8'S SPRING DYNAMICS SPECIFICATION
==================================================================================================
 Motion Parameter      Value         Role & Physical Justification
 --------------------------------------------------------------------------------------------------
 Spring Stiffness      300           High restorative force; provides snappy, energetic reaction
 Damping Ratio         25            Slight underdamping; micro-settling without distracting bounce
 Mass                  1             Lightweight, responsive physical body
 Entry Stagger Delay   60ms (0.06s)  Optimal human eye tracking interval across ticket card lists
 Allowed Properties    transform     Strictly hardware-accelerated GPU compositor properties
                       opacity       Never causes document reflow or layout recalculation
 BANNED Properties     width/height  Forces CPU layout thrashing and drops frame rates on budget phones
                       margin/top    
==================================================================================================
```

### 6.1 Spring Tuning Formula & Framer Motion Configuration

```tsx
// Tick8's Universal Spring Transition Token
export const tick8sSpring = {
  type: "spring",
  stiffness: 300,
  damping: 25,
  mass: 1,
};

// Tick8's Tap Micro-Interaction
export const buttonTapSpring = {
  whileHover: { scale: 1.02, transition: tick8sSpring },
  whileTap: { scale: 0.97, transition: tick8sSpring },
};
```

### 6.2 The 60ms Stagger Invariant (Lists, Tiers & Rankings)

When rendering arrays of event cards, ticket tier selections, or promoter leaderboards, elements must stagger entrance by **exactly 60ms** per child item. Zero-stagger layouts overwhelm visual perception; stagger delays $>100\text{ms}$ feel laggy.

```tsx
// Framer Motion Container & Item Variants
export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06, // 60ms stagger interval
      delayChildren: 0.02,
    },
  },
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: tick8sSpring,
  },
};
```

### 6.3 60 FPS Hardware-Accelerated Animation Budget

1. **The Compositor-Only Invariant**: Animations and transitions must exclusively target `transform` (`translateX`, `translateY`, `scale`, `rotate`) and `opacity`.
2. **Forbidden Layout Animators**: Never animate `width`, `height`, `margin`, `padding`, `top`, `bottom`, `left`, or `right`. Modifying these properties forces the browser to recalculate geometry for the entire DOM tree, causing catastrophic frame drops on Android 12/13 budget devices.
3. **Camera Viewfinder Isolation**: In `mobile-scanner`, the camera barcode detection crosshairs must execute on a dedicated hardware layer (`will-change: transform`) without blocking QR decoding threads.

---

## 🛡️ 7. The Pre-Ship UI Delivery Gate Checklist

Before opening a Pull Request, committing frontend code, or triggering production deployment across any of the 4 applications in the monorepo, human engineers and autonomous agents must complete and pass this **10-Point Binary Gate**:

```
==================================================================================================
                    TICK8'S PRE-SHIP UI DELIVERY GATE AUDIT (10-POINT INVARIANT)
==================================================================================================
 STATUS     INSPECTION ITEM                             VERIFICATION STANDARD
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 1. Zero AI Color Slop                      Zero blue-to-purple or cyan-pink gradients.
                                                        Base grounded on Obsidian Void (#090D16).
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 2. Typographic Stack Enforced             Headings use font-display (Plus Jakarta Sans).
                                                        Prices, timers, and IDs use font-mono (tnum).
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 3. Electric Mint Restraint                #00FFA3 reserved strictly for primary conversions,
                                                        key price calls, and scan success strobes.
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 4. Glassmorphism Dose Cap <= 2            At most 1 or 2 blurred glass surfaces per view.
                                                        Cards remain crisp semi-solid (#121A2B).
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 5. 45° Chamfer Geometry Applied           Tickets, primary CTAs, and QR frames use
                                                        clip-path polygon chamfers; no uniform pills.
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 6. Mobile Touch Target >= 48px            Every interactive element satisfies 48x48px
                                                        (56x56px for POS and gate scanner controls).
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 7. WCAG 2.1 AAA Outdoor Sunlight Contrast  Core text meets >= 7:1 contrast on dark canvas.
                                                        Zero #777777 gray-on-gray hallucinations.
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 8. Triple-Redundant State Feedback         Every status pairs color with a distinct SVG
                                                        icon and bold uppercase text label.
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 9. Mandatory 3 Visual States Implemented   All async surfaces implement custom Skeleton,
                                                        actionable Empty State, and Retryable Error.
 --------------------------------------------------------------------------------------------------
 [PASS/FAIL] 10. 60 FPS Layout Budget Respected        Animate ONLY transform and opacity. Lists stagger
                                                        by 60ms. Zero layout thrashing (width/height).
==================================================================================================
```

> **Enforcement Sanction**: Any Pull Request or AI-generated branch containing violations of this rulebook will be blocked automatically at the CI/CD pipeline gate.
