# 🏛️ Tick8’s™ Master UI Component Registry & Lifecycle Catalog (`ui_registry.md`)

> **Document Status**: Living Operational Registry & Component Architecture Standard (SSOT)  
> **Classification**: Monorepo Component Directory & Interactive Primitives Lifecycle Ledger  
> **Authoring Authority**: Head of Design Systems, Principal Frontend Architect & Monorepo Component Steward  
> **Monorepo Target Applications**:
> 1. `packages/ui` (Shared Cyber-Hyperlocal Component Library)
> 2. `apps/web-consumer` (Next.js 16 + React 19 + Tailwind CSS v4)
> 3. `apps/web-organizer` (Next.js 16 + React 19 + Tailwind CSS v4)
> 4. `apps/pwa-promoter` (Next.js 16 + React 19 + Tailwind CSS v4)
> 5. `apps/mobile-scanner` (Flutter 3.29 + Dart 3.x / Web PWA Fallback)

---

## 🧭 Executive Architecture & System Navigation

Tick8’s™ is custom-engineered for Bharat’s high-velocity Tier-2 and Tier-3 event ecosystems (**Sasaram, Gaya, Patna, Kota, Dehri-on-Sone, Varanasi**). Our interfaces operate under extreme environmental constraints: blazing 100,000-lux midday summer sun, pitch-black 0-lux stadium nights, heavy bass vibrations, dusty screens, and budget Android devices.

