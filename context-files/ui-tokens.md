# 🏛️ Tick8’s™ Master Design Token Specification (`ui-tokens.md`)

> **Single Source of Truth (SSOT)**: Universal Design Token Architecture & Engineering Specification  
> **System Classification**: Tick8’s Cyber-Hyperlocal Design System  
> **Authoring Authority**: Principal Design Systems Architect & Lead UI/UX Engineer  
> **Monorepo Target Applications**:
> 1. `apps/web-consumer` (Next.js 16 + Tailwind CSS v4)
> 2. `apps/web-organizer` (Next.js 16 + Tailwind CSS v4)
> 3. `apps/pwa-promoter` (Next.js 16 + Tailwind CSS v4)
> 4. `apps/mobile-scanner` (Flutter 3.29 + Dart 3.x)

---

## 🧭 Executive Architecture & System Navigation

```
==================================================================================================
                           TICK8’S™ THREE-TIER TOKEN SYSTEM ARCHITECTURE
==================================================================================================
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ LAYER 1: PRIMITIVE TOKENS (Raw Physical Values)                                             │
 │ Exact HEX, RGB, HSL, REM, and Bezier physics. Zero contextual meaning.                      │
 │ Example: --color-obsidian-950 (#090D16), --color-mint-500 (#00FFA3), --space-12 (48px)       │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Inherited & Mapped
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ LAYER 2: SEMANTIC TOKENS (Contextual Intent & Role Mapping)                                 │
 │ Functional abstraction of primitives based on design role, state, and accessibility.        │
 │ Example: --color-bg-canvas, --color-surface-glass-default, --color-text-primary               │
 └──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                                │ Consumed By
                                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
 │ LAYER 3: COMPONENT TOKENS (Surface Application & Geometry)                                  │
 │ Per-component specifications, chamfer formulas, ticket notch masks, and spring physics.    │
 │ Example: --ticket-stub-chamfer, --scanner-strobe-valid, --bouncer-touch-target                │
 └──────────────────────────────────────────────────────────────────────────────────────────────┘
==================================================================================================
```

---

## 🏛️ 1. Brand Identity & Design Philosophy

### 1.1 The "Cyber-Hyperlocal" Aesthetic
Tick8’s is custom-engineered for the raw, high-velocity ground reality of Bharat’s Tier-2 and Tier-3 youth and student cultural ecosystems:
- **Regional Hubs**: Sasaram (Rohtas), Gaya, Patna, Kota, Dehri-on-Sone, and Varanasi.
- **The Audience**: Millions of aspirational college students, engineering/medical aspirants (JEE/NEET batches), and local youth attending high-octane cultural fests, folk-rock nights, sports tournaments, and DJ concerts.
- **The Ground Reality**: High-stress physical gate queues, harsh outdoor glare during blazing afternoon ticket sales (100,000 lux Indian summer sunlight), pitch-black night stadium grounds (0 lux ambient light), dusty hands, and rapid one-handed mobile operations on budget Android hardware.

### 1.2 Anti-Slop Visual Manifesto
Tick8’s strictly repudiates generic corporate AI templates:
- ❌ **Banned**: Soft pastel pills, washed-out indigo/purple gradients, generic centered Inter typography, low-contrast gray-on-gray borders, and decorative rounded bubbles.
- ✅ **Mandated**:
  - **Deep Obsidian Void (`#090D16`)**: Pure, focused contrast base that saves OLED battery life on budget student phones.
  - **Electric Mint / Cyber Emerald (`#00FFA3`)**: Ultra-high-contrast kinetic conversion accent with 14.65:1 empirical contrast on dark backgrounds.
  - **Physical Ticket Heritage**: 45° chamfered cuts (`clip-path`), physical tear notches, and Tyvek wristband aesthetic cues.
  - **Tabular Monospace Typography (`font-mono`)**: Tabular numbers for price tags (`₹199`), countdown clocks, and gate tickets to eliminate layout shift during rapid ticker updates.
  - **The Bouncer 48px Invariant**: All touch targets on gate scanner and POS interfaces must strictly satisfy $\ge 48\text{px} \times 48\text{px}$ (optimal: 56px).

---

## 🎨 2. Layer 1: Primitive Color Tokens

### 2.1 Obsidian Dark Scales (Backgrounds & Bases)
Engineered using high-depth blue-black tones (`hsl(220-222, 40%, ...)`) to prevent visual mud and maintain rich OLED black depths.

| Primitive Token Name | Hex Code | sRGB (R, G, B) | HSL | Intended Physical Vibration & Role |
| :--- | :--- | :--- | :--- | :--- |
| `obsidian-950` | `#090D16` | `rgb(9, 13, 22)` | `hsl(222, 42%, 6%)` | **Base Void**: Viewport background base, deep ground frame |
| `obsidian-900` | `#121A2B` | `rgb(18, 26, 43)` | `hsl(221, 41%, 12%)` | **Card Glass Base**: Default card surface backdrop base |
| `obsidian-850` | `#1B263B` | `rgb(27, 38, 59)` | `hsl(219, 37%, 17%)` | **Surface Elevated**: Dialogs, floating sheets, drawer canvas |
| `obsidian-800` | `#22314E` | `rgb(34, 49, 78)` | `hsl(220, 39%, 22%)` | **Surface Hover**: Highlighted items, hover state fill |
| `obsidian-750` | `#263756` | `rgb(38, 55, 86)` | `hsl(219, 39%, 24%)` | **Surface Active**: Active selection, pressed button states |
| `obsidian-700` | `#2D3E5F` | `rgb(45, 62, 95)` | `hsl(220, 36%, 27%)` | **Surface Interactive**: Secondary toolbars, segmented controls |
| `obsidian-600` | `#3B4E73` | `rgb(59, 78, 115)` | `hsl(220, 32%, 34%)` | **Structural Frame**: High-contrast divider edges |

### 2.2 Electric Accent & Conversion Scales
The core conversion engine. Designed with maximum spectral intensity in the green-cyan spectrum for instant optical pop.

| Primitive Token Name | Hex / RGBA | sRGB (R, G, B) | HSL | Intended Physical Vibration & Role |
| :--- | :--- | :--- | :--- | :--- |
| `mint-300` | `#66FFC2` | `rgb(102, 255, 194)` | `hsl(156, 100%, 70%)` | **Mint Tint**: High-light badge text, selected micro-chips |
| `mint-400` | `#33FFB5` | `rgb(51, 255, 181)` | `hsl(158, 100%, 60%)` | **Mint Bright**: Active focus rings, scanner strobe peak |
| `mint-500` | `#00FFA3` | `rgb(0, 255, 163)` | `hsl(158, 100%, 50%)` | **Primary Mint**: Primary CTA buttons, valid scans, key metrics |
| `mint-600` | `#00E08F` | `rgb(0, 224, 143)` | `hsl(158, 100%, 44%)` | **Mint Hover**: Interactive hover state on conversion CTAs |
| `mint-700` | `#00B372` | `rgb(0, 179, 114)` | `hsl(158, 100%, 35%)` | **Mint Active**: Pressed/Depressed CTA button state |
| `mint-800` | `#008052` | `rgb(0, 128, 82)` | `hsl(158, 100%, 25%)` | **Mint Deep**: Darkened chip border under intense contrast |
| `mint-900` | `#004D31` | `rgb(0, 77, 49)` | `hsl(158, 100%, 15%)` | **Mint Subtle Shadow**: Ambient gradient underlay |
| `mint-glow` | `rgba(0, 255, 163, 0.25)` | `rgba(0, 255, 163, 0.25)` | `hsla(158, 100%, 50%, 0.25)` | **Mint Glow**: Exterior halo for active tickets and cards |
| `mint-subdued` | `rgba(0, 255, 163, 0.08)` | `rgba(0, 255, 163, 0.08)` | `hsla(158, 100%, 50%, 0.08)` | **Mint Glass Tint**: Subtle ambient tint on hero surfaces |
| `mint-badge` | `rgba(0, 255, 163, 0.15)` | `rgba(0, 255, 163, 0.15)` | `hsla(158, 100%, 50%, 0.15)` | **Mint Badge Base**: Background fill for live status pills |

### 2.3 Functional & Scanner Strobe Scales
Engineered for zero-ambiguity gate verification in sunlight or total darkness.

| Functional Role | Level / Token | Hex / Value | sRGB | Intended Ingress & System Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Valid / Pass** | `status-success-500` | `#00FFA3` | `rgb(0, 255, 163)` | **Valid Pass Ingress**: Full-screen green strobe flash |
| | `status-success-strobe` | `#33FFB5` | `rgb(51, 255, 181)` | Peak burst frame (150ms instant flash) |
| | `status-success-bg` | `rgba(0, 255, 163, 0.12)` | - | Success banner container fill |
| | `status-success-border`| `rgba(0, 255, 163, 0.40)` | - | Success banner boundary stroke |
| **Danger / Duplicate** | `status-danger-500` | `#FF3366` | `rgb(255, 51, 102)` | **Duplicate / Sold Out**: High-alarm neon crimson |
| | `status-danger-strobe` | `#FF5C85` | `rgb(255, 92, 133)` | Duplicate ticket strobe flash + vibration burst |
| | `status-danger-dark` | `#E02656` | `rgb(224, 38, 86)` | Pressed state on destructive modals |
| | `status-danger-bg` | `rgba(255, 51, 102, 0.12)` | - | Alert container fill |
| | `status-danger-border`| `rgba(255, 51, 102, 0.40)` | - | Error bounding border |
| **Warning / Hold** | `status-warning-500` | `#FFB800` | `rgb(255, 184, 0)` | **Cyber Amber**: 15-min ticket hold timer, cash float warning |
| | `status-warning-strobe`| `#FFC733` | `rgb(255, 199, 51)` | Expiry alert flash |
| | `status-warning-dark` | `#D99B00` | `rgb(217, 155, 0)` | Deep amber badge text |
| | `status-warning-bg` | `rgba(255, 184, 0, 0.12)` | - | Hold banner background |
| | `status-warning-border`| `rgba(255, 184, 0, 0.40)` | - | Hold border stroke |
| **Info / Verification** | `status-info-500` | `#00A3FF` | `rgb(0, 163, 255)` | **Electric Blue**: BLE sync active, NFC ready, attendee info |
| | `status-info-strobe` | `#33B5FF` | `rgb(51, 181, 255)` | BLE mesh ping burst |
| | `status-info-dark` | `#0084CC` | `rgb(0, 132, 204)` | Info button pressed |
| | `status-info-bg` | `rgba(0, 163, 255, 0.12)` | - | Info banner fill |
| | `status-info-border` | `rgba(0, 163, 255, 0.40)` | - | Info border stroke |

### 2.4 Text & Neutral Contrast Scales

| Primitive Token Name | Hex Code | sRGB (R, G, B) | HSL | Intended Contrast Grade & Typography Role |
| :--- | :--- | :--- | :--- | :--- |
| `slate-50` (Ghost White) | `#F0F4F8` | `rgb(240, 244, 248)` | `hsl(210, 36%, 96%)` | **Text Primary**: Headings, event names, prices, primary labels |
| `slate-200` (Slate Light) | `#CBD5E1` | `rgb(203, 213, 225)` | `hsl(214, 32%, 84%)` | **Text Secondary**: Subtitles, body descriptions, form inputs |
| `slate-300` (Slate Muted) | `#8B9BB4` | `rgb(139, 155, 180)` | `hsl(217, 21%, 63%)` | **Text Muted**: Timestamps, organizer notes, helper text |
| `slate-500` (Slate Subtle) | `#4A5568` | `rgb(74, 85, 104)` | `hsl(218, 17%, 35%)` | **Text Subtle / Non-Text**: Disabled icons, inactive tracks |
| `slate-700` (Disabled Fill) | `#2D3748` | `rgb(45, 55, 72)` | `hsl(218, 23%, 23%)` | **Disabled Surface**: Sold out buttons, disabled input boxes |
| `border-subtle` | `rgba(255, 255, 255, 0.08)` | - | - | **Default Border**: 1px subtle divider on dark glass |
| `border-medium` | `rgba(255, 255, 255, 0.16)` | - | - | **Border Hover**: Interactive card resting border |
| `border-strong` | `rgba(255, 255, 255, 0.28)` | - | - | **Border Structural**: Active modal and popup containers |

---

## 🧭 3. Layer 2: Semantic Token Mapping (Intent Matrix)

Semantic tokens abstract raw primitives into functional design roles. Applications **must consume semantic tokens** rather than hardcoding primitive color tokens.

### 3.1 Background & Canvas Roles
| Semantic Token | Maps To Primitive | Fallback / Raw Value | Usage Context |
| :--- | :--- | :--- | :--- |
| `color-bg-canvas` | `obsidian-950` | `#090D16` | Main viewport canvas, body background |
| `color-bg-subtle` | `obsidian-900` | `#121A2B` | Page section alternating background |
| `color-bg-overlay` | `rgba(9, 13, 22, 0.85)` | - | Modal backdrop overlay with backdrop-blur |

### 3.2 Glass Surfaces & Interactive Elevations
| Semantic Token | Maps To Recipe / Primitive | Usage Context |
| :--- | :--- | :--- |
| `color-surface-glass-default` | `rgba(18, 26, 43, 0.75)` + blur(16px) | Standard event card, ticket row, floating bar |
| `color-surface-glass-elevated`| `rgba(27, 38, 59, 0.85)` + blur(24px) | Modal dialogs, bottom sheets, checkout drawer |
| `color-surface-glass-sunken` | `rgba(9, 13, 22, 0.70)` + blur(12px) | Inset code containers, terminal log boxes |
| `color-surface-interactive` | `obsidian-850` (`#1B263B`) | Segmented control chips, dropdown menu trigger |
| `color-surface-hover` | `obsidian-800` (`#22314E`) | Hover state for table rows, cards, and dropdown items |
| `color-surface-active` | `obsidian-750` (`#263756`) | Pressed/active state on interactive cards |
| `color-surface-disabled` | `slate-700` (`#2D3748`) | Sold out / inactive components |

### 3.3 Borders & Focus Outlines
| Semantic Token | Maps To Primitive | Usage Context |
| :--- | :--- | :--- |
| `color-border-subtle` | `rgba(255, 255, 255, 0.08)` | Default card border, subtle table dividers |
| `color-border-default` | `rgba(255, 255, 255, 0.16)` | Input borders, elevated surface borders |
| `color-border-hover` | `rgba(255, 255, 255, 0.28)` | Hovered element outline |
| `color-border-focus` | `mint-500` (`#00FFA3`) | Keyboard focus rings, active input outlines |
| `color-border-mint-glow` | `rgba(0, 255, 163, 0.40)` | High-converting ticket tier cards |
| `color-border-danger` | `rgba(255, 51, 102, 0.40)` | Invalid inputs, failed gate scan borders |
| `color-border-warning` | `rgba(255, 184, 0, 0.40)` | Ticket inventory hold border |

### 3.4 Text & Typography Semantic Roles
| Semantic Token | Maps To Primitive | Contrast vs Canvas (`#090D16`) | Usage Context |
| :--- | :--- | :--- | :--- |
| `color-text-primary` | `slate-50` (`#F0F4F8`) | **17.58:1 (AAA)** | Primary headlines, titles, active labels |
| `color-text-secondary` | `slate-200` (`#CBD5E1`) | **12.45:1 (AAA)** | Body paragraphs, form values |
| `color-text-muted` | `slate-300` (`#8B9BB4`) | **6.89:1 (AA / AAA Large)**| Timestamps, metadata, micro-captions |
| `color-text-subtle` | `slate-500` (`#4A5568`) | **2.58:1 (Non-Text Only)** | Inactive icon fills, decorative tags |
| `color-text-accent` | `mint-500` (`#00FFA3`) | **14.65:1 (AAA)** | Key highlighted prices, active link items |
| `color-text-inverse` | `obsidian-950` (`#090D16`)| **14.65:1 (AAA)** (on `#00FFA3`)| Text inside Electric Mint buttons & badges |
| `color-text-disabled` | `slate-500` (`#4A5568`) | - | Disabled button labels |