This document serves as the **single searchable operational ledger and lifecycle index** of every UI primitive, molecule, and domain organism across the entire monorepo. It establishes zero-duplicate engineering, strict token compliance with [`ui-tokens.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/ui-tokens.md), and rigorous anti-slop visual enforcement from [`ui_rules.md`](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/ui_rules.md).

```
========================================================================================================================
                                      TICK8'S™ MASTER COMPONENT DOMAIN CLUSTERS
========================================================================================================================
 Cluster A: Primitives, Geometry & Surfaces     Cluster B: Consumer Discovery & Viral Ticketing
 ├── [CMP-01] ChamferedButton                   ├── [CMP-06] EventChamferCard
 ├── [CMP-02] GlassCard                         ├── [CMP-07] TotpQrCanvas
 ├── [CMP-03] GlowBadge                         ├── [CMP-08] CountdownOdometer
 ├── [CMP-04] TabularMetric                     ├── [CMP-09] SquadSplitSelector
 └── [CMP-05] DividerChamfer                    ├── [CMP-22] DiscoveryNavbar
                                                ├── [CMP-23] CategorySubnav
                                                ├── [CMP-24] Hero3DCoverflow
                                                ├── [CMP-25] ExploreEventsGrid (3D Icons)
                                                ├── [CMP-26] ArtistsInDistrictCarousel
                                                ├── [CMP-27] FilterChipsBar
                                                └── [CMP-28] DiscoveryFooter (App QR Card)
 ------------------------------------------------------------------------------------------------------------------------
 Cluster C: Promoter POS & Ambassador Cash      Cluster D: Organizer Command Center & Project OS
 ├── [CMP-10] PromoterQuotaDial                 ├── [CMP-14] KanbanWorkstreamColumn
 ├── [CMP-11] RapidPosNumpad                    ├── [CMP-15] ReadinessDial
 ├── [CMP-12] FloatLimitMeter                   ├── [CMP-16] NocLetterPreview
 └── [CMP-13] SettlementOtpHandsheet            └── [CMP-17] LiveIngressOdometer
 ------------------------------------------------------------------------------------------------------------------------
 Cluster E: Gate Security & Bouncer Scanner (Flutter / Web)
 ├── [CMP-18] ScannerViewfinderOverlay          ├── [CMP-20] TorchToggleFab
 ├── [CMP-19] ScanResultStrobe                  └── [CMP-21] MeshPeerStatusBadge
========================================================================================================================
```

---

## 🔒 1. Living Registry Governance & Maintenance Protocol

### 1.1 What is a "Living Registry"?
A living registry is not a passive markdown document; it is an **active operational contract** between human engineers, design system leads, and autonomous AI coding agents (**Antigravity, Gemini, Cursor, Claude Code, Codex**). Every component built in the monorepo must have a registered entry in this file before merging to `origin/master`.

### 1.2 The Lifecycle State Machine

Every component transitions through a strictly governed 5-state lifecycle:

```mermaid
stateDiagram-v2
    [*] --> PROPOSED: RFC / Interface Drafted
    PROPOSED --> IN_DEV: Branch Active & Tests Underway
    IN_DEV --> STABLE: Production Audit Passed (WCAG AAA, Tokens, Tests)
    STABLE --> REFACTOR: Anti-Slop, A11y, or Ergonomic Deficit Identified
    REFACTOR --> STABLE: Deficit Resolved & Re-audited
    STABLE --> DEPRECATED: Scheduled for Sunset
    REFACTOR --> DEPRECATED: Replaced by New Architecture
    DEPRECATED --> [*]: Purged from Monorepo
```

| Lifecycle State | Badge | Definition & Entry Criteria | Operational Rule |
| :--- | :--- | :--- | :--- |
| **`PROPOSED`** | 🟡 | Design agreed upon; TypeScript interface and variants drafted; no code written yet. | Prototyping permitted in local branches; blocked from production builds. |
| **`IN_DEV`** | 🔵 | Active implementation in branch; unit tests, Storybook stories, and visual regression in progress. | Component may be consumed behind feature flags. |
| **`STABLE`** | 🟢 | Production-ready; 100% test coverage; WCAG 2.1 AA/AAA contrast verified; $\ge 48\text{px}$ touch targets verified; zero TypeScript warnings. | Approved for unconstrained monorepo consumption. |
| **`REFACTOR`** | 🟠 | Works in production but violates anti-slop rules, lacks mobile ergonomics, causes layout shifts, or uses deprecated tokens. | Requires issue ticket; refactor prioritized in current sprint. |
| **`DEPRECATED`** | 🔴 | Slated for deletion; alternative component designated; sunset migration documented. | Emits build-time console warning; new usage strictly rejected in CI. |

### 1.3 The Registration Gate & Development Protocol
1. **The Pre-Creation Lookup**: Before writing any new `.tsx` or `.dart` component, every engineer and AI agent MUST search this file. If a component already satisfies the functional requirements, it MUST be reused. If a component needs minor extensions, add variants to the existing component rather than creating a duplicate.
2. **Atomic Registration**: When a new component is authored in `packages/ui` or an app-level `components/` directory:
   - Add the component to the [Master Component Directory Matrix](#-2-master-component-directory-matrix).
   - Write out a complete [Component Registry Card](#-3-exhaustive-component-specifications-by-category) following the canonical template.
   - Include complete TypeScript interfaces, all 4 UI states, token bindings, and edge-case failure modes.
3. **Continuous Auditing**: Every PR must verify that modified components match their registered prop interfaces and lifecycle state.

### 1.4 The AI Agent Auto-Sync Hook
When an autonomous AI agent is prompted to create or modify a UI element:
1. **Read Step**: Ingest `ui_registry.md`, `ui-tokens.md`, and `ui_rules.md`.
2. **Verify Step**: Check if a suitable component exists. If yes, import from `@tick8s/ui/<cluster>`.
3. **Write Step**: If creating a new component, immediately append its technical specification card to `ui_registry.md`.
4. **Never Output Placeholders**: AI agents are forbidden from writing `"TODO: add props"` or omitting any of the 4 UI states.

---

## 📊 2. Master Component Directory Matrix

| ID | Component Name | Category | Primary Location | Consuming Apps | Status | A11y Grade | Tokens Used |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`CMP-01`** | `ChamferedButton` | Primitives & Surface | `packages/ui/src/primitives/ChamferedButton.tsx` | All 4 Apps | `STABLE` 🟢 | WCAG AAA (14.6:1) | `--color-mint-500`, `--color-obsidian-950`, `--shadow-mint-glow` |
| **`CMP-02`** | `GlassCard` | Primitives & Surface | `packages/ui/src/primitives/GlassCard.tsx` | `web-consumer`, `web-organizer`, `pwa-promoter` | `STABLE` 🟢 | WCAG AAA (15.2:1) | `--color-surface-glass-default`, `--color-border-subtle`, `--shadow-glass-md` |
| **`CMP-03`** | `GlowBadge` | Primitives & Surface | `packages/ui/src/primitives/GlowBadge.tsx` | All 4 Apps | `STABLE` 🟢 | WCAG AAA (9.8:1) | `--color-mint-500`, `--color-crimson-500`, `--color-amber-500`, `--font-mono` |
| **`CMP-04`** | `TabularMetric` | Primitives & Surface | `packages/ui/src/primitives/TabularMetric.tsx` | All 4 Apps | `STABLE` 🟢 | WCAG AAA (16.1:1) | `--font-mono`, `font-tabular-nums`, `--color-slate-50`, `--color-mint-500` |
| **`CMP-05`** | `DividerChamfer` | Primitives & Surface | `packages/ui/src/primitives/DividerChamfer.tsx` | `web-consumer`, `pwa-promoter` | `STABLE` 🟢 | Decorative / N/A | `--color-obsidian-950`, `--color-border-subtle` |
| **`CMP-06`** | `EventChamferCard` | Consumer Discovery | `packages/ui/src/consumer/EventChamferCard.tsx` | `web-consumer`, `pwa-promoter` | `STABLE` 🟢 | WCAG AAA (12.4:1) | `--color-surface-glass-default`, `--color-mint-500`, `--font-display`, `--font-mono` |
| **`CMP-07`** | `TotpQrCanvas` | Consumer Discovery | `packages/ui/src/consumer/TotpQrCanvas.tsx` | `web-consumer`, `pwa-promoter` | `STABLE` 🟢 | WCAG AAA (High contrast) | `--color-mint-500`, `--color-obsidian-950`, `--color-obsidian-900`, `--font-mono` |
| **`CMP-08`** | `CountdownOdometer` | Consumer Discovery | `packages/ui/src/consumer/CountdownOdometer.tsx` | `web-consumer`, `web-organizer` | `STABLE` 🟢 | WCAG AAA (14.2:1) | `--font-mono`, `--color-mint-500`, `--color-amber-500`, `--color-crimson-500` |
| **`CMP-09`** | `SquadSplitSelector` | Consumer Discovery | `packages/ui/src/consumer/SquadSplitSelector.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AA (8.4:1) | `--color-surface-glass-default`, `--color-mint-500`, `--font-mono`, `--spacing-touch-bouncer` |
| **`CMP-10`** | `PromoterQuotaDial` | Promoter POS | `packages/ui/src/promoter/PromoterQuotaDial.tsx` | `pwa-promoter`, `web-organizer` | `STABLE` 🟢 | WCAG AAA (13.5:1) | `--color-mint-500`, `--color-obsidian-850`, `--font-mono`, `--font-display` |
| **`CMP-11`** | `RapidPosNumpad` | Promoter POS | `packages/ui/src/promoter/RapidPosNumpad.tsx` | `pwa-promoter` | `STABLE` 🟢 | WCAG AAA (15.0:1) | `--spacing-touch-optimal` (56px), `--color-obsidian-800`, `--color-mint-500` |
| **`CMP-12`** | `FloatLimitMeter` | Promoter POS | `packages/ui/src/promoter/FloatLimitMeter.tsx` | `pwa-promoter`, `web-organizer` | `STABLE` 🟢 | WCAG AAA (11.8:1) | `--color-mint-500`, `--color-amber-500`, `--color-crimson-500`, `--font-mono` |
| **`CMP-13`** | `SettlementOtpHandsheet`| Promoter POS | `packages/ui/src/promoter/SettlementOtpHandsheet.tsx`| `pwa-promoter`, `web-organizer` | `STABLE` 🟢 | WCAG AAA (14.2:1) | `--color-surface-glass-elevated`, `--font-mono`, `--color-mint-500`, `--shadow-glass-lg` |
| **`CMP-14`** | `KanbanWorkstreamColumn`| Organizer Command | `packages/ui/src/organizer/KanbanWorkstreamColumn.tsx`| `web-organizer` | `STABLE` 🟢 | WCAG AA (7.8:1) | `--color-obsidian-900`, `--color-border-subtle`, `--font-display`, `--color-amber-500` |
| **`CMP-15`** | `ReadinessDial` | Organizer Command | `packages/ui/src/organizer/ReadinessDial.tsx` | `web-organizer` | `STABLE` 🟢 | WCAG AAA (12.1:1) | `--color-mint-500`, `--color-amber-500`, `--color-crimson-500`, `--font-display` |
| **`CMP-16`** | `NocLetterPreview` | Organizer Command | `packages/ui/src/organizer/NocLetterPreview.tsx` | `web-organizer` | `STABLE` 🟢 | WCAG AAA (18.0:1 print) | `--color-surface-glass-default`, `--font-sans`, `--color-slate-50` |
| **`CMP-17`** | `LiveIngressOdometer` | Organizer Command | `packages/ui/src/organizer/LiveIngressOdometer.tsx` | `web-organizer` | `STABLE` 🟢 | WCAG AAA (14.6:1) | `--font-mono`, `font-tabular-nums`, `--color-mint-500`, `--color-crimson-500` |
| **`CMP-18`** | `ScannerViewfinderOverlay`| Gate Security Scanner| `packages/ui/src/scanner/ScannerViewfinderOverlay.tsx`| `mobile-scanner`, `pwa-promoter` | `STABLE` 🟢 | WCAG AAA (Sunlight 100k lux) | `--color-mint-500`, `--color-obsidian-950`, `--shadow-mint-glow` |
| **`CMP-19`** | `ScanResultStrobe` | Gate Security Scanner| `packages/ui/src/scanner/ScanResultStrobe.tsx` | `mobile-scanner`, `pwa-promoter` | `STABLE` 🟢 | WCAG AAA (Optical pop) | `--color-mint-500`, `--color-crimson-500`, `--color-amber-500`, `--color-blue-500` |
| **`CMP-20`** | `TorchToggleFab` | Gate Security Scanner| `packages/ui/src/scanner/TorchToggleFab.tsx` | `mobile-scanner` | `STABLE` 🟢 | WCAG AAA (Night 0 lux) | `--spacing-touch-optimal` (56px), `--color-obsidian-900`, `--color-mint-500` |
| **`CMP-21`** | `MeshPeerStatusBadge` | Gate Security Scanner| `packages/ui/src/scanner/MeshPeerStatusBadge.tsx` | `mobile-scanner`, `web-organizer` | `STABLE` 🟢 | WCAG AAA (10.5:1) | `--font-mono`, `--color-mint-500`, `--color-amber-500`, `--color-slate-300` |
| **`CMP-22`** | `DiscoveryNavbar` | Consumer Discovery | `packages/ui/src/consumer/DiscoveryNavbar.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AAA (14.6:1) | `--color-mint-500`, `--color-obsidian-950`, `--color-border-subtle`, `--font-display` |
| **`CMP-23`** | `CategorySubnav` | Consumer Discovery | `packages/ui/src/consumer/CategorySubnav.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AA (8.2:1) | `--color-obsidian-900`, `--color-mint-500`, `--color-slate-300`, `--font-display` |
| **`CMP-24`** | `Hero3DCoverflow` | Consumer Discovery | `packages/ui/src/consumer/Hero3DCoverflow.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AAA (Motion safe) | `--color-surface-glass-default`, `--color-mint-500`, `--shadow-mint-glow` |
| **`CMP-25`** | `ExploreEventsGrid` | Consumer Discovery | `packages/ui/src/consumer/ExploreEventsGrid.tsx` | `web-consumer` | `AWAITING_ASSETS` 🟡| WCAG AAA (12.8:1) | `--color-surface-glass-default`, `--color-mint-500`, `--color-mint-glow` (3D Assets Slot) |
| **`CMP-26`** | `ArtistsInDistrictCarousel`| Consumer Discovery | `packages/ui/src/consumer/ArtistsInDistrictCarousel.tsx`| `web-consumer` | `STABLE` 🟢 | WCAG AAA (14.2:1) | `--ring-mint`, `--color-obsidian-900`, `--color-slate-50`, `--color-mint-500` |
| **`CMP-27`** | `FilterChipsBar` | Consumer Discovery | `packages/ui/src/consumer/FilterChipsBar.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AAA (10.1:1) | `--color-obsidian-850`, `--color-mint-500`, `--font-mono`, `--spacing-touch-standard` |
| **`CMP-28`** | `DiscoveryFooter` | Consumer Discovery | `packages/ui/src/consumer/DiscoveryFooter.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AAA (15.0:1) | `--color-obsidian-950`, `--color-mint-500`, `--color-slate-300`, `--color-surface-glass-default` |
| **`CMP-29`** | `ArtistProfileView` | Consumer Discovery | `apps/web-consumer/components/artist-profile-view.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AAA | `--color-mint-500`, `--color-obsidian-950`, `--font-display`, `--font-mono` |
| **`CMP-30`** | `ArtistsDirectoryView` | Consumer Discovery | `apps/web-consumer/components/artists-directory-view.tsx` | `web-consumer` | `STABLE` 🟢 | WCAG AAA | `--color-mint-500`, `--color-obsidian-950`, `--font-display`, `--color-surface-glass-default` |

---

## 🧩 3. Exhaustive Component Specifications by Category

---

### CLUSTER A: Primitives, Geometry & Surface Elements

---

#### `[CMP-01] ChamferedButton`
- **File Path**: `packages/ui/src/primitives/ChamferedButton.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/web-organizer` | `apps/pwa-promoter` | `apps/mobile-scanner`
- **Visual Description**: Primary kinetic conversion button engineered with Tick8’s signature 12px 45° angled chamfer cuts (`clip-path`). In `primary` variant, renders a high-energy Electric Mint (`#00FFA3`) background with deep Obsidian Void (`#090D16`) bold typography. When hovered, projects a 20px cyan-mint glow halo (`--shadow-mint-glow`). On tap/press, triggers hardware-accelerated spring compression (`scale(0.98)`).
- **Props Interface & Variants**:
```typescript
import { ButtonHTMLAttributes, ReactNode } from "react";

export type ChamferButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";
export type ChamferButtonSize = "sm" | "md" | "lg" | "bouncer";
export type ChamferCutDirection = "tr" | "diagonal" | "quad" | "none";

export interface ChamferedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual hierarchy variant. Defaults to 'primary' */
  variant?: ChamferButtonVariant;
  /** Ergonomic sizing. 'bouncer' enforces 56px touch target. Defaults to 'md' (48px) */
  size?: ChamferButtonSize;
  /** Chamfer clip-path styling. Defaults to 'tr' (top-right 12px cut) */
  cutDirection?: ChamferCutDirection;
  /** Full width expansion for mobile checkout and POS CTAs */
  fullWidth?: boolean;
  /** Asynchronous loading state with spinner and disabled click events */
  isLoading?: boolean;
  /** Leading icon for directional or action reinforcement */
  leftIcon?: ReactNode;
  /** Trailing icon (e.g. chevron or arrow) */
  rightIcon?: ReactNode;
  /** Haptic trigger pattern on supported mobile devices. Defaults to true */
  haptic?: boolean;
}
```
- **The 4 UI States**:
  - **Loading**: Children opacity drops to 0; centered `#090D16` high-speed SVG spinner pulses; click events intercepted; ARIA busy set to `true`.
  - **Empty**: Disabled state; border stroke drops to `rgba(255,255,255,0.08)`; background transitions to `obsidian-850`; cursor set to `not-allowed`.
  - **Active**: Vivid `#00FFA3` surface; `#090D16` text; subtle radial gradient sheen; keyboard focus ring `2px solid #00FFA3` with 2px offset.
  - **Error**: Micro-shake animation (`x: [-2, 2, -1, 1, 0]`) lasting 250ms; border briefly flashes Neon Crimson (`#FF3366`) before returning to variant tone.
- **Token Dependencies**:
  - `var(--color-mint-500)` (`#00FFA3`) — Primary background / outline
  - `var(--color-obsidian-950)` (`#090D16`) — Text color for primary variant
  - `var(--shadow-mint-glow)` (`0 0 20px rgba(0, 255, 163, 0.35)`) — Hover glow
  - `var(--font-display)` (`"Plus Jakarta Sans"`) — Button typography
  - `var(--spacing-touch-bouncer)` (`48px`) — Minimum interactive height
  - `.chamfer-tr-12` (`polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)`)
- **Ergonomics & Accessibility (WCAG)**:
  - Bounding box strictly satisfies $\ge 48\text{px} \times 48\text{px}$ (`size="md"`) and $\ge 56\text{px}$ (`size="bouncer"`).
  - Contrast ratio: 14.65:1 (Electric Mint text/background against Obsidian Void base), surpassing WCAG 2.1 AAA (7:1).
  - Full keyboard control: Triggered on `Enter` and `Space`. Displays active outline on `:focus-visible`.
- **Edge Cases & Failure Modes**:
  - **Text Overflow**: Long Hindi/English strings are clamped with ellipsis (`truncate`) while preserving minimum 24px icon clearances.
  - **High-Glare Sunlight**: 100,000 lux outdoor visibility maintained via high spectral reflectance of `#00FFA3`.
  - **Low-End Hardware**: Uses CSS `clip-path` rather than heavy nested DOM SVGs; runs at locked 60 FPS on low-tier Mali/Adreno GPUs.

---

#### `[CMP-02] GlassCard`
- **File Path**: `packages/ui/src/primitives/GlassCard.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/web-organizer` | `apps/pwa-promoter`
- **Visual Description**: Foundation surface card representing Tick8’s dark glassmorphism. Built with semi-solid Obsidian Glass (`rgba(18, 26, 43, 0.75)` with `backdrop-blur-md`), framed by a razor-thin structural border (`1px solid rgba(255, 255, 255, 0.08)`). Can be paired with optional chamfered geometry or hover glow halos.
- **Props Interface & Variants**:
```typescript
import { HTMLAttributes, ReactNode } from "react";

export type GlassElevation = "flat" | "raised" | "overlay";
export type GlassChamfer = "none" | "tr-12" | "diagonal-14" | "quad-8";

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Visual depth and shadow profile. Defaults to 'raised' */
  elevation?: GlassElevation;
  /** Optional chamfered geometry mask. Defaults to 'none' */
  chamfer?: GlassChamfer;
  /** Enables Electric Mint exterior border glow on hover. Defaults to false */
  glowOnHover?: boolean;
  /** Configures card as an interactive surface with hover elevation and pointer cursor */
  interactive?: boolean;
  /** Disables blur filter for performance optimization on low-tier hardware */
  solidFallback?: boolean;
}
```
- **The 4 UI States**:
  - **Loading**: Skeleton pulse layer (`bg-white/5 animate-pulse`) applied across children bounds.
  - **Empty**: Renders with subdued opacity (`opacity-60`) and dashed border (`border-dashed border-white/10`).
  - **Active**: Semi-transparent obsidian glass backdrop blur; crisp white border; children fully interactive.
  - **Error**: Border highlights in Neon Crimson (`rgba(255, 51, 102, 0.40)`); ambient red underlay tint.
- **Token Dependencies**:
  - `var(--color-obsidian-900)` (`#121A2B`) — Base glass background fill
  - `var(--color-border-subtle)` (`rgba(255, 255, 255, 0.08)`) — Standard edge border
  - `var(--shadow-glass-md)` (`0 8px 24px rgba(0, 0, 0, 0.50)`) — Raised elevation shadow
  - `var(--shadow-mint-glow)` — Applied when `glowOnHover={true}`
- **Ergonomics & Accessibility (WCAG)**:
  - Contrast: 15.2:1 against inner ghost white typography (`#F0F4F8`).
  - Interactive cards feature `role="button"` or `role="region"` with `tabIndex={0}` and keyboard navigation support.
- **Edge Cases & Failure Modes**:
  - **Browser Compatibility**: Where `backdrop-filter` is unsupported or `solidFallback={true}`, automatically falls back to opaque `rgba(18, 26, 43, 0.96)`.

---

#### `[CMP-03] GlowBadge`
- **File Path**: `packages/ui/src/primitives/GlowBadge.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/web-organizer` | `apps/pwa-promoter` | `apps/mobile-scanner`
- **Visual Description**: High-intensity status pill designed to convey immediate operational state (live selling, sold out, inventory hold, verified bouncer status). Emits a controlled 12-15px exterior halo with an optional pulsating animated micro-dot.
- **Props Interface & Variants**:
```typescript
import { HTMLAttributes, ReactNode } from "react";

export type GlowBadgeStatus = "live" | "selling_fast" | "sold_out" | "hold" | "verified" | "offline";
export type GlowBadgeSize = "xs" | "sm" | "md";

export interface GlowBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Functional system status driving color and glow profile */
  status: GlowBadgeStatus;
  /** Size token. Defaults to 'sm' */
  size?: GlowBadgeSize;
  /** Whether to render a pulsating live status dot. Defaults to true for 'live' and 'selling_fast' */
  pulse?: boolean;
  /** Custom label override. Defaults to localized status text */
  label?: string;
  /** Optional icon prefix */
  icon?: ReactNode;
}
```
- **The 4 UI States**:
  - **Loading**: Neutral slate skeleton pill (`w-16 h-5 bg-white/10 animate-pulse rounded-full`).
  - **Empty**: Subdued gray pill (`bg-slate-800 text-slate-400 border-slate-700`).
  - **Active**: Vivid status tint (Mint for `live`/`verified`, Crimson for `sold_out`, Amber for `hold`/`selling_fast`).
  - **Error**: Flashing red strobe with warning icon (`#FF3366`).
- **Token Dependencies**:
  - `var(--color-mint-500)` — Live / Verified state
  - `var(--color-amber-500)` — Hold / Selling Fast state
  - `var(--color-crimson-500)` — Sold Out / Offline state
  - `var(--font-mono)` (`"JetBrains Mono"`) — Badge typography
- **Ergonomics & Accessibility (WCAG)**:
  - Text rendered in `font-mono text-xs uppercase tracking-wider font-semibold`.
  - Contrast ratio strictly exceeds 7:1 against glass canvas. Contains `aria-live="polite"` for dynamic status updates.
- **Edge Cases & Failure Modes**:
  - **Aesthetic Fatigue**: Pulsing dot uses smooth 1.5s cubic-bezier timing; never causes seizure triggers or visual distraction.

---

#### `[CMP-04] TabularMetric`
- **File Path**: `packages/ui/src/primitives/TabularMetric.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/web-organizer` | `apps/pwa-promoter` | `apps/mobile-scanner`
- **Visual Description**: Zero-layout-shift numeric display component powered by `font-mono` (`JetBrains Mono`) with explicit OpenType features (`tnum` and slashed zero `zero`). Used for financial figures (`₹499`), gate velocity (`124/min`), countdown clocks, and ticket counts.
- **Props Interface & Variants**:
```typescript
import { HTMLAttributes } from "react";

export type MetricTone = "mint" | "amber" | "crimson" | "ghost" | "muted";
export type MetricSize = "sm" | "md" | "lg" | "hero" | "stadium";
export type MetricTrend = "up" | "down" | "neutral";

export interface TabularMetricProps extends HTMLAttributes<HTMLSpanElement> {
  /** Raw numeric value or pre-formatted string */
  value: number | string;
  /** Prefix character, e.g. '₹' or '+' */
  prefix?: string;
  /** Suffix string, e.g. '/min' or 'seats left' */
  suffix?: string;
  /** Color tone binding to design system tokens. Defaults to 'ghost' (#F0F4F8) */
  tone?: MetricTone;
  /** Typographic scale. Defaults to 'md' (18px) */
  size?: MetricSize;
  /** Optional trend indicator icon */
  trend?: MetricTrend;
  /** Optional delta percentage or delta label, e.g. '+14%' */
  trendValue?: string;
}
```
- **The 4 UI States**:
  - **Loading**: Shimmer block sized exactly to tabular character width (`w-12 h-6 bg-white/10 animate-pulse`).
  - **Empty**: Tabular double-dash (`--`) preserving exact column width.
  - **Active**: High-precision crisp tabular numbers rendered with zero jitter during 100ms ticker updates.
  - **Error**: Renders with strikethrough and crimson tone indicator.
- **Token Dependencies**:
  - `var(--font-mono)` (`"JetBrains Mono"`)
  - `.font-tabular-nums` (`font-feature-settings: "tnum" on, "zero" on; font-variant-numeric: tabular-nums slashed-zero;`)
  - `var(--color-slate-50)` (`#F0F4F8`) & `var(--color-mint-500)` (`#00FFA3`)
- **Ergonomics & Accessibility (WCAG)**:
  - Contrast ratio: 16.1:1 on dark canvas.
  - ARIA: Implements `aria-label` with human-readable spoken currency (e.g. `aria-label="499 Indian Rupees"` instead of raw `₹499`).
- **Edge Cases & Failure Modes**:
  - **Layout Jitter**: Tabular numerals guarantee identical character bounding boxes for 0 through 9, eliminating horizontal layout jank during countdowns.

---

#### `[CMP-05] DividerChamfer`
- **File Path**: `packages/ui/src/primitives/DividerChamfer.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/pwa-promoter`
- **Visual Description**: Skeuomorphic digital-physical ticket tear line. Features semicircular or 45° angular punch notches on the left and right extremities, connected by a dashed perforated center stroke (`border-dashed border-white/20`).
- **Props Interface & Variants**:
```typescript
import { HTMLAttributes } from "react";

export type DividerOrientation = "horizontal" | "vertical";
export type DividerNotchShape = "chamfer" | "semicircle";
export type DividerStroke = "dashed" | "dotted" | "solid";

export interface DividerChamferProps extends HTMLAttributes<HTMLDivElement> {
  /** Orientation of the divider. Defaults to 'horizontal' */
  orientation?: DividerOrientation;
  /** Physical notch cutout depth in pixels (12, 16, or 20). Defaults to 16 */
  notchSize?: 12 | 16 | 20;
  /** Notch geometry: 45-degree chamfer or classic semicircular punch. Defaults to 'chamfer' */
  notchShape?: DividerNotchShape;
  /** Center stroke style. Defaults to 'dashed' */
  stroke?: DividerStroke;
  /** Background color of canvas behind notches for seamless cut effect. Defaults to '#090D16' */
  canvasBg?: string;
}
```
- **The 4 UI States**:
  - **Loading**: Static faint gray outline.
  - **Empty**: Standard rendered line without notch punchouts.
  - **Active**: Precision ticket perforations with matching canvas punch cutouts.
  - **Error**: N/A (structural layout primitive).
- **Token Dependencies**:
  - `var(--color-obsidian-950)` (`#090D16`) — Punch cutout fill
  - `var(--color-border-subtle)` (`rgba(255, 255, 255, 0.08)`) — Stroke border
- **Ergonomics & Accessibility (WCAG)**:
  - `role="separator"`, `aria-hidden="true"` (purely decorative visual demarcation).
- **Edge Cases & Failure Modes**:
  - **Z-Index Clipping**: Renders with absolute negative notch positioning and CSS masking to avoid interfering with ticket barcode viewports.

---

### CLUSTER B: Consumer Discovery & Viral Ticketing Components

---

#### `[CMP-06] EventChamferCard`
- **File Path**: `packages/ui/src/consumer/EventChamferCard.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/pwa-promoter`
- **Visual Description**: Hero event discovery card featuring an optimized 16:9 poster viewport with top-right 12px chamfer cut (`chamfer-tr-12`), glass surface backdrop, dynamic date badge, artist lineup tags, tabular price tag (`₹499`), and 1-click book CTA.
- **Props Interface & Variants**:
```typescript
export interface EventCardData {
  id: string;
  slug: string;
  title: string;
  district: string;
  venueName: string;
  doorTime: string;
  dateIso: string;
  posterUrl: string;
  startingPriceInr: number;
  availableTicketsCount: number;
  status: "live" | "selling_fast" | "sold_out";
  lineupArtists: string[];
}

export interface EventChamferCardProps {
  event: EventCardData;
  /** Layout orientation: vertical grid card or horizontal list strip. Defaults to 'vertical' */
  layout?: "vertical" | "horizontal_strip";
  /** Image loading priority for Above-The-Fold hero events */
  priorityPoster?: boolean;
  /** Display promoter affiliate tag if accessed via referral link */
  promoterTag?: string;
  /** Rapid checkout selection callback */
  onSelectEvent?: (eventId: string) => void;
}
```
- **The 4 UI States**:
  - **Loading**: Skeleton card with 16:9 shimmer box, placeholder date pill, and loading CTA skeleton.
  - **Empty**: Event placeholder card indicating "Event Details Coming Soon" with disabled button.
  - **Active**: Full 16:9 poster with gradient overlay, tabular price in Electric Mint, and active hover elevation.
  - **Error**: Failed image fallback with decorative SVG concert pattern and error recovery tag.
- **Token Dependencies**:
  - `var(--color-surface-glass-default)`, `var(--color-mint-500)`, `var(--font-display)`, `var(--font-mono)`
  - `.chamfer-tr-12`
- **Ergonomics & Accessibility (WCAG)**:
  - Card bounding box $\ge 280\text{px} \times 360\text{px}$. Button inside strictly $\ge 48\text{px}$.
  - Accessible link card: Wrapped in single semantic `<article>` with heading `<h3>`.
- **Edge Cases & Failure Modes**:
  - **Poster Load Fail**: Falls back instantly to an SVG procedural gradient with event category icon.

---

#### `[CMP-07] TotpQrCanvas`
- **File Path**: `packages/ui/src/consumer/TotpQrCanvas.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/pwa-promoter`
- **Visual Description**: Dynamic cryptographic canvas rendering an Ed25519-signed TOTP QR token rotating every 15 seconds. Surrounded by a synchronized circular countdown progress ring (`#00FFA3`), with student roll-number watermark across canvas center to eliminate screenshot theft.
- **Props Interface & Variants**:
```typescript
export interface TotpQrCanvasProps {
  /** Ticket unique identifier */
  ticketId: string;
  /** Pre-shared cryptographic seed or time-step token */
  seedSecret: string;
  /** Student Roll Number / ID for diagonal watermark overlay */
  attendeeWatermark: string;
  /** Rotation interval in seconds. Strict Tick8's standard: 15 */
  windowSeconds?: 15 | 30;
  /** Callback fired whenever token rotates to sync background offline cache */
  onTokenRotated?: (newToken: string) => void;
  /** Canvas viewport size in pixels. Defaults to 260 */
  size?: number;
}
```
- **The 4 UI States**:
  - **Loading**: Rotating circular ring skeleton with centered shimmer block.
  - **Empty**: Invalid ticket token placeholder with reload CTA.
  - **Active**: Razor-sharp high-contrast QR code updating smoothly every 15s with synchronized countdown ring.
  - **Error**: Clock drift error modal ("Phone Time Out of Sync") with 1-click device time sync guide.
- **Token Dependencies**:
  - `var(--color-mint-500)`, `var(--color-obsidian-950)`, `var(--color-obsidian-900)`, `var(--font-mono)`
- **Ergonomics & Accessibility (WCAG)**:
  - High contrast ratio $> 18:1$ (pure dark QR dots on bright white or inverted high-contrast canvas).
  - ARIA: `aria-live="polite"` announcing `"Digital Pass refreshed for secure entry"`.
- **Edge Cases & Failure Modes**:
  - **Zero Network Ingress**: Works 100% offline using client-side Web Crypto / Ed25519 deterministic hashing.

---

#### `[CMP-08] CountdownOdometer`
- **File Path**: `packages/ui/src/consumer/CountdownOdometer.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer` | `apps/web-organizer`
- **Visual Description**: High-velocity mechanical-style split-digit flip or spring translation odometer in `JetBrains Mono` tracking `DAYS : HOURS : MINS : SECS` until doors open or 15-minute ticket hold expiry.
- **Props Interface & Variants**:
```typescript
export type OdometerMode = "doors_open" | "hold_expiry";
export type OdometerSize = "sm" | "md" | "lg";

export interface CountdownOdometerProps {
  /** Target timestamp in epoch milliseconds or Date */
  targetTimestamp: number | Date;
  /** Functional countdown mode */
  mode?: OdometerMode;
  /** Seconds remaining before tone shifts to flashing Crimson. Defaults to 120 */
  urgencyThresholdSeconds?: number;
  /** Callback triggered when countdown hits zero */
  onExpire?: () => void;
  /** Typographic scale. Defaults to 'md' */
  size?: OdometerSize;
}
```
- **The 4 UI States**:
  - **Loading**: Tabular digit boxes pulsing at `00:00:00`.
  - **Empty**: Displaying `00:00:00` with status badge "Doors Open" or "Hold Expired".
  - **Active**: Spring-animated flip transitions on second changes; zero horizontal layout shift.
  - **Error**: Time synchronization failure banner with manual refresh button.
- **Token Dependencies**:
  - `var(--font-mono)`, `var(--color-mint-500)`, `var(--color-amber-500)`, `var(--color-crimson-500)`
- **Ergonomics & Accessibility (WCAG)**:
  - Tabular monospace numbers prevent parent element resizing.
  - Screen readers announced via `aria-atomic="true"` at 1-minute intervals to avoid spamming voiceover engines.
- **Edge Cases & Failure Modes**:
  - **Clock Skew**: Compares local device time with server response header timestamp to correct drift.

---

#### `[CMP-09] SquadSplitSelector`
- **File Path**: `packages/ui/src/consumer/SquadSplitSelector.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: Viral group pass selector allowing student attendees to unlock 15-20% group volume discounts by configuring duo, trio, or squad passes, with WhatsApp friend phone number input chips and instant per-head price splitting (`₹199/person`).
- **Props Interface & Variants**:
```typescript
export interface SquadMember {
  id: string;
  name?: string;
  phone: string;
  isConfirmed: boolean;
}

export interface SquadSplitSelectorProps {
  /** Current selected squad size */
  squadSize: number;
  /** Minimum group size for discount activation (e.g. 2) */
  minSquadSize?: number;
  /** Maximum group limit (e.g. 10) */
  maxSquadSize?: number;
  /** Base ticket price per single ticket in INR */
  unitPriceInr: number;
  /** Volume discount percentage (e.g. 15 for 15%) */
  discountPercentage: number;
  /** List of added squad members with phone numbers */
  members: SquadMember[];
  /** Handler to add new member phone */
  onAddMember: (member: Omit<SquadMember, "id" | "isConfirmed">) => void;
  /** Handler to remove member */
  onRemoveMember: (id: string) => void;
  /** Squad size change callback */
  onSquadSizeChange: (newSize: number) => void;
}
```
- **The 4 UI States**:
  - **Loading**: Shimmer pill buttons for tier selection and member slots.
  - **Empty**: Single-attendee baseline state prompting "Add Friends for 15% Squad Discount".
  - **Active**: Interactive phone input chips with WhatsApp invite links and dynamic per-head split display.
  - **Error**: Invalid Indian phone number validation error (`+91` 10-digit check) highlighted in crimson.
- **Token Dependencies**:
  - `var(--color-surface-glass-default)`, `var(--color-mint-500)`, `var(--font-mono)`, `var(--spacing-touch-bouncer)`
- **Ergonomics & Accessibility (WCAG)**:
  - All chip removal and input controls satisfy $\ge 48\text{px}$ touch targets.
  - Number inputs use `inputMode="tel"` with auto-focus management.
- **Edge Cases & Failure Modes**:
  - **Duplicate Phone Check**: Flags duplicate mobile numbers within the same squad pass instantly.

---

#### `[CMP-22] DiscoveryNavbar`
- **File Path**: `packages/ui/src/consumer/DiscoveryNavbar.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: Top sticky navigation dock built with dark Obsidian base (`#090D16`), subtle bottom border stroke (`rgba(255, 255, 255, 0.08)`), and high-contrast typography. Features the custom `tick8's` logo in Electric Mint (`#00FFA3`), an interactive district location selector (`📍 Sasaram, BR ⌄`), a global search bar with keyboard shortcut badge (`⌘K`), a secondary text CTA `Host an Event`, a primary Chamfered kinetic conversion CTA `Book Tickets ⚡` in `#00FFA3`, and an authenticated user profile avatar.
- **Props Interface & Variants**:
```typescript
export interface DiscoveryNavbarProps {
  currentDistrict: string; // e.g. "Sasaram, BR"
  onSelectDistrict?: () => void;
  onOpenSearchModal: () => void;
  onHostEventClick: () => void;
  onBookTicketsClick: () => void;
  userAvatarUrl?: string;
  isScrolled?: boolean;
}
```
- **The 4 UI States**:
  - **Loading**: Pulse skeleton for location badge and avatar button.
  - **Empty / Guest**: Renders default "Sasaram, BR", generic search placeholder, and anonymous user icon placeholder.
  - **Active / Populated**: Glowing mint hover states on logo and CTAs; active district selector dropdown open; live search input focus ring.
  - **Error / Offline**: Shows offline lightning bolt indicator beside district pill.
- **Token Dependencies**: `--color-obsidian-950`, `--color-mint-500`, `--color-surface-glass-default`, `--font-display`, `--font-mono`.

---

#### `[CMP-23] CategorySubnav`
- **File Path**: `packages/ui/src/consumer/CategorySubnav.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: Horizontal secondary navigation ribbon positioned below the primary navbar. Left cluster renders high-energy event category text links (`DANDIYA`, `FESTS`, `SPORTS`, `THEATER`, `MUSIC`, `COMEDY`) styled in bold uppercase tracking. Right cluster renders utility shortcuts (`MY TICKETS`, `OFFERS`) with hover transitions to `#00FFA3`.
- **Props Interface & Variants**:
```typescript
export interface CategorySubnavProps {
  activeCategory?: string;
  onSelectCategory: (category: string) => void;
  onMyTicketsClick: () => void;
  onOffersClick: () => void;
}
```
- **The 4 UI States**:
  - **Loading**: Horizontal row of 6 skeleton pill pulses.
  - **Empty**: Default categories rendered with no active highlight.
  - **Active**: Selected category highlighted with subtle mint underglow and bold white text.
  - **Error**: N/A (Static routing ribbon with client navigation).

---

#### `[CMP-24] Hero3DCoverflow`
- **File Path**: `packages/ui/src/consumer/Hero3DCoverflow.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: Full-width 3D coverflow carousel stage inspired by high-energy stadium tours. Centered card showcases widescreen live crowd pyrotechnics banner, high-impact headline ("WORLD TOUR - LIVE IN MUMBAI - DEC 15"), and an electric mint pill CTA button ("BOOK TICKETS"). Flanking cards are rendered with hardware-accelerated CSS 3D transforms (`rotateY(25deg)`, `scale(0.85)`). Controlled via circular left/right navigation arrows (`<` and `>`) and active cyan/mint pill pagination dots.
- **Props Interface & Variants**:
```typescript
export interface HeroSlide {
  id: string;
  headline: string;
  dateLocation: string;
  bannerImageUrl: string;
  ctaText: string;
  targetSlug: string;
}

export interface Hero3DCoverflowProps {
  slides: HeroSlide[];
  autoPlayIntervalMs?: number; // default 5000ms
  onSlideClick?: (slide: HeroSlide) => void;
}
```
- **The 4 UI States**:
  - **Loading**: Pulsing 16:9 dark glass container with centered skeleton button.
  - **Empty**: Default fallback concert graphic with "Genesis Annual Fest Sasaram 2026" banner.
  - **Active**: Fluid 3D spring transition between active slides with swipe/arrow gestures.
  - **Error**: Graceful static card fallback if WebGL / 3D transform performance drops below 30 FPS.

---

#### `[CMP-25] ExploreEventsGrid`
- **File Path**: `packages/ui/src/consumer/ExploreEventsGrid.tsx`
- **Lifecycle Status**: `AWAITING_ASSETS` 🟡 (Awaiting user's 3D transparent icon assets)
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: "Explore Events." section featuring a glowing green accent dot and a 6-column grid of dark glassmorphic cards: **Music**, **Nightlife**, **Comedy**, **Theatre**, **Food & Drinks**, and **Social Mixers**. Each card features chamfered/curved glass geometry with a subtle cyan-mint glowing hairline border.
- **Asset Collection Dependency**: The user is currently collecting design assets (specifically 3D green transparent isometric icons: speaker, disco ball, microphone, theatre masks, serving cloche with glass, and toasting champagne flutes). The component provides dedicated asset slots with responsive `<Image>` wrappers (512x512 transparent WebP/PNG) and renders animated SVG vector glowing fallbacks while assets are being gathered.
- **Props Interface & Variants**:
```typescript
export interface ExploreCategory {
  id: string;
  title: string;
  slug: 'music' | 'nightlife' | 'comedy' | 'theatre' | 'food-drinks' | 'social-mixers';
  iconAssetUrl?: string; // 3D transparent green PNG/WebP (provided by user)
  fallbackIconName: 'speaker' | 'discoball' | 'mic' | 'masks' | 'cloche' | 'flutes';
}

export interface ExploreEventsGridProps {
  categories: ExploreCategory[];
  onSelectCategory: (slug: string) => void;
}
```
- **The 4 UI States**:
  - **Loading**: 6-card grid shimmer with rounded chamfer silhouettes.
  - **Empty**: All 6 default categories with fallback vector glowing icons.
  - **Active**: 3D icons float with subtle ambient hover translation (`translateY(-4px)`), cards emit a soft cyan glow.
  - **Error**: Renders high-contrast Lucide SVG fallbacks if external 3D asset fails to load.

---

#### `[CMP-26] ArtistsInDistrictCarousel`
- **File Path**: `packages/ui/src/consumer/ArtistsInDistrictCarousel.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: Horizontal scroll reel titled "Artists in your District" flanked by circular left `<` and right `>` navigation buttons. Renders circular artist portraits bordered with double glowing neon mint concentric rings. Beneath each portrait, displays the artist's full name in crisp Ghost White and their performance tag (e.g. "Singer / Performer", "Folk Vocalist", "Rock Vocalist", "Comedian", "Indie Singer", "DJ / Electronic ✨") in slate muted typography.
- **Props Interface & Variants**:
```typescript
export interface DistrictArtist {
  id: string;
  name: string;
  roleTag: string; // e.g. "Folk Vocalist", "DJ / Electronic"
  avatarUrl: string;
  hasSpecialBadge?: boolean; // e.g. sparkle indicator
  slug: string;
}

export interface ArtistsInDistrictCarouselProps {
  artists: DistrictArtist[];
  onSelectArtist: (artist: DistrictArtist) => void;
}
```
- **The 4 UI States**:
  - **Loading**: 6 circular shimmer discs pulsing at `rgba(255, 255, 255, 0.04)`.
  - **Empty**: "No local artists registered in Sasaram yet. Are you a performer? Join Tick8's Artist Roster!"
  - **Active**: Smooth inertial touch scroll and arrow controls with spring hover scale (`scale(1.05)`).
  - **Error**: Initial letter monogram avatar with neon mint border if image fails to resolve.

---

#### `[CMP-27] FilterChipsBar`
- **File Path**: `packages/ui/src/consumer/FilterChipsBar.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: Fast horizontal filter chips ribbon positioned directly above the "All Events" catalog. Contains dropdown filter button (`Filters ⌄`) followed by quick-toggle pill buttons: `Today` (active state styled with glowing mint border outline and electric mint text), `Tomorrow`, `This Weekend`, `Under 10 km`, `Comedy`, and `Standups`.
- **Props Interface & Variants**:
```typescript
export interface FilterChipsBarProps {
  activeFilter: string;
  onFilterChange: (filterKey: string) => void;
  onOpenAdvancedFilters: () => void;
}
```
- **The 4 UI States**:
  - **Loading**: 6 pill-shaped shimmer placeholders.
  - **Empty**: Default filters with "Today" selected.
  - **Active**: Active chip styled with `border-[#00FFA3] text-[#00FFA3] bg-[#00FFA3]/10`; inactive chips styled with dark glass `bg-[#121A2B]/60 text-[#8B9BB4]`.
  - **Error**: N/A (Client state filter toggles).

---

#### `[CMP-28] DiscoveryFooter`
- **File Path**: `packages/ui/src/consumer/DiscoveryFooter.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-consumer`
- **Visual Description**: Comprehensive 5-column footer engineered with Obsidian dark base (`#090D16`) and top hairline border stroke. Houses the large `tick8's` electric mint logo, 6 square mint social network icon buttons (Facebook, Instagram, X, YouTube, Threads, Telegram), copyright notice and legal disclaimer on the left. Middle columns provide structured navigation for **Help** (Contact Us, Support Desk, FAQS), **Quick Links** (List your events [mint], Host dashboard, Media Kit), and **Useful Links** (Local Events, Dandiya Nights, Holi Parties, New Year Bash, College Fests, Campus Clubs). Right column features the **Download App** card with live QR code graphic ("Scan to Download", "Available on iOS & Android"), and bottom links for Terms & Conditions and Privacy Policy.
- **Props Interface & Variants**:
```typescript
export interface DiscoveryFooterProps {
  onListEventClick?: () => void;
  onContactSupportClick?: () => void;
  appDownloadUrl?: string;
}
```
- **The 4 UI States**:
  - **Loading**: Static SSR component; loads with HTML payload instantly.
  - **Active**: Glowing hover states on all text links and social tiles; QR code rendered on HTML5 canvas.
  - **Error**: N/A.

---

### CLUSTER C: Promoter POS & Ambassador Cash Escrow Components

---

#### `[CMP-10] PromoterQuotaDial`
- **File Path**: `packages/ui/src/promoter/PromoterQuotaDial.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/pwa-promoter` | `apps/web-organizer`
- **Visual Description**: High-impact circular SVG progress gauge with chamfered center display showing sold physical cash tickets against assigned promoter quota (e.g., `34 / 50`), radial completion percentage, and accrued cash commission earned (`₹1,700`).
- **Props Interface & Variants**:
```typescript
export interface PromoterQuotaDialProps {
  /** Total tickets sold by this promoter */
  soldCount: number;
  /** Total tickets allocated to promoter */
  allocatedQuota: number;
  /** Total accrued cash commission in INR */
  commissionEarnedInr: number;
  /** Currency symbol. Defaults to '₹' */
  currencySymbol?: string;
  /** Gauge size in pixels. Defaults to 220 */
  size?: number;
  /** Promoter tier classification */
  promoterTier?: "bronze" | "silver" | "gold" | "legend";
}
```
- **The 4 UI States**:
  - **Loading**: Pulsing circular outline with spinning skeleton metric.
  - **Empty**: Quota at `0 / 0` with alert "No Active Allocation Assigned".
  - **Active**: Electric Mint circular stroke transitioning smoothly to Amber as quota approaches 100%.
  - **Error**: Quota sync failure banner with retry action.
- **Token Dependencies**:
  - `var(--color-mint-500)`, `var(--color-obsidian-850)`, `var(--font-mono)`, `var(--font-display)`
- **Ergonomics & Accessibility (WCAG)**:
  - Contrast: 13.5:1. Accessible SVG using `<title>` and `<desc>` tags with full text alternative.
- **Edge Cases & Failure Modes**:
  - **Quota Exceeded**: Automatically extends stroke with an over-achievement indicator and legend badge.

---

#### `[CMP-11] RapidPosNumpad`
- **File Path**: `packages/ui/src/promoter/RapidPosNumpad.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/pwa-promoter`
- **Visual Description**: Industrial-grade 12-key numeric keypad (`0-9`, `Clear/Back`, `Confirm Cash`) engineered with massive 56px oversized touch targets, haptic feedback triggers, and bold high-contrast tabular typography for 10-second cash pass issuance at bustling college canteen counters.
- **Props Interface & Variants**:
```typescript
export interface RapidPosNumpadProps {
  /** Current buffer string */
  value: string;
  /** Callback fired on keystroke change */
  onChange: (newValue: string) => void;
  /** Callback fired on 'Confirm Cash' button press */
  onConfirm: (finalValue: string) => void;
  /** Disables input during transaction processing or lockout */
  disabled?: boolean;
  /** Maximum length of input (e.g. 10 for mobile numbers, 5 for currency) */
  maxLength?: number;
  /** Display mode: phone number entry vs currency cash entry */
  mode?: "currency" | "phone";
  /** Trigger physical device vibration on touch. Defaults to true */
  enableHaptics?: boolean;
}
```
- **The 4 UI States**:
  - **Loading**: Disabled glass keys with subtle skeleton pulse during crypto issuance.
  - **Empty**: Ready state displaying `₹0` or `+91 ______`.
  - **Active**: High-response touch keys with Electric Mint focus outline and tactile feedback.
  - **Error**: Keys disabled with flashing Crimson border when cash float cap is breached.
- **Token Dependencies**:
  - `var(--spacing-touch-optimal)` (`56px`), `var(--color-obsidian-800)`, `var(--color-mint-500)`, `var(--font-mono)`
- **Ergonomics & Accessibility (WCAG)**:
  - Strict 56px bounding box per key; 8px inter-key gap to prevent thumb mis-clicks.
  - Full keyboard mapping (`Numpad0-9`, `Backspace`, `Enter`).
- **Edge Cases & Failure Modes**:
  - **Rapid Double-Taps**: Internal 80ms debounce filter prevents accidental duplicate digit insertion on cheap resistive/capacitive screens.

---

#### `[CMP-12] FloatLimitMeter`
- **File Path**: `packages/ui/src/promoter/FloatLimitMeter.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/pwa-promoter` | `apps/web-organizer`
- **Visual Description**: Real-time progress bar tracking physical cash held in the promoter's hands against the ₹10,000 regulatory escrow cap. Color shifts dynamically from Electric Mint (<70%) to Cyber Amber (70-90%) and flashing Neon Crimson with POS lockout at 100%.
- **Props Interface & Variants**:
```typescript
export interface FloatLimitMeterProps {
  /** Total unsettled physical cash currently held in INR */
  currentCashInr: number;
  /** Regulatory ceiling in INR. Strict Tick8's standard: 10000 */
  maxFloatLimitInr?: number;
  /** Threshold for warning status. Defaults to 7000 (70%) */
  warningThresholdInr?: number;
  /** Callback fired when float reaches 100% to lock POS issue flow */
  onLockoutTriggered?: () => void;
  /** Callback to trigger Host Settlement Modal */
  onInitiateSettlement?: () => void;
}
```
- **The 4 UI States**:
  - **Loading**: Shimmer bar with placeholder cash metric.
  - **Empty**: ₹0 cash held; meter at 0% with "Float Clean" status.
  - **Active**: Color-interpolated progress meter with tabular cash balance and remaining capacity.
  - **Error**: Lockout banner flashing crimson: "Float Cap Reached (₹10,000). Settle with Host to Continue".
- **Token Dependencies**:
  - `var(--color-mint-500)`, `var(--color-amber-500)`, `var(--color-crimson-500)`, `var(--font-mono)`
- **Ergonomics & Accessibility (WCAG)**:
  - `role="progressbar"`, `aria-valuenow`, `aria-valuemin={0}`, `aria-valuemax={10000}`.
  - Screen reader announcements on threshold breaches.
- **Edge Cases & Failure Modes**:
  - **Hard Lockout**: Disables `RapidPosNumpad` confirm key automatically when `currentCashInr >= maxFloatLimitInr`.

---

#### `[CMP-13] SettlementOtpHandsheet`
- **File Path**: `packages/ui/src/promoter/SettlementOtpHandsheet.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/pwa-promoter` | `apps/web-organizer`
- **Visual Description**: Slide-up bottom drawer modal for host-promoter cash clearing. Displays exact physical cash to hand over, an itemized ticket breakdown, and 6-digit cryptographic OTP input boxes with auto-advance and instant verification.
- **Props Interface & Variants**:
```typescript
export interface SettlementOtpHandsheetProps {
  /** Whether drawer is visible */
  isOpen: boolean;
  /** Drawer close handler */
  onClose: () => void;
  /** Promoter full name */
  promoterName: string;
  /** Cash amount to be settled in INR */
  unsettledCashInr: number;
  /** Number of physical tickets to be marked settled */
  ticketCount: number;
  /** Async handler to submit 6-digit OTP for server validation */
  onVerifyOtp: (otp: string) => Promise<boolean>;
  /** Async submission in flight */
  isSubmitting?: boolean;
}
```
- **The 4 UI States**:
  - **Loading**: OTP input boxes disabled with centered loading spinner.
  - **Empty**: 6 blank input boxes ready for keyboard entry.
  - **Active**: Smooth slide-up bottom drawer with backdrop blur and auto-focused first OTP box.
  - **Error**: Micro-shake animation on all 6 boxes with red border and "Invalid OTP. 2 Attempts Left".
- **Token Dependencies**:
  - `var(--color-surface-glass-elevated)`, `var(--font-mono)`, `var(--color-mint-500)`, `var(--shadow-glass-lg)`
- **Ergonomics & Accessibility (WCAG)**:
  - Large 48px square OTP boxes with `inputMode="numeric"` and auto-paste support.
  - Dismissible via swipe-down gesture or `Escape` key. Traps focus within modal.
- **Edge Cases & Failure Modes**:
  - **Auto-Paste**: Correctly extracts 6 consecutive digits from clipboard on SMS OTP arrival.

---

### CLUSTER D: Organizer Command Center & Project OS Components

---

#### `[CMP-14] KanbanWorkstreamColumn`
- **File Path**: `packages/ui/src/organizer/KanbanWorkstreamColumn.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-organizer`
- **Visual Description**: Multi-lane project board column customized for the 9 event workstreams (Permits/NOC, Security, Sound/Stage, Ticketing, Artist Hospitality, etc.). Features chamfered task card headers, priority tags, and drag-and-drop handles.
- **Props Interface & Variants**:
```typescript
export interface WorkstreamTask {
  id: string;
  title: string;
  workstreamId: "permits" | "security" | "sound" | "stage" | "ticketing" | "hospitality" | "promoters" | "finance" | "medical";
  status: "todo" | "in_progress" | "review" | "done";
  criticalPath: boolean;
  dueDateIso: string;
  assigneeName?: string;
}

export interface KanbanWorkstreamColumnProps {
  /** Workstream identifier */
  workstreamId: string;
  /** Column display title */
  title: string;
  /** Tasks currently assigned to this lane */
  tasks: WorkstreamTask[];
  /** Handler when task is dropped into or reordered within column */
  onTaskDrop: (taskId: string, newStatus: WorkstreamTask["status"]) => void;
  /** Add task trigger */
  onAddTask?: (workstreamId: string) => void;
}
```
- **The 4 UI States**:
  - **Loading**: Skeleton task cards with shimmer tags.
  - **Empty**: Empty state dashed frame with "No Tasks in this Workstream" and `+ Add Task` button.
  - **Active**: Populated task cards with drag elevation and priority badges.
  - **Error**: Sync failure banner on task drop with automatic rollback to previous lane.
- **Token Dependencies**:
  - `var(--color-obsidian-900)`, `var(--color-border-subtle)`, `var(--font-display)`, `var(--color-amber-500)`
- **Ergonomics & Accessibility (WCAG)**:
  - Accessible keyboard reordering via `Space` to grab, `Arrow Keys` to move, and `Enter` to drop.
- **Edge Cases & Failure Modes**:
  - **Optimistic UI Rollback**: Instantly restores previous card position if backend API rejects reordering.

---

#### `[CMP-15] ReadinessDial`
- **File Path**: `packages/ui/src/organizer/ReadinessDial.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-organizer`
- **Visual Description**: Multi-ring algorithmic SVG gauge calculating overall event readiness (0-100%) weighted by critical regulatory milestones (Police NOC 30%, Fire clearance 20%, Sound permit 15%, Vendor payouts 20%, Gate crew 15%).
- **Props Interface & Variants**:
```typescript
export interface ReadinessCategoryBreakdown {
  category: "noc_permits" | "fire_safety" | "sound_clearance" | "vendor_escrow" | "gate_crew";
  weightPercentage: number;
  isComplete: boolean;
  label: string;
}

export interface ReadinessDialProps {
  /** Overall calculated readiness percentage (0-100) */
  score: number;
  /** Milestone item breakdown */
  breakdown: ReadinessCategoryBreakdown[];
  /** Days remaining until doors open */
  daysRemaining: number;
  /** Operational classification */
  status?: "on_track" | "at_risk" | "critical";
  /** Gauge size in pixels. Defaults to 240 */
  size?: number;
}
```
- **The 4 UI States**:
  - **Loading**: Spinning circular skeleton ring.
  - **Empty**: Initial 0% unconfigured state prompting milestone checklist.
  - **Active**: Concentric SVG progress rings with color interpolation and central percentage score.
  - **Error**: Calculation error banner with fallback checklist view.
- **Token Dependencies**:
  - `var(--color-mint-500)`, `var(--color-amber-500)`, `var(--color-crimson-500)`, `var(--font-display)`
- **Ergonomics & Accessibility (WCAG)**:
  - High-contrast colors; textual breakdown list provided alongside graphical SVG dial.
- **Edge Cases & Failure Modes**:
  - **Permit Blocker**: If Police NOC is incomplete within 48 hours of event, forces score into `critical` red alert regardless of other completed milestones.

---

#### `[CMP-16] NocLetterPreview`
- **File Path**: `packages/ui/src/organizer/NocLetterPreview.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-organizer`
- **Visual Description**: A4 document viewport preview with bilingual (Hindi/English) administrative letterhead, Sub-Divisional Officer (SDO) / District Magistrate (DM) / Police Station format, auto-populated event metadata, and 1-click PDF download/print.
- **Props Interface & Variants**:
```typescript
export interface EventNocMetadata {
  eventTitle: string;
  organizerLegalName: string;
  venueFullAddress: string;
  district: string;
  state: string;
  expectedAttendance: number;
  startDateIso: string;
  endDateIso: string;
  soundEndTime: string;
  stationHouseOfficerJunction: string;
}

export interface NocLetterPreviewProps {
  /** Event legal data */
  eventDetails: EventNocMetadata;
  /** Target department */
  department: "police" | "fire" | "sdo" | "sound_pollution";
  /** Document language */
  language?: "hi" | "en" | "bilingual";
  /** PDF generation trigger callback */
  onGeneratePdf: () => void;
  /** Is PDF compiling in background */
  isGenerating?: boolean;
}
```
- **The 4 UI States**:
  - **Loading**: A4 document skeleton with text line placeholders.
  - **Empty**: Prompting "Fill Event Details in Step 1 to Generate NOC Application".
  - **Active**: High-fidelity formatted letterhead preview with official government memo styling.
  - **Error**: PDF compilation failure notification with raw print fallback.
- **Token Dependencies**:
  - `var(--color-surface-glass-default)`, `var(--font-sans)`, `var(--color-slate-50)`
- **Ergonomics & Accessibility (WCAG)**:
  - Printable stylesheet (`@media print`) ensures 100% black ink on white paper fidelity with zero background artifacts.
- **Edge Cases & Failure Modes**:
  - **Regional Hindi Formatting**: Ensures Devanagari script renders with proper unicode ligatures and correct font fallbacks.

---

#### `[CMP-17] LiveIngressOdometer`
- **File Path**: `packages/ui/src/organizer/LiveIngressOdometer.tsx`
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/web-organizer`
- **Visual Description**: Real-time telemetry dashboard card tracking gate ingress velocity (scans per minute per gate), stadium venue capacity ceiling, and velocity spike warnings.
- **Props Interface & Variants**:
```typescript
export interface GateScanMetric {
  gateId: string;
  gateName: string;
  currentVelocityPerMin: number;
  totalScannedCount: number;
  isOnline: boolean;
}

export interface LiveIngressOdometerProps {
  /** Real-time combined scan velocity across all gates */
  currentIngressRate: number;
  /** Total attendees scanned inside venue */
  totalScanned: number;
  /** Maximum licensed venue capacity */
  venueCapacity: number;
  /** Per-gate metric breakdown */
  gateBreakdown: GateScanMetric[];
  /** Whether surge warning threshold is breached */
  spikeAlert?: boolean;
}
```
- **The 4 UI States**:
  - **Loading**: Telemetry charts and metric tiles in pulse skeleton mode.
  - **Empty**: Gates offline; velocity at `0 /min`.
  - **Active**: Real-time velocity needle and tabular figures updating via WebSocket.
  - **Error**: WebSocket connection dropped; displays "Live Stream Disconnected - Retrying...".
- **Token Dependencies**:
  - `var(--font-mono)`, `font-tabular-nums`, `var(--color-mint-500)`, `var(--color-crimson-500)`
- **Ergonomics & Accessibility (WCAG)**:
  - Metric changes announced at 30s intervals via polite ARIA live regions.
- **Edge Cases & Failure Modes**:
  - **Capacity Breach**: At 95% capacity, pulses Amber; at 100%, flashes full-screen Crimson banner with audio alert.

---

### CLUSTER E: Gate Security & Bouncer Scanner Components (Flutter / Web)

---

#### `[CMP-18] ScannerViewfinderOverlay`
- **File Path**: `packages/ui/src/scanner/ScannerViewfinderOverlay.tsx` (Web) & `lib/widgets/scanner_viewfinder_overlay.dart` (Flutter)
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/mobile-scanner` | `apps/pwa-promoter`
- **Visual Description**: Night-optimized camera targeting viewport with 45° chamfered corner brackets, sub-150ms scan laser sweep animation, and student ID focus reticle for rapid scanning in total stadium darkness.
- **Props Interface & Variants**:
```typescript
export interface ScannerViewfinderOverlayProps {
  /** Active camera stream scanning state */
  isScanning: boolean;
  /** Flashlight torch state */
  torchActive: boolean;
  /** Optical targeting confidence score (0-1) */
  aimConfidence?: number;
  /** Manual ticket ID entry fallback trigger */
  onManualEntryClick?: () => void;
  /** Viewfinder aperture dimension in pixels. Defaults to 260 */
  apertureSize?: number;
}
```
- **The 4 UI States**:
  - **Loading**: Camera lens initializing with centered spinner and hint text.
  - **Empty**: Camera permission denied state with "Grant Camera Permission" CTA button.
  - **Active**: Crisp chamfered targeting brackets with pulsating mint laser sweep.
  - **Error**: Hardware failure alert ("Camera in Use by Another Application").
- **Token Dependencies**:
  - `var(--color-mint-500)`, `var(--color-obsidian-950)`, `var(--shadow-mint-glow)`
- **Ergonomics & Accessibility (WCAG)**:
  - Viewfinder aperture satisfies $\ge 260\text{px} \times 260\text{px}$ central sweet spot.
  - Visual laser line is accompanied by audio beep and haptic rumble on lock.
- **Edge Cases & Failure Modes**:
  - **Sunlight Reflection**: Uses high-contrast 3px solid borders with semi-transparent black surrounding scrim (`rgba(9, 13, 22, 0.70)`) to maintain targeting visibility under 100,000 lux outdoor glare.

---

#### `[CMP-19] ScanResultStrobe`
- **File Path**: `packages/ui/src/scanner/ScanResultStrobe.tsx` (Web) & `lib/widgets/scan_result_strobe.dart` (Flutter)
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/mobile-scanner` | `apps/pwa-promoter`
- **Visual Description**: Full-screen optical strobe flash canvas with massive redundant icons and unmissable bold typography (`VALID ENTRY` in `#00FFA3`, `DUPLICATE SCAN` in `#FF3366`, `WRONG GATE` in `#FFB800`, `STUDENT VERIFIED` in `#00A3FF`) triggering distinct hardware vibration patterns.
- **Props Interface & Variants**:
```typescript
export type ScanResultType = "valid" | "duplicate" | "wrong_gate" | "invalid_sig" | "vip";

export interface ScanResultStrobeProps {
  /** Ingress verification result */
  resultType: ScanResultType;
  /** Attendee full name */
  attendeeName: string;
  /** Ticket tier name (e.g. VIP Stag, Student Pass) */
  ticketType: string;
  /** Timestamp of scan */
  scannedAt: string;
  /** Auto-dismiss duration in milliseconds. Defaults to 1200 */
  durationMs?: number;
  /** Dismiss callback to return to viewfinder */
  onDismiss: () => void;
  /** Duplicate scan metadata (if resultType === 'duplicate') */
  firstScannedAt?: string;
  firstScannedGate?: string;
}
```
- **The 4 UI States**:
  - **Loading**: Signature validation spinner (<15ms via local Ed25519 cache).
  - **Empty**: Ready state (transparent overlay).
  - **Active**: Full-screen saturated strobe flash with 64px icon and bold typography.
  - **Error**: Duplicate/Tampered alarm strobe pulsing Crimson with heavy continuous vibration.
- **Token Dependencies**:
  - `var(--color-mint-500)` — Valid Entry
  - `var(--color-crimson-500)` — Duplicate / Invalid Signature
  - `var(--color-amber-500)` — Wrong Gate
  - `var(--color-blue-500)` — Student Verified
  - `var(--font-display)`
- **Ergonomics & Accessibility (WCAG)**:
  - Contrast: Complete full-screen background tint with bold high-contrast text ($> 14:1$).
  - Redundant encoding: Always pairs color with distinct shape icon, text label, and unique haptic vibration pattern (single pulse for success, double long rumble for duplicate).
- **Edge Cases & Failure Modes**:
  - **Acoustic Masking**: Engineered for 110dB bass concert environments where audio beeps cannot be heard; relies 100% on peripheral optical strobes and heavy haptics.

---

#### `[CMP-20] TorchToggleFab`
- **File Path**: `packages/ui/src/scanner/TorchToggleFab.tsx` (Web) & `lib/widgets/torch_toggle_fab.dart` (Flutter)
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/mobile-scanner`
- **Visual Description**: 56px oversized floating action button with tactile haptic pulse and high-contrast flashlight icon for 1-tap operation by bouncers in pitch-black 0-lux night stadium environments.
- **Props Interface & Variants**:
```typescript
export interface TorchToggleFabProps {
  /** Active torch hardware state */
  isOn: boolean;
  /** Torch toggle callback */
  onToggle: () => void;
  /** Device battery level percentage to warn before overheating */
  batteryLevel?: number;
  /** Screen position. Defaults to 'bottom-right' */
  position?: "bottom-right" | "top-right";
}
```
- **The 4 UI States**:
  - **Loading**: Disabled initializing state during camera boot.
  - **Empty**: Torch off; dark obsidian surface with subtle white border.
  - **Active**: Torch on; Electric Mint surface with high-intensity glow halo (`--shadow-mint-glow`).
  - **Error**: Device lacks hardware flashlight; button hidden or disabled with tooltip.
- **Token Dependencies**:
  - `var(--spacing-touch-optimal)` (`56px`), `var(--color-obsidian-900)`, `var(--color-mint-500)`
- **Ergonomics & Accessibility (WCAG)**:
  - Strict 56px touch target; placed within thumb-reach corner zone.
  - `aria-label="Toggle camera flashlight"`, `aria-pressed={isOn}`.
- **Edge Cases & Failure Modes**:
  - **Thermal Protection**: Automatically disables torch if hardware reports excessive camera sensor heat after continuous 45-minute usage.

---

#### `[CMP-21] MeshPeerStatusBadge`
- **File Path**: `packages/ui/src/scanner/MeshPeerStatusBadge.tsx` (Web) & `lib/widgets/mesh_peer_status_badge.dart` (Flutter)
- **Lifecycle Status**: `STABLE` 🟢
- **Consuming Apps**: `apps/mobile-scanner` | `apps/web-organizer`
- **Visual Description**: Real-time status pill displaying active Bluetooth Low Energy (BLE) Nearby Connections mesh peer count (e.g., `4 Scanners Meshed (0 kbps)`), signal strength bars, and offline cryptographic ledger sync state.
- **Props Interface & Variants**:
```typescript
export type MeshRssiStrength = "excellent" | "good" | "poor" | "offline";

export interface MeshPeerStatusBadgeProps {
  /** Number of active scanner devices in the local mesh */
  connectedPeersCount: number;
  /** Role in the mesh topology */
  meshRole?: "host" | "peer";
  /** Number of un-synced ticket scans pending broadcast */
  pendingSyncCount?: number;
  /** Bluetooth signal quality */
  rssiStrength?: MeshRssiStrength;
  /** Manual sync trigger */
  onSyncClick?: () => void;
}
```
- **The 4 UI States**:
  - **Loading**: Animated radar sweep icon searching for nearby scanner devices.
  - **Empty**: Standalone mode (`0 Peers Meshed`); indicates isolated offline scanning.
  - **Active**: High-visibility pill (`4 Peers Meshed`) in Electric Mint with active sync indicator.
  - **Error**: Bluetooth radio disabled alert with 1-tap "Enable Bluetooth" action.
- **Token Dependencies**:
  - `var(--font-mono)`, `var(--color-mint-500)`, `var(--color-amber-500)`, `var(--color-slate-300)`
- **Ergonomics & Accessibility (WCAG)**:
  - Monospace tabular numbers prevent badge jitter during peer discoveries.
  - `role="status"`, `aria-live="polite"`.
- **Edge Cases & Failure Modes**:
  - **Peer Drop**: If peer disconnects during active crowd ingress, smoothly decrements count and triggers background reconnect without interrupting active QR scanning.

---

## 🔄 4. Cross-App Reuse & Anti-Duplication Rules

### 4.1 The 3-Rule Elevation Test
When should a component live in an app-level directory (`apps/*/components/`) vs being elevated to `packages/ui`?

```mermaid
flowchart TD
    NewComp["Component Authored in app/components/"] --> Test1{Rule 1: Consumed by >= 2 Apps?}
    Test1 -->|"No (Single App Unique)"| KeepApp["Keep in App Directory: apps/<app>/components/"]
    Test1 -->|"Yes"| Test2{Rule 2: Is it Domain-Abstracted?}
    
    Test2 -->|"No (Hardcoded Routes/Store)"| Refactor["Refactor: Decouple Store & Route Logic into Props/Callbacks"]
    Refactor --> Test2
    Test2 -->|"Yes"| Test3{Rule 3: 100% Token Compliant?}
    
    Test3 -->|"No (Raw Hex / Arbitrary Padding)"| FixTokens["Bind to ui-tokens.md Design Tokens"]
    FixTokens --> Test3
    Test3 -->|"Yes"| Elevate["ELEVATE TO packages/ui/src/<cluster>/"]
    Elevate --> UpdateRegistry["Register in ui_registry.md & Update packages/ui/src/index.ts"]
```

1. **The Multi-App Invariant**: If a component is required by two or more applications (e.g. `ChamferedButton` used in `web-consumer` and `pwa-promoter`), it is forbidden from remaining in an app folder. It MUST be elevated to `packages/ui`.
2. **The Domain Abstraction Rule**: Elevated components must NEVER import application-specific state (e.g. Next.js router hooks `useRouter`, Clerk auth hooks, or Fastify API endpoints directly). All state transitions must be passed via TypeScript props and callbacks (`onSelect`, `onConfirm`, `onChange`).
3. **Strict Token Fidelity**: Elevated components must use 100% design tokens from `ui-tokens.md`. Arbitrary values (e.g. `bg-[#131722]` or `p-[17px]`) are strictly rejected by the CI linter.

### 4.2 Monorepo Package Structure & Barrel Exports
The shared component library `packages/ui` is organized into clean domain clusters and exported via structured subpath exports:

```
packages/ui/
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts                    # Root barrel export
    ├── tokens.ts                   # Strongly-typed token definitions
    ├── primitives/                 # Cluster A: Primitives, Geometry & Surfaces
    │   ├── ChamferedButton.tsx
    │   ├── GlassCard.tsx
    │   ├── GlowBadge.tsx
    │   ├── TabularMetric.tsx
    │   └── DividerChamfer.tsx
    ├── consumer/                   # Cluster B: Consumer Discovery & Viral Ticketing
    │   ├── EventChamferCard.tsx
    │   ├── TotpQrCanvas.tsx
    │   ├── CountdownOdometer.tsx
    │   └── SquadSplitSelector.tsx
    ├── promoter/                   # Cluster C: Promoter POS & Ambassador Cash
    │   ├── PromoterQuotaDial.tsx
    │   ├── RapidPosNumpad.tsx
    │   ├── FloatLimitMeter.tsx
    │   └── SettlementOtpHandsheet.tsx
    ├── organizer/                  # Cluster D: Organizer Command Center
    │   ├── KanbanWorkstreamColumn.tsx
    │   ├── ReadinessDial.tsx
    │   ├── NocLetterPreview.tsx
    │   └── LiveIngressOdometer.tsx
    └── scanner/                    # Cluster E: Gate Security Scanner
        ├── ScannerViewfinderOverlay.tsx
        ├── ScanResultStrobe.tsx
        ├── TorchToggleFab.tsx
        └── MeshPeerStatusBadge.tsx
```

#### Canonical `packages/ui/src/index.ts` Export Blueprint:
```typescript
/**
 * 🏛️ Tick8’s™ Master UI Component Library
 * Single Source of Truth (SSOT) Component Exports
 */

// Cluster A: Primitives & Surfaces
export * from "./primitives/ChamferedButton";
export * from "./primitives/GlassCard";
export * from "./primitives/GlowBadge";
export * from "./primitives/TabularMetric";
export * from "./primitives/DividerChamfer";

// Cluster B: Consumer Discovery
export * from "./consumer/EventChamferCard";
export * from "./consumer/TotpQrCanvas";
export * from "./consumer/CountdownOdometer";
export * from "./consumer/SquadSplitSelector";

// Cluster C: Promoter POS & Escrow
export * from "./promoter/PromoterQuotaDial";
export * from "./promoter/RapidPosNumpad";
export * from "./promoter/FloatLimitMeter";
export * from "./promoter/SettlementOtpHandsheet";

// Cluster D: Organizer Command Center
export * from "./organizer/KanbanWorkstreamColumn";
export * from "./organizer/ReadinessDial";
export * from "./organizer/NocLetterPreview";
export * from "./organizer/LiveIngressOdometer";

// Cluster E: Gate Security Scanner
export * from "./scanner/ScannerViewfinderOverlay";
export * from "./scanner/ScanResultStrobe";
export * from "./scanner/TorchToggleFab";
export * from "./scanner/MeshPeerStatusBadge";

// Token Definitions
export * from "./tokens";
```

#### Consumer Import Pattern:
Consuming applications must import via clean package subpaths:
```typescript
// Good: Domain-specific granular import
import { ChamferedButton, GlassCard } from "@tick8s/ui/primitives";
import { EventChamferCard } from "@tick8s/ui/consumer";
import { RapidPosNumpad } from "@tick8s/ui/promoter";

// Also supported: Root barrel import
import { TotpQrCanvas, ScanResultStrobe } from "@tick8s/ui";
```

---

## 🛠️ 5. AI Agent & Developer Execution Playbook

### 5.1 Pre-Commit Quality & Hygiene Audit Checklist
Before submitting any pull request or committing code touching UI components:
- [ ] **Registry Entry Check**: Does an entry exist in `ui_registry.md` with complete TypeScript interfaces?
- [ ] **Bouncer Touch Target Invariant**: Are all interactive elements $\ge 48\text{px} \times 48\text{px}$ (56px for scanner & numpads)?
- [ ] **Tabular Numbers Invariant**: Are all prices, countdowns, and counters wrapped in `font-mono` with `tnum`?
- [ ] **Anti-Slop Color Check**: Zero generic purple-indigo gradients; zero unstyled gray boxes; base canvas is `#090D16`; primary conversion accent is `#00FFA3`.
- [ ] **Chamfer Geometry Check**: Are 45° cuts implemented using CSS `clip-path` classes (`chamfer-tr-12`, `chamfer-diagonal-14`)?
- [ ] **Four UI States**: Are all 4 states (Loading, Empty, Active, Error) explicitly handled?
- [ ] **TypeScript Strictness**: Zero `any` types; all props strongly typed with discriminated unions.
- [ ] **WCAG 2.1 Contrast**: Core text satisfies $\ge 7:1$ (AAA) or $\ge 4.5:1$ (AA) against Obsidian canvas.

### 5.2 Instructions for Autonomous AI Coding Agents
Autonomous AI agents (**Google Antigravity, Gemini, Cursor, Claude Code, Codex**) operating within this workspace are bound by the following operational directives:
1. **Never Re-Invent Existing Components**: If tasked with creating a button, card, modal, or scanner element, inspect `ui_registry.md` first and consume the existing primitive from `@tick8s/ui`.
2. **Synchronous Documentation Maintenance**: If you add new props or variants to an existing component, you MUST update its card in `ui_registry.md` within the same turn.
3. **No Phantom Imports**: Never import components from arbitrary relative paths if they exist in `@tick8s/ui`.
4. **Preserve Anti-Slop Integrity**: Respect the Cyber-Hyperlocal design ethos. Tick8's represents regional youth culture in Bihar and Uttar Pradesh, combining high-tech cryptographic engineering with rugged real-world physical ground survival.

---

> **Registry Stewardship Authority**: Tick8’s Design System Core Team  
> **Repository**: `github.com/aaravsonii/Tick8s`  
> **Last Verified & Synced**: November 2026 (Genesis Release v1.0)