### 3.5 Gate Scanner & Feedback Intent Matrix
Designed for bouncers verifying 1,500+ attendees per hour at stadium gates:

| Verification Outcome | Visual Strobe Token | Audio Feedback Cue | Haptic Feedback Pattern | Physical Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **VALID PASS** | `status-success-strobe` (`#33FFB5`) | 880 Hz High-Pitch Chime (100ms) | Single Heavy Impact (`ImpactFeedback.heavy`) | Bouncer allows attendee entry immediately |
| **DUPLICATE SCAN** | `status-danger-strobe` (`#FF5C85`) | 220 Hz Double Low Buzz (400ms) | Double Urgent Shockwave (`300ms + 300ms`) | Bouncer holds attendee; screen displays first scan timestamp |
| **HOLD / UNPAID** | `status-warning-strobe` (`#FFC733`) | 440 Hz Triple Warning Beep | Triple Medium Pulse | Directs student to Promoter Cash Desk |
| **WRONG ZONE / GATE**| `status-info-strobe` (`#33B5FF`) | 550 Hz Info Beep | Single Light Tap | Directs attendee to VIP / North Gate |

### 3.6 Discovery Homepage Intent & Surface Matrix
Enforcing exact tokens from `Context/Homepage/` (`Homepage.pdf`, `homepage_mockup.png`):

| Component / Surface | Token Name | Token Value / Specification | Role & Visual Behavior |
| :--- | :--- | :--- | :--- |
| **Hero 3D Stage** | `--shadow-hero-glow` | `0 24px 48px rgba(0, 255, 163, 0.22)` | Ambient neon green glow radiating from pyrotechnic concert banner |
| **3D Category Cards** | `--border-category-glow` | `1px solid rgba(0, 255, 163, 0.25)` | Glowing hairline stroke on dark glass category cards |
| **3D Transparent Icons**| `--drop-shadow-3d-icon` | `drop-shadow(0 12px 24px rgba(0, 255, 163, 0.28))` | Ambient drop shadow for user-provided 3D icons (Music, Nightlife, etc.) |
| **Artist Avatar Rings**| `--ring-artist-neon` | `ring-2 ring-[#00FFA3] shadow-[0_0_18px_rgba(0,255,163,0.35)]` | Glowing double concentric mint halo around circular artist portraits |
| **Active Filter Chip** | `--chip-active-border` | `border-1.5 border-[#00FFA3] bg-[#00FFA3]/12 text-[#00FFA3]` | High-contrast active pill indicator for event filters (e.g. `Today`) |
| **Event Card Surface** | `--surface-event-card` | `rgba(18, 26, 43, 0.75)` with `backdrop-blur-md` | Glassmorphic card surface with 3:4 poster ratio and chamfered CTA |
| **App Download QR Card**| `--surface-qr-card` | `rgba(18, 26, 43, 0.85)` with `border border-white/[0.12]` | High-contrast QR viewport in footer for mobile app acquisition |

---

## 🔤 4. Layer 3: Typography System & Font Feature Settings

### 4.1 The Three-Tier Font Stack
1. **Display Font (`font-display`)**: `"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`
   - Geometric, modern, highly legible at massive scale.
   - Weights: `600 (SemiBold)`, `700 (Bold)`, `800 (ExtraBold)`.
   - Used for: Hero banners, festival titles, stadium capacity odometers, modal headings.
2. **Tabular Monospace Font (`font-mono`)**: `"JetBrains Mono", monospace`
   - Technical, industrial, fixed-width figures for zero-jank number updates.
   - Weights: `400 (Regular)`, `600 (SemiBold)`.
   - Mandatory for: Ticket prices (`₹199`, `₹1,499`), countdown timers (`14:59`), TOTP tokens, cryptographic QR hashes, cash float balances, gate scanner ingress odometers.
   - **Mandatory CSS Feature Settings**:
     ```css
     font-feature-settings: "tnum" on, "zero" on, "cv05" on;
     font-variant-numeric: tabular-nums slashed-zero;
     ```
3. **Interface / Body Font (`font-sans`)**: `"Inter", -apple-system, BlinkMacSystemFont, sans-serif`
   - Neutral, tall x-height, engineered for micro-reading on mobile devices.
   - Weights: `400 (Regular)`, `500 (Medium)`, `600 (SemiBold)`.
   - Used for: Form inputs, attendee notes, ticket policies, disclaimers, promoter terms.

### 4.2 Complete 11-Step Type Scale Table

All measurements assume the standard root base $1\text{rem} = 16\text{px}$.

| Step Name | Size (rem) | Size (px) | Line Height (px) | Letter Spacing (Tracking) | Font Family | Recommended Usage Context |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `text-2xs` | `0.625rem` | `10px` | `14px` (`1.4`) | `+0.02em` (`+0.2px`) | `font-mono` / `font-sans` | Micro ticket serials, offline status badge sub-label |
| `text-xs` | `0.75rem` | `12px` | `16px` (`1.33`) | `+0.01em` (`+0.12px`)| `font-mono` / `font-sans` | District pill badge, table header labels, NOC metadata |
| `text-sm` | `0.875rem` | `14px` | `20px` (`1.43`) | `0em` (`0px`) | `font-sans` / `font-mono` | Form labels, ticket tier descriptions, list items |
| `text-base` | `1.0rem` | `16px` | `24px` (`1.50`) | `0em` (`0px`) | `font-sans` | Standard body text, primary button copy, form inputs |
| `text-lg` | `1.125rem` | `18px` | `28px` (`1.55`) | `-0.01em` (`-0.18px`)| `font-display` / `font-sans`| Card titles, modal subheads, prominent tier prices |
| `text-xl` | `1.25rem` | `20px` | `28px` (`1.40`) | `-0.015em` (`-0.3px`)| `font-display` | Section headers, promoter cash balance ledger |
| `text-2xl` | `1.5rem` | `24px` | `32px` (`1.33`) | `-0.02em` (`-0.48px`)| `font-display` | Page headings, checkout step titles, drawer headers |
| `text-3xl` | `1.875rem` | `30px` | `36px` (`1.20`) | `-0.025em` (`-0.75px`)| `font-display` / `font-mono`| Event title banners, live gate ingress total counter |
| `text-4xl` | `2.25rem` | `36px` | `40px` (`1.11`) | `-0.03em` (`-1.08px`)| `font-display` / `font-mono`| Scanner feedback header ("VALID ENTRY"), hero titles |
| `text-5xl` | `3.0rem` | `48px` | `48px` (`1.00`) | `-0.035em` (`-1.68px`)| `font-display` / `font-mono`| Stadium live dashboard big counters, pricing hero |
| `text-6xl` | `3.75rem` | `60px` | `60px` (`1.00`) | `-0.04em` (`-2.4px`) | `font-display` | Festival hero splash headline (Genesis Fest Sasaram) |

### 4.3 Typography Weights & Leading Matrix
```css
/* Font Weights */
--font-weight-regular: 400;
--font-weight-medium: 500;
--font-weight-semibold: 600;
--font-weight-bold: 700;
--font-weight-extrabold: 800;

/* Line Height Multipliers */
--leading-none: 1.0;
--leading-tight: 1.15;
--leading-snug: 1.33;
--leading-normal: 1.50;
--leading-relaxed: 1.625;
```

---

## 🪟 5. Layer 4: Glassmorphism, Elevation & Surface Tokens

### 5.1 Tick8’s Signature Glass Surfaces
Tick8’s avoids opaque corporate cards. Instead, all card and dialog surfaces use **Dark Glassmorphism** layered directly over the Obsidian Base (`#090D16`), backed by hardware-accelerated CSS backdrop filters.

```
+-----------------------------------------------------------------------------------------------+
| TICK8'S SIGNATURE GLASS SURFACE RECIPES                                                       |
+-----------------------------------------------------------------------------------------------+
| 1. Default Card Glass (Event cards, ticket tier rows, promoter metrics):                      |
|    background: rgba(18, 26, 43, 0.75);                                                       |
|    backdrop-filter: blur(16px);                                                               |
|    -webkit-backdrop-filter: blur(16px);                                                       |
|    border: 1px solid rgba(255, 255, 255, 0.08);                                              |
|                                                                                               |
| 2. Elevated / Modal Glass (Checkout drawers, NOC uploaders, confirmation modals):             |
|    background: rgba(27, 38, 59, 0.85);                                                       |
|    backdrop-filter: blur(24px);                                                               |
|    -webkit-backdrop-filter: blur(24px);                                                       |
|    border: 1px solid rgba(0, 255, 163, 0.20);                                                |
|    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.60);                                              |
|                                                                                               |
| 3. Interactive Glass - Hover State (Active ticket card hover, clickable festival cards):     |
|    background: rgba(34, 49, 78, 0.85);                                                       |
|    backdrop-filter: blur(20px);                                                               |
|    border: 1px solid rgba(0, 255, 163, 0.40);                                                |
|    box-shadow: 0 0 20px rgba(0, 255, 163, 0.25);                                             |
|                                                                                               |
| 4. Sunken / Inset Glass (QR code viewports, terminal command boxes, ticket barcode beds):     |
|    background: rgba(9, 13, 22, 0.80);                                                        |
|    backdrop-filter: blur(12px);                                                               |
|    border: 1px solid rgba(255, 255, 255, 0.04);                                              |
|    box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.50);                                          |
+-----------------------------------------------------------------------------------------------+
```

### 5.2 Elevation & Shadow Token Hierarchy

| Elevation Level | Token Name | Ambient Shadow Formula | Key Shadow Formula | Colored Glow Accent |
| :--- | :--- | :--- | :--- | :--- |
| **Level 0 (Flat)** | `elevation-0` | `none` | `none` | `none` |
| **Level 1 (Card)** | `elevation-1` | `0 2px 8px rgba(0, 0, 0, 0.35)` | `0 1px 2px rgba(0, 0, 0, 0.20)` | `none` |
| **Level 2 (Hover)**| `elevation-2` | `0 8px 24px rgba(0, 0, 0, 0.50)` | `0 2px 6px rgba(0, 0, 0, 0.30)` | `0 0 16px rgba(0, 255, 163, 0.20)` |
| **Level 3 (Modal)**| `elevation-3` | `0 16px 48px rgba(0, 0, 0, 0.65)` | `0 4px 12px rgba(0, 0, 0, 0.40)` | `0 0 28px rgba(0, 255, 163, 0.30)` |
| **Level 4 (Strobe)**| `elevation-4` | `0 24px 64px rgba(0, 0, 0, 0.80)` | `0 8px 24px rgba(0, 0, 0, 0.50)` | `0 0 45px rgba(0, 255, 163, 0.60)` |

### 5.3 Z-Index Layer Architecture
Strict tokenized z-index scale to prevent stacking bugs across floating modals, sticky bottom docks, and scanner viewfinders.

```css
--z-base: 0;              /* Normal page flow, grid items */
--z-card-elevated: 10;    /* Hovered cards, floating chip badges */
--z-sticky-nav: 100;      /* Sticky header bar, mobile bottom bar */
--z-dropdown: 200;        /* District selector dropdown, filter menus */
--z-drawer: 300;          /* Promoter cash settlement drawer, attendee sheet */
--z-modal-backdrop: 400;  /* Backdrop blur layer behind dialogs */
--z-modal: 500;           /* Checkout modal, QR pass enlargement */
--z-popover: 600;         /* Tooltips, context info popups */
--z-toast: 700;           /* Offline warning toast, push notification alerts */
--z-bouncer-alert: 9999;  /* Full-screen scanner validation strobe (MUST COVER EVERYTHING) */
```

---

## 🎟️ 6. Layer 5: Chamfered Ticket Geometry & Border Silhouettes

### 6.1 The Physical Chamfer Silhouette
Tick8’s rejects generic rounded corners (`rounded-xl` / `rounded-2xl`). Instead, all tickets, category tiles, QR frames, and primary conversion buttons feature **45° Chamfered Edges** that echo physical printed ticket stubs and Tyvek event wristbands.

```
       (0,0)                               (100% - 12px, 0)
         ┌───────────────────────────────────────┐
         │                                        \  <--- 45° Angle Cut (12px)
         │                                         \
         │                                          └ (100%, 12px)
         │                                          │
         │                                          │
         │                                          │
         └──────────────────────────────────────────┘
       (0, 100%)                                   (100%, 100%)
```

### 6.2 Mathematical Chamfer Formulas & Clip Paths

#### Recipe A: Standard Single Chamfer (Top-Right 12px Cut)
Used for: Primary conversion CTA buttons (`[BOOK PASSES NOW]`), event card headers, category vibe badges.
```css
/* 12px 45-degree cut on Top-Right corner */
clip-path: polygon(
  0% 0%, 
  calc(100% - 12px) 0%, 
  100% 12px, 
  100% 100%, 
  0% 100%
);
```

#### Recipe B: Symmetrical Diagonal Dual-Chamfer (Top-Right & Bottom-Left 14px Cut)
Used for: VIP Pass cards, digital pass wallet cards (`/tickets/[id]`), promoter POS vouchers.
```css
/* 14px 45-degree cuts on Top-Right AND Bottom-Left */
clip-path: polygon(
  0% 0%, 
  calc(100% - 14px) 0%, 
  100% 14px, 
  100% 100%, 
  14px 100%, 
  0% calc(100% - 14px)
);
```

#### Recipe C: Quad-Corner Chamfer Badge (8px Cut on All 4 Corners)
Used for: Gate scanner status badges, live ticket odometers, TOTP countdown containers.
```css
/* 8px 45-degree cuts on all 4 corners */
clip-path: polygon(
  8px 0%, 
  calc(100% - 8px) 0%, 
  100% 8px, 
  100% calc(100% - 8px), 
  calc(100% - 8px) 100%, 
  8px 100%, 
  0% calc(100% - 8px), 
  0% 8px
);
```

### 6.3 Dual-Notch Ticket Stub (Physical Perforation Notch)
For the digital ticket pass in the consumer wallet and promoter POS printed stubs, Tick8’s renders semi-circular tear notches simulating physical ticket perforation.

```
  ┌─────────────────────────────────────────────────────────────┐
  │  TICK8'S DIGITAL PASS — VIP SQUAD ENTRY                     │
  │  GENESIS FEST 2026 • SASARAM SPORTS STADIUM                 │
  (                                                             )  <-- Semi-circular Notch (16px)
  │  - - - - - - - - - - PERFORATION LINE - - - - - - - - - - - │
  │  [CRYPTOGRAPHIC QR VIEWPORT]             PASS ID: #SAS-8941 │
  └─────────────────────────────────────────────────────────────┘
```

#### CSS Mask-Image Recipe (Independent of Dimensions):
```css
/* CSS Radial Gradient Mask for Ticket Perforation Notches at 75% height */
mask-image: radial-gradient(circle 12px at 0% 75%, transparent 12px, black 13px),
            radial-gradient(circle 12px at 100% 75%, transparent 12px, black 13px);
mask-composite: intersect;
-webkit-mask-composite: source-in;
```

#### SVG Vector Path Recipe (For 360px wide Mobile Ticket Stub):
```xml
<svg width="360" height="520" viewBox="0 0 360 520" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="
    M 0 0 
    H 348 
    L 360 12 
    V 380 
    A 14 14 0 0 0 360 408 
    V 520 
    H 0 
    V 408 
    A 14 14 0 0 0 0 380 
    Z" 
    fill="rgba(18, 26, 43, 0.75)" 
    stroke="rgba(0, 255, 163, 0.25)" 
    stroke-width="1.5"
  />
  <!-- Dashed Perforation Line -->
  <line x1="16" y1="394" x2="344" y2="394" stroke="rgba(255, 255, 255, 0.15)" stroke-width="1" stroke-dasharray="6 6" />
</svg>
```

### 6.4 Border Rendering on Chamfered Elements
> [!CAUTION]
> **The Chamfered Border Trap**: Applying a standard CSS `border: 1px solid #00FFA3` to a container with `clip-path` causes the border to be cropped away along the cut angle.

To ensure borders follow the 45° chamfer cleanly across Next.js and Flutter:

#### Technique 1: Pseudo-Element Underlay (Pure CSS, High Performance)
```css
.chamfer-bordered {
  position: relative;
  background: rgba(18, 26, 43, 0.75);
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
}

.chamfer-bordered::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px; /* Desired Border Width */
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(0, 255, 163, 0.35));
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
          mask-composite: exclude;
  pointer-events: none;
}
```

#### Technique 2: SVG Vector Stroke Overlay (React / Next.js)
```tsx
export function ChamferBorderOverlay({ stroke = "rgba(0, 255, 163, 0.3)" }: { stroke?: string }) {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
      <polygon 
        points="1,1 calc(100% - 13px),1 calc(100% - 1px),13 calc(100% - 1px),calc(100% - 1px) 1,calc(100% - 1px)"
        fill="none" 
        stroke={stroke} 
        strokeWidth="1.5"
      />
    </svg>
  );
}
```

---

## 📐 7. Layer 6: Spatial Scale, Grid & Ergonomic Tap Targets

### 7.1 The 4px / 8px Base Spatial Scale
Tick8’s strictly adheres to an 8-point spatial system with 4-point half-steps for micro-alignments.

| Token Name | Rem Value | Pixel Value | Typical Spatial Role |
| :--- | :--- | :--- | :--- |
| `space-0.5` | `0.125rem` | `2px` | Micro-hairline borders, icon offset adjustments |
| `space-1` | `0.25rem` | `4px` | Pill badge internal padding, status dot margin |
| `space-1.5` | `0.375rem` | `6px` | Compact tag padding, form hint spacing |
| `space-2` | `0.5rem` | `8px` | Icon-to-text gap, compact list padding |
| `space-3` | `0.75rem` | `12px` | Standard button vertical padding, input padding |
| `space-4` | `1.0rem` | `16px` | Card internal padding (mobile), horizontal gutters |
| `space-5` | `1.25rem` | `20px` | Card internal padding (tablet/desktop) |
| `space-6` | `1.5rem` | `24px` | Modal dialog padding, section stack gap |
| `space-8` | `2.0rem` | `32px` | Grid column gap, container margin |
| `space-10` | `2.5rem` | `40px` | Section vertical rhythm, header height offset |
| `space-12` | `3.0rem` | `48px` | **The Bouncer Touch Minimum**: Standard touch target box |
| `space-14` | `3.5rem` | `56px` | **Optimal Bouncer POS Target**: Gate scan button, POS keypad key |
| `space-16` | `4.0rem` | `64px` | Hero bottom spacing, major section separator |
| `space-20` | `5.0rem` | `80px` | Desktop hero banner padding |
| `space-24` | `6.0rem` | `96px` | Major page section vertical separation |
| `space-32` | `8.0rem` | `128px`| Page bottom clearance for floating action bar |

### 7.2 The Bouncer 48px Ergonomic Invariant
> [!IMPORTANT]
> **Field Ergonomics Rule for Tier-2/3 Venues**:
> In crowded, high-humidity outdoor gates at Tier-2 stadiums, bouncers and campus promoters operate smartphones one-handed while checking bags or crowd surges.
> 
> **The Hard Invariant**:
> Every interactive element (numpad keys, checkout buttons, scanner flash toggle, pass filters) MUST feature a physical touch boundary of at least:
> $$\text{Touch Target Bounding Box} \ge 48\text{px} \times 48\text{px}$$
> For gate scanner primary verification actions, the target size is standardized to **$56\text{px} \times 56\text{px}$**.
> 
> Even if the visual text or icon is only 20px, the clickable container must use `min-h-[48px] min-w-[48px] flex items-center justify-center`.

### 7.3 Breakpoint System & Safe Area Insets

| Breakpoint | Token | Minimum Width | Target Device Class in Bharat Ecosystem |
| :--- | :--- | :--- | :--- |
| **Micro** | `xs` | `320px` | Budget student Android phones (JioPhone Next, Redmi A-series) |
| **Mobile** | `sm` | `375px` | Standard Indian smartphone portrait (Redmi Note, Realme, Samsung M-series) |
| **Tablet** | `md` | `768px` | Organizer gate tablet, Promoter POS horizontal counter |
| **Laptop** | `lg` | `1024px` | College festival NOC workstation, organizer desk laptop |
| **Desktop**| `xl` | `1280px` | Multi-monitor command center, festival operations room |
| **Ultra** | `2xl`| `1536px` | Stadium NOC master projection display |

#### Mobile Safe-Area Inset Tokens:
```css
/* Inset Tokens for PWA and Mobile Viewports */
--safe-area-top: env(safe-area-inset-top, 0px);
--safe-area-bottom: env(safe-area-inset-bottom, 0px);
--safe-area-left: env(safe-area-inset-left, 0px);
--safe-area-right: env(safe-area-inset-right, 0px);

/* Minimum padding for mobile floating checkout bars */
padding-bottom: max(16px, env(safe-area-inset-bottom, 16px));
```

---

## ⚡ 8. Layer 7: Motion, Transition & Spring Dynamics

### 8.1 Spring Physics Constants (Framer Motion & Flutter)
Tick8’s avoids linear transitions. All animated entrances, card expansions, and dialog appearances use **physics-based spring dynamics** via Framer Motion / `transitions.dev`.

| Spring Profile | Stiffness ($k$) | Damping ($d$) | Mass ($m$) | Perceived Feel & Usage Context |
| :--- | :--- | :--- | :--- | :--- |
| **`spring-snappy`** | `400` | `28` | `0.8` | **Snappy Micro**: Button click feedback, toggle switches, filter chips |
| **`spring-smooth`** | `260` | `22` | `1.0` | **Smooth Flow**: Tab indicator slide, drawer slide-in, accordion unfold |
| **`spring-heavy`** | `180` | `24` | `1.2` | **Heavy Modal**: Checkout modal entrance, digital ticket pass pop-up |
| **`spring-strobe`** | `500` | `14` | `0.5` | **Bouncer Shockwave**: Gate scan validation stamp slam, error shake |

### 8.2 The 60ms Stagger Invariant
When loading lists of ticket tiers, festival event cards, or attendee rows:
- Every consecutive child element must enter with a progressive **60ms stagger delay**.
- Prevents visual cognitive overload and guides the student's eye smoothly through the lineup.

```typescript
export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06, // Strict 60ms stagger invariant
      delayChildren: 0.04,
    },
  },
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 25 }
  },
};
```

### 8.3 Duration & Easing Scale (CSS Fallbacks)
```css
/* Duration Tokens */
--duration-instant: 100ms;  /* Micro-tap reactions */
--duration-fast: 150ms;     /* Hover transitions, gate strobe flash */
--duration-normal: 250ms;   /* Dropdown unfold, drawer open */
--duration-slow: 400ms;     /* Page cross-fade transitions */

/* Hardware Accelerated Easing Curves */
--ease-out-cyber: cubic-bezier(0.16, 1, 0.3, 1);  /* Fast out, organic deceleration */
--ease-in-cyber: cubic-bezier(0.7, 0, 0.84, 0);    /* Acceleration exit */
--ease-in-out-cyber: cubic-bezier(0.65, 0, 0.35, 1);/* Symmetric transform */
```

### 8.4 Reduced-Motion Accessibility Protocol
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

## 💻 9. Concrete Cross-Platform Implementation Code Blocks

### 9.1 Tailwind CSS v4 Theme Configuration (`globals.css`)
Compatible with modern Tailwind CSS v4 `@import "tailwindcss";` and `@theme` directives.

```css
@import "tailwindcss";

@theme {
  /* ==========================================================================
     TICK8'S PRIMITIVE & SEMANTIC COLOR PALETTE
     ========================================================================== */
  --color-obsidian-950: #090D16;
  --color-obsidian-900: #121A2B;
  --color-obsidian-850: #1B263B;
  --color-obsidian-800: #22314E;
  --color-obsidian-750: #263756;
  --color-obsidian-700: #2D3E5F;
  --color-obsidian-600: #3B4E73;

  --color-mint-300: #66FFC2;
  --color-mint-400: #33FFB5;
  --color-mint-500: #00FFA3;
  --color-mint-600: #00E08F;
  --color-mint-700: #00B372;
  --color-mint-800: #008052;
  --color-mint-900: #004D31;

  --color-crimson-400: #FF5C85;
  --color-crimson-500: #FF3366;
  --color-crimson-600: #E02656;

  --color-amber-400: #FFC733;
  --color-amber-500: #FFB800;
  --color-amber-600: #D99B00;

  --color-blue-400: #33B5FF;
  --color-blue-500: #00A3FF;
  --color-blue-600: #0084CC;

  --color-slate-50: #F0F4F8;
  --color-slate-200: #CBD5E1;
  --color-slate-300: #8B9BB4;
  --color-slate-500: #4A5568;
  --color-slate-700: #2D3748;

  /* Semantic Aliases */
  --color-bg-canvas: var(--color-obsidian-950);
  --color-primary: var(--color-mint-500);
  --color-primary-hover: var(--color-mint-600);
  --color-primary-active: var(--color-mint-700);

  /* ==========================================================================
     TYPOGRAPHY FAMILIES
     ========================================================================== */
  --font-display: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;

  /* ==========================================================================
     SPATIAL & TOUCH TARGET TOKENS
     ========================================================================== */
  --spacing-touch-bouncer: 48px;
  --spacing-touch-optimal: 56px;

  /* ==========================================================================
     ELEVATION & GLOW SHADOWS
     ========================================================================== */
  --shadow-glass-sm: 0 2px 8px rgba(0, 0, 0, 0.35);
  --shadow-glass-md: 0 8px 24px rgba(0, 0, 0, 0.50);
  --shadow-glass-lg: 0 16px 48px rgba(0, 0, 0, 0.65);
  --shadow-mint-glow: 0 0 20px rgba(0, 255, 163, 0.35);
  --shadow-mint-glow-lg: 0 0 35px rgba(0, 255, 163, 0.55);
  --shadow-crimson-glow: 0 0 25px rgba(255, 51, 102, 0.45);
  --shadow-amber-glow: 0 0 25px rgba(255, 184, 0, 0.45);
}

/* ==========================================================================
   TICK8'S CORE UTILITY CLASSES
   ========================================================================== */
@layer utilities {
  /* Tabular Numerics for Prices and Countdown Timers */
  .font-tabular-nums {
    font-feature-settings: "tnum" on, "zero" on;
    font-variant-numeric: tabular-nums slashed-zero;
  }

  /* Default Glass Surface */
  .surface-glass-default {
    background-color: rgba(18, 26, 43, 0.75);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  /* Elevated Modal Glass */
  .surface-glass-elevated {
    background-color: rgba(27, 38, 59, 0.85);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(0, 255, 163, 0.20);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.60);
  }

  /* 45° Chamfer Geometries */
  .chamfer-tr-12 {
    clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
  }

  .chamfer-diagonal-14 {
    clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
  }

  .chamfer-quad-8 {
    clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px);
  }

  /* Strict Bouncer Touch Target */
  .touch-target-bouncer {
    min-width: 48px;
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .touch-target-pos {
    min-width: 56px;
    min-height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
```

---

### 9.2 TypeScript Token Schema (`packages/ui/src/tokens.ts`)
Strongly-typed TypeScript token definitions exported for full autocomplete and type safety across all frontend apps.

```typescript
/**
 * 🏛️ Tick8’s™ Master Design Token Schema
 * Single Source of Truth (SSOT) across all Next.js and PWA monorepo apps.
 */

export const PRIMITIVE_COLORS = {
  obsidian: {
    950: "#090D16", // Base Void Canvas
    900: "#121A2B", // Card Glass Base
    850: "#1B263B", // Surface Elevated
    800: "#22314E", // Surface Hover
    750: "#263756", // Surface Active
    700: "#2D3E5F", // Structural Frame
    600: "#3B4E73", // High-Contrast Divider
  },
  mint: {
    300: "#66FFC2",
    400: "#33FFB5",
    500: "#00FFA3", // Primary Mint
    600: "#00E08F", // Hover Mint
    700: "#00B372", // Active Mint
    800: "#008052",
    900: "#004D31",
  },
  crimson: {
    400: "#FF5C85",
    500: "#FF3366", // Danger / Duplicate
    600: "#E02656",
  },
  amber: {
    400: "#FFC733",
    500: "#FFB800", // Warning / 15-min Hold
    600: "#D99B00",
  },
  blue: {
    400: "#33B5FF",
    500: "#00A3FF", // Info / Verification
    600: "#0084CC",
  },
  slate: {
    50: "#F0F4F8",  // Ghost White (Primary Text)
    200: "#CBD5E1", // Secondary Text
    300: "#8B9BB4", // Muted Slate
    500: "#4A5568", // Subtle / Inactive
    700: "#2D3748", // Disabled Surface Fill
  },
} as const;

export const SEMANTIC_TOKENS = {
  background: {
    canvas: PRIMITIVE_COLORS.obsidian[950],
    subtle: PRIMITIVE_COLORS.obsidian[900],
    overlay: "rgba(9, 13, 22, 0.85)",
  },
  surface: {
    glassDefault: "rgba(18, 26, 43, 0.75)",
    glassElevated: "rgba(27, 38, 59, 0.85)",
    glassSunken: "rgba(9, 13, 22, 0.80)",
    interactive: PRIMITIVE_COLORS.obsidian[850],
    hover: PRIMITIVE_COLORS.obsidian[800],
    active: PRIMITIVE_COLORS.obsidian[750],
    disabled: PRIMITIVE_COLORS.slate[700],
  },
  border: {
    subtle: "rgba(255, 255, 255, 0.08)",
    default: "rgba(255, 255, 255, 0.16)",
    hover: "rgba(255, 255, 255, 0.28)",
    focus: PRIMITIVE_COLORS.mint[500],
    mintGlow: "rgba(0, 255, 163, 0.40)",
    danger: "rgba(255, 51, 102, 0.40)",
    warning: "rgba(255, 184, 0, 0.40)",
  },
  text: {
    primary: PRIMITIVE_COLORS.slate[50],
    secondary: PRIMITIVE_COLORS.slate[200],
    muted: PRIMITIVE_COLORS.slate[300],
    subtle: PRIMITIVE_COLORS.slate[500],
    accent: PRIMITIVE_COLORS.mint[500],
    inverse: PRIMITIVE_COLORS.obsidian[950], // Strictly on mint buttons
    disabled: PRIMITIVE_COLORS.slate[500],
  },
  status: {
    valid: PRIMITIVE_COLORS.mint[500],
    duplicate: PRIMITIVE_COLORS.crimson[500],
    hold: PRIMITIVE_COLORS.amber[500],
    info: PRIMITIVE_COLORS.blue[500],
  },
} as const;

export const TYPOGRAPHY_SCALE = {
  "2xs": { size: "0.625rem", px: 10, lineHeight: "14px", letterSpacing: "+0.02em" },
  xs:    { size: "0.75rem",  px: 12, lineHeight: "16px", letterSpacing: "+0.01em" },
  sm:    { size: "0.875rem", px: 14, lineHeight: "20px", letterSpacing: "0em" },
  base:  { size: "1.0rem",   px: 16, lineHeight: "24px", letterSpacing: "0em" },
  lg:    { size: "1.125rem", px: 18, lineHeight: "28px", letterSpacing: "-0.01em" },
  xl:    { size: "1.25rem",  px: 20, lineHeight: "28px", letterSpacing: "-0.015em" },
  "2xl": { size: "1.5rem",   px: 24, lineHeight: "32px", letterSpacing: "-0.02em" },
  "3xl": { size: "1.875rem", px: 30, lineHeight: "36px", letterSpacing: "-0.025em" },
  "4xl": { size: "2.25rem",  px: 36, lineHeight: "40px", letterSpacing: "-0.03em" },
  "5xl": { size: "3.0rem",   px: 48, lineHeight: "48px", letterSpacing: "-0.035em" },
  "6xl": { size: "3.75rem",  px: 60, lineHeight: "60px", letterSpacing: "-0.04em" },
} as const;

export const SPRING_TRANSITIONS = {
  snappy: { type: "spring", stiffness: 400, damping: 28, mass: 0.8 },
  smooth: { type: "spring", stiffness: 260, damping: 22, mass: 1.0 },
  heavy:  { type: "spring", stiffness: 180, damping: 24, mass: 1.2 },
  strobe: { type: "spring", stiffness: 500, damping: 14, mass: 0.5 },
} as const;

export const CHAMFER_PRESETS = {
  singleTopRight12: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)",
  diagonalDual14:   "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
  quadBadge8:       "polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)",
} as const;

export const ERGONOMICS = {
  minTouchTargetPx: 48,
  optimalPosTouchTargetPx: 56,
  staggerIntervalMs: 60,
} as const;

// Types
export type PrimitiveColorKey = keyof typeof PRIMITIVE_COLORS;
export type TypographyStep = keyof typeof TYPOGRAPHY_SCALE;
export type ChamferPreset = keyof typeof CHAMFER_PRESETS;
```

---

### 9.3 Flutter Theme Engine (`apps/mobile-scanner/lib/theme/app_theme.dart`)
Full production Dart implementation for the offline Flutter gate scanner app (`apps/mobile-scanner`), including custom chamfered vector borders and haptic triggers.

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// 🏛️ Tick8’s™ Mobile Scanner Theme Engine
/// Implements the Cyber-Hyperlocal design token specification for Flutter 3.29.
class Tick8sColors {
  // Obsidian Bases
  static const Color obsidian950 = Color(0xFF090D16);
  static const Color obsidian900 = Color(0xFF121A2B);
  static const Color obsidian850 = Color(0xFF1B263B);
  static const Color obsidian800 = Color(0xFF22314E);
  static const Color obsidian750 = Color(0xFF263756);
  static const Color obsidian700 = Color(0xFF2D3E5F);

  // Electric Mint
  static const Color mint300 = Color(0xFF66FFC2);
  static const Color mint400 = Color(0xFF33FFB5);
  static const Color mint500 = Color(0xFF00FFA3);
  static const Color mint600 = Color(0xFF00E08F);
  static const Color mint700 = Color(0xFF00B372);

  // Status & Scanner Strobe
  static const Color crimson500 = Color(0xFFFF3366);
  static const Color crimson400 = Color(0xFFFF5C85);
  static const Color amber500 = Color(0xFFFFB800);
  static const Color amber400 = Color(0xFFFFC733);
  static const Color blue500 = Color(0xFF00A3FF);
  static const Color blue400 = Color(0xFF33B5FF);

  // Neutrals
  static const Color slate50 = Color(0xFFF0F4F8);
  static const Color slate200 = Color(0xFFCBD5E1);
  static const Color slate300 = Color(0xFF8B9BB4);
  static const Color slate500 = Color(0xFF4A5568);
  static const Color slate700 = Color(0xFF2D3748);

  // Borders
  static const Color borderSubtle = Color(0x14FFFFFF); // rgba(255, 255, 255, 0.08)
  static const Color borderDefault = Color(0x28FFFFFF); // rgba(255, 255, 255, 0.16)
  static const Color borderMintGlow = Color(0x6600FFA3); // rgba(0, 255, 163, 0.40)
}

/// Custom 45-Degree Chamfer Border for Flutter Widgets
class ChamferBorder extends OutlinedBorder {
  final double cutSize;
  final bool cutTopRight;
  final bool cutBottomLeft;

  const ChamferBorder({
    this.cutSize = 12.0,
    this.cutTopRight = true,
    this.cutBottomLeft = false,
    BorderSide side = const BorderSide(color: Tick8sColors.borderMintGlow, width: 1.5),
  }) : super(side: side);

  @override
  ShapeBorder scale(double t) => ChamferBorder(
    cutSize: cutSize * t,
    cutTopRight: cutTopRight,
    cutBottomLeft: cutBottomLeft,
    side: side.scale(t),
  );

  @override
  Path getOuterPath(Rect rect, {TextDirection? textDirection}) {
    final Path path = Path();
    path.moveTo(rect.left, rect.top);

    // Top Right Corner
    if (cutTopRight) {
      path.lineTo(rect.right - cutSize, rect.top);
      path.lineTo(rect.right, rect.top + cutSize);
    } else {
      path.lineTo(rect.right, rect.top);
    }

    // Bottom Right Corner
    path.lineTo(rect.right, rect.bottom);

    // Bottom Left Corner
    if (cutBottomLeft) {
      path.lineTo(rect.left + cutSize, rect.bottom);
      path.lineTo(rect.left, rect.bottom - cutSize);
    } else {
      path.lineTo(rect.left, rect.bottom);
    }

    path.close();
    return path;
  }

  @override
  Path getInnerPath(Rect rect, {TextDirection? textDirection}) {
    return getOuterPath(rect.deflate(side.width), textDirection: textDirection);
  }

  @override
  void paint(Canvas canvas, Rect rect, {TextDirection? textDirection}) {
    if (side.style == BorderStyle.none) return;
    final Paint paint = side.toPaint();
    final Path path = getOuterPath(rect, textDirection: textDirection);
    canvas.drawPath(path, paint);
  }

  @override
  ChamferBorder copyWith({BorderSide? side, double? cutSize, bool? cutTopRight, bool? cutBottomLeft}) {
    return ChamferBorder(
      cutSize: cutSize ?? this.cutSize,
      cutTopRight: cutTopRight ?? this.cutTopRight,
      cutBottomLeft: cutBottomLeft ?? this.cutBottomLeft,
      side: side ?? this.side,
    );
  }
}

/// The Master Flutter Theme Data
class Tick8sTheme {
  static ThemeData get darkTheme {
    return ThemeData(
      brightness: Brightness.dark,
      scaffoldBackgroundColor: Tick8sColors.obsidian950,
      primaryColor: Tick8sColors.mint500,
      fontFamily: 'Inter',
      colorScheme: const ColorScheme.dark(
        primary: Tick8sColors.mint500,
        surface: Tick8sColors.obsidian900,
        error: Tick8sColors.crimson500,
        onPrimary: Tick8sColors.obsidian950, // Inverse text on mint
        onSurface: Tick8sColors.slate50,
        onError: Tick8sColors.slate50,
      ),
      textTheme: const TextTheme(
        headlineLarge: TextStyle(
          fontFamily: 'PlusJakartaSans',
          fontSize: 36,
          fontWeight: FontWeight.w800,
          color: Tick8sColors.slate50,
          letterSpacing: -1.0,
        ),
        headlineMedium: TextStyle(
          fontFamily: 'PlusJakartaSans',
          fontSize: 24,
          fontWeight: FontWeight.w700,
          color: Tick8sColors.slate50,
          letterSpacing: -0.5,
        ),
        titleLarge: TextStyle(
          fontFamily: 'JetBrainsMono',
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: Tick8sColors.mint500,
        ),
        bodyLarge: TextStyle(
          fontFamily: 'Inter',
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: Tick8sColors.slate200,
        ),
        bodySmall: TextStyle(
          fontFamily: 'Inter',
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: Tick8sColors.slate300,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: Tick8sColors.mint500,
          foregroundColor: Tick8sColors.obsidian950,
          minimumSize: const Size(48, 48), // Strict Bouncer Invariant
          shape: const ChamferBorder(cutSize: 12.0),
          textStyle: const TextStyle(
            fontFamily: 'PlusJakartaSans',
            fontSize: 16,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
    );
  }

  /// Ergonomic Gate Feedback Strobe Trigger
  static void triggerScanFeedback({required bool isValid}) {
    if (isValid) {
      HapticFeedback.heavyImpact();
      SystemSound.play(SystemSoundType.click);
    } else {
      HapticFeedback.vibrate();
      HapticFeedback.vibrate();
    }
  }
}
```

---

## ♿ 10. WCAG 2.1 AA/AAA Contrast & Accessibility Audit Matrix

### 10.1 Mathematical Contrast Calculation Formulation
According to the W3C WCAG 2.1 specification:
1. Relative Luminance ($L$) is computed from linear sRGB coefficients:
   $$c = \frac{C_{\text{sRGB}}}{255}$$
   $$C_{\text{linear}} = \begin{cases} \frac{c}{12.92} & c \le 0.04045 \\ \left(\frac{c + 0.055}{1.055}\right)^{2.4} & c > 0.04045 \end{cases}$$
   $$L = 0.2126 \times R_{\text{linear}} + 0.7152 \times G_{\text{linear}} + 0.0722 \times B_{\text{linear}}$$
2. Contrast Ratio ($CR$) between lighter color ($L_1$) and darker color ($L_2$):
   $$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

### 10.2 Empirical Contrast Audit Table

All tests performed empirically against Tick8’s Base Canvas (`#090D16`, $L = 0.00404$) and Card Glass Base (`#121A2B`, $L = 0.01042$):

| Foreground Element | Foreground Hex | FG Luminance ($L_1$) | Background Surface | BG Luminance ($L_2$) | Exact Contrast Ratio | WCAG 2.1 AA Normal ($>4.5:1$) | WCAG 2.1 AAA Normal ($>7:1$) | Compliance Assessment & Usage Directives |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Ghost White** | `#F0F4F8` | `0.90004` | Base Void (`#090D16`) | `0.00404` | **17.58 : 1** | ✅ PASS | ✅ PASS | **Full AAA**: Primary headlines, event names, tier labels |
| **Ghost White** | `#F0F4F8` | `0.90004` | Card Glass (`#121A2B`)| `0.01042` | **15.72 : 1** | ✅ PASS | ✅ PASS | **Full AAA**: Event cards, modal dialogs, drawer titles |
| **Primary Mint** | `#00FFA3` | `0.74164` | Base Void (`#090D16`) | `0.00404` | **14.65 : 1** | ✅ PASS | ✅ PASS | **Full AAA**: Key prices (`₹199`), active badges, ticket numbers |
| **Inverse Void** | `#090D16` | `0.00404` | Primary Mint (`#00FFA3`)| `0.74164`| **14.65 : 1** | ✅ PASS | ✅ PASS | **Full AAA**: Label text inside primary conversion buttons |
| **Hover Mint** | `#00E08F` | `0.55294` | Base Void (`#090D16`) | `0.00404` | **11.16 : 1** | ✅ PASS | ✅ PASS | **Full AAA**: Hover states on conversion CTAs |
| **Cyber Amber** | `#FFB800` | `0.55541` | Base Void (`#090D16`) | `0.00404` | **11.20 : 1** | ✅ PASS | ✅ PASS | **Full AAA**: 15-min hold countdown timer, float warnings |
| **Electric Blue** | `#00A3FF` | `0.33414` | Base Void (`#090D16`) | `0.00404` | **7.11 : 1** | ✅ PASS | ✅ PASS | **Full AAA**: BLE sync active, NOC status pills |
| **Slate Muted** | `#8B9BB4` | `0.32227` | Base Void (`#090D16`) | `0.00404` | **6.89 : 1** | ✅ PASS | ⚠️ Pass Large | **Solid AA**: Timestamps, organizer subtitles, notes |
| **Slate Muted** | `#8B9BB4` | `0.32227` | Card Glass (`#121A2B`)| `0.01042` | **6.16 : 1** | ✅ PASS | ⚠️ Pass Large | **Solid AA**: Secondary metadata inside glass cards |
| **Danger Crimson**| `#FF3366` | `0.24587` | Base Void (`#090D16`) | `0.00404` | **5.48 : 1** | ✅ PASS | ⚠️ Pass Large | **Solid AA**: Sold-out badges, duplicate QR alert text |
| **Slate Subtle** | `#4A5568` | `0.08952` | Base Void (`#090D16`) | `0.00404` | **2.58 : 1** | ❌ FAIL | ❌ FAIL | **NON-TEXT ONLY**: Strictly banned for text. Used only for inactive slider tracks. |

### 10.3 Ground Reality Ergonomic Verification

#### 1. Blazing Indian Afternoon Sun (100,000 Lux Ambient Glare)
- **Challenge**: At 1:00 PM outside a coaching institute in Kota or college gate in Gaya, ambient sunlight washes out low-contrast phone screens.
- **Tick8’s Solution**: The combination of **Electric Mint (`#00FFA3`)** with **Ghost White (`#F0F4F8`)** over deep **Obsidian Base (`#090D16`)** provides a massive **14.65:1 to 17.58:1 contrast ratio**. The optical edges remain sharp and readable even through scratched screen protectors under direct solar glare.

#### 2. Pitch-Black Stadium Night Ingress (0 Lux Darkness)
- **Challenge**: At 8:30 PM in the Sasaram Sports Stadium, flashing a full white screen to verify tickets causes acute bouncer eye-fatigue, pupil constriction, and temporary night-blindness.
- **Tick8’s Solution**: The gate scanner uses **Deep Obsidian Dark Mode** as its persistent idle state. The validation flash uses a **150ms targeted pulse of Electric Mint (`#00FFA3`)** with haptic motor confirmation. The bouncer’s night-vision remains preserved through 4 continuous hours of gate scanning.

#### 3. Non-Text UI Component Contrast (WCAG 2.1 Criterion 1.4.11)
- Active input borders (`#00FFA3`), button boundaries, and QR viewfinder target brackets maintain a contrast ratio of **$\ge 3.0:1$** against adjacent surfaces, enabling rapid alignment under adverse conditions.

---

## 📋 11. Architectural Governance & Maintenance Standard

1. **Strict Dependency Direction**:
   - Primitive Tokens $\to$ Semantic Tokens $\to$ Component Tokens.
   - Developers are strictly prohibited from referencing raw hex codes (`#00FFA3`, `#090D16`) in application components.
2. **Design Token Drift Prevention**:
   - Any proposed color addition must pass the automated contrast script (`node scripts/validate-tokens.cjs`) with a minimum of **$4.5:1$** for body text and **$3.0:1$** for UI boundaries.
3. **Parity Check Requirement**:
   - When updating a token in `ui-tokens.md`, the architect must simultaneously update:
     1. Tailwind CSS `@theme` in `apps/*/globals.css`
     2. TypeScript definitions in `packages/ui/src/tokens.ts`
     3. Flutter color definitions in `apps/mobile-scanner/lib/theme/app_theme.dart`

---

*Authored by the Principal Design Systems Architect & Lead UI/UX Engineer for Tick8’s™.*  
*Document Version: 1.0.0 (Production Release — Genesis Fest Pilot & Bharat Rollout)*  
*Last Certified: November 2026*
