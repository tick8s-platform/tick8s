# 🚀 Tick8’s™ — Zero-Cost Launch & Bootstrapping Strategy (`launch_strategy.md`)

**Document Classification:** Official Engineering & Operational Directive  
**Target Release:** Genesis Fest 2026 (Sasaram, Bihar Pilot) & Tier-2/3 Regional Rollout  
**Core Invariant:** Absolute Zero-Dollar ($0.00) Upfront & Runtime Capital Expenditure  
**Parent Blueprints:** [PROJECT_OVERVIEW.md](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/PROJECT_OVERVIEW.md) • [TECH_STACK_MANIFEST.md](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/TECH_STACK_MANIFEST.md) • [TICK8S_PRD.md](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/TICK8S_PRD.md) • [build_plan.md](file:///c:/Users/AARAV%20SONI/Documents/Tick8s/context-files/build_plan.md)

---

## 🧭 Executive Summary: The Zero-API Bootstrapping Decision

For the Phase 0 MVP launch of Tick8's in Tier-2/3 college circuits (starting at Sasaram, Bihar), **the Meta WhatsApp Business / Cloud API is completely eliminated from the initial runtime architecture.**

### The Strategic Rationale:
1. **Zero Financial Capital ($0.00)**: Meta WhatsApp Cloud API charges per 24-hour conversation window (~₹0.35 to ₹0.85 per utility/marketing message in India) and requires a pre-funded wallet or credit card on Meta Business Manager. The founder does not have a credit card or upfront advertising capital.
2. **Zero Bureaucratic Friction**: Bypasses the 3–7 day administrative nightmare of Facebook Business Manager legal verification, GST/CIN submission, and Meta template approvals.
3. **Superior Regional Ergonomics**: In college towns like Sasaram, peer-to-peer personal WhatsApp links (`wa.me`) have **5x higher click-through and trust rates** than cold messages from an unknown corporate bot number.
4. **100% Offline Resilience**: Replaces fragile external cloud messaging with client-side **HTML5 Canvas, local `IndexedDB` (`Dexie.js`), and deterministic RFC 6238 TOTP math** that operates even under a **0 kbps cellular blackout**.

---

## 🛠️ The 6 Zero-Cost Replacement Architectures

The following table demonstrates how every single paid Meta WhatsApp API touchpoint is replaced with 100% free, client-side, and peer-to-peer alternatives:

| User Flow Touchpoint | Legacy Paid Model (Meta Cloud API) | Tick8's Zero-Cost Launch Model (Client-Side / P2P) | Operational Cost |
| :--- | :--- | :--- | :---: |
| **1. Pass Delivery (Online Orders)** | Server fires outbound WhatsApp message to buyer. | Immediate browser redirect to `/tickets/[id]` + local `IndexedDB` caching + 1-tap `[📲 Save to WhatsApp]` via `wa.me`. | **₹0.00** |
| **2. Cash Ticket Sales (Promoter POS)** | Backend triggers paid WhatsApp receipt to buyer phone. | Promoter PWA displays high-contrast **"Scan-to-Claim" QR**. Buyer scans with camera/Google Lens to instantly claim pass into IndexedDB. (Fallback: promoter personal WhatsApp share). | **₹0.00** |
| **3. Squad Split-Pay Invitations** | Server triggers 3 paid WhatsApp API payment intents. | Group leader taps `[📲 Share with Squad]`, opening native `whatsapp://send` or Web Share API with pre-filled payment link sent to personal hostel group. | **₹0.00** |
| **4. Attendee Auth & Login** | Paid WhatsApp / SMS OTP verification. | **Guest Checkout** (No login needed to buy; name, phone & roll number bound to ticket) + **Persistent 30-Day Sessions** in IndexedDB + free WebAuthn biometric unlock. | **₹0.00** |
| **5. Host Box Office Telemetry** | Server dispatches paid WhatsApp midnight summary. | Live **Organizer Command Center Web Dashboard** (`/organizer/events/[id]/live`) + 100% free **Telegram Bot API** alerts. | **₹0.00** |
| **6. Event Cancellation & Cash Refunds** | Paid WhatsApp mass broadcast blast. | Online UPI auto-refunded via Razorpay Route; cash passes display crimson **"CANCELLED — REFUND CODE: 492810"** in PWA vault; organizer social broadcast. | **₹0.00** |

---

## 📱 Detailed Implementation Blueprint

### 1. Ticket Pass Delivery: "PWA Vault + Self-Share to WhatsApp"
When an attendee completes payment via UPI (PhonePe, GPay, Paytm, BHIM):

```
+----------------------------------------------------------------------------------------------------+
| [TICK8'S]                              TICKET VAULT & PASS                            [OFFLINE: 🟢]|
+----------------------------------------------------------------------------------------------------+
|  🎉 PAYMENT SUCCESSFUL! YOUR OFFICIAL PASS IS READY                                                |
|                                                                                                    |
|  +----------------------------------------------------------------------------------------------+  |
|  |   [DYNAMIC 15s ROTATING TOTP CANVAS WITH WATERMARK]                                          |  |
|  |   ROLL NO: GEN-2026-0842 • ROHAN KUMAR • SASARAM SPORTS COMPLEX                              |  |
|  |   Valid Offline • ⏱️ Rotates in 12s                                                          |  |
|  +----------------------------------------------------------------------------------------------+  |
|                                                                                                    |
|  [⚡ ADD TO PHONE HOME SCREEN (1-TAP OFFLINE PASS)]                                                |
|  [📥 DOWNLOAD SIGNED PDF RECEIPT]                                                                  |
|  [📲 SAVE PASS TO MY WHATSAPP (CHAT WITH YOURSELF)]                                                |
+----------------------------------------------------------------------------------------------------+
```

#### Client-Side Deep-Link Snippet:
```typescript
// apps/web-consumer/src/components/ticket/SaveToWhatsAppButton.tsx
export function SaveToWhatsAppButton({ eventTitle, ticketHash }: { eventTitle: string; ticketHash: string }) {
  const passUrl = `https://tick8s.in/p/${ticketHash}`;
  const message = encodeURIComponent(
    `🎟️ My official pass for ${eventTitle} is ready!\n\nAccess your pass anytime (even with 0 kbps internet): ${passUrl}\n\nDo not share your dynamic QR screenshot.`
  );

  return (
    <a
      href={`https://wa.me/?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 w-full py-3 bg-[#121A2B] hover:bg-[#1A263D] text-[#00FFA3] border border-[#00FFA3]/30 rounded-lg font-mono text-sm"
    >
      <span>📲</span> Save Copy to My WhatsApp (Chat with Yourself)
    </a>
  );
}
```

---

### 2. In-Person Cash Sales: The "Scan-to-Claim" Peer Handshake
When campus ambassador Priya collects ₹199 physical paper cash from Rohan at the coaching canteen:

1. **Step 1**: Priya enters Rohan's Name, Mobile Number, and Roll Number into her Promoter PWA.
2. **Step 2**: Priya taps **"Collect ₹199 & Issue Pass"**.
3. **Step 3 (The Zero-Cost Handshake)**: Priya’s screen immediately flips to a high-contrast screen displaying:
   - A large, crisp **"Scan to Claim Pass" QR Code**.
   - Text: *"Rohan, point your phone camera or Google Lens here to claim your pass."*
4. **Step 4**: Rohan points his phone camera at Priya’s screen. The link `https://tick8s.in/p/{ticketHash}` opens instantly in Rohan's Chrome/Safari browser, and the service worker immediately caches the RFC 6238 TOTP seed into Rohan's local `IndexedDB`.
5. **Camera Fallback**: If Rohan’s camera is broken or scratched, Priya taps **`[Share to Rohan's WhatsApp]`** on her POS. This launches her own phone's WhatsApp app:  
   `https://wa.me/919876543210?text=Hi+Rohan,+here+is+your+pass:...`  
   Priya sends it directly from her personal WhatsApp for **₹0.00**.

---

### 3. Viral Squad Split-Pay: "Peer-to-Peer Squad Invite"
When Rahul books a 4-ticket Squad Pass:

1. Fastify backend locks 4 seats in Upstash Redis for 30 minutes (`hold:tier:squad:9b12`).
2. The UI renders the squad split management card with an Electric Mint CTA: **`[📲 Share with Hostel Squad on WhatsApp]`**.
3. Clicking the button opens Rahul's WhatsApp with a pre-filled invitation:
   > *"Bhai log, I locked 4 passes for Genesis Fest 2026 at a 20% group discount! Pay your ₹199 share before the 30-min seat timer expires: https://tick8s.in/split/squad-9b12"*
4. Rahul sends it directly into his hostel WhatsApp group.
5. Each batchmate taps the link, opens the lightweight checkout, and pays their ₹199 via PhonePe or Google Pay UPI.
6. The master transaction auto-confirms when the 4th friend settles.
7. **Zero backend API costs incurred.**

---

### 4. Attendee Authentication: "Guest Checkout + 30-Day Persistence"
Paid WhatsApp OTPs during initial onboarding create a massive drop-off funnel and cost ₹0.12–₹0.15 per attempt.

* **Frictionless Guest Checkout**: For ticket buyers, **no account creation or OTP verification is required**. The attendee provides their Full Name, Phone Number, and College Roll Number on the checkout screen. The ticket is cryptographically bound to that phone number and hardware seed.
* **Persistent Session Cache**: The signed session and ticket credentials remain stored in persistent browser storage (`localStorage` + `IndexedDB`) for **30 days**. Returning attendees who open `tick8s.in/tickets` see their active passes immediately without any login screen.
* **Host & Promoter Security**: Student promoters and event organizers authenticate using **free email magic links** or Clerk's free tier quota (10,000 MAUs at zero cost).

---

### 5. Host Telemetry: "100% Free Telegram Bot Engine"
Instead of paying Meta for automated WhatsApp executive summaries to the lead event organizer:

* Fastify backend registers a private **Telegram Bot** via the official Telegram Bot API (`https://api.telegram.org/bot<TOKEN>/sendMessage`).
* **Why Telegram?**
  - **100% Free**: Zero per-message charges, zero conversation windows, unlimited automated alerts.
  - **Zero Card Required**: Bot setup requires 30 seconds inside `@BotFather` without entering credit cards or business registration paperwork.
  - **Rich Markdown Formatting**: Supports bold tabular box-office figures, hourly ingress charts, and emergency alerts.
* At midnight post-fest, Fastify automatically fires a structured summary to the organizer's Telegram chat:
  ```
  🏛️ TICK8'S EXECUTIVE FESTIVAL CLOSING REPORT
  Event: Genesis Fest 2026 (Sasaram)
  Total Box Office: ₹4,98,400.00
  Total Passes Scanned: 3,412 / 3,500 (97.4% Ingress)
  Gate Shrinkage / Duplicate Rejections: 8 attempts (0.2%)
  Promoter Float Reconciled: ₹1,84,500.00 (100% Cleared)
  Host Net Payout: ₹4,73,480.00 (Dispatched via UPI)
  ```

---

## 📊 Comprehensive Strategy Comparison

| Metric / Dimension | Traditional Meta WhatsApp Cloud API | Tick8's Zero-Cost Launch Architecture |
| :--- | :--- | :--- |
| **Upfront Capital Required** | ₹5,000–₹10,000 (Meta balance + credit card) | **₹0.00 (Zero card, zero bank balance)** |
| **Operational Variable Cost** | ~₹0.40–₹0.85 per ticket sold | **₹0.00 per ticket sold** |
| **Administrative Setup Time** | 3 to 7 business days (Legal docs & approvals) | **Instantaneous (Zero legal paperwork needed)** |
| **Account Ban Vulnerability** | High (Meta frequently flags bulk fest broadcasts) | **Zero (Operates via decentralized client sharing)** |
| **Viral Conversion Velocity** | Low (Corporate bots feel impersonal / spammy) | **High (Direct peer-to-peer recommendations)** |
| **0 kbps Cellular Blackout** | Fails if user loses internet before receiving pass | **Pass caches immediately in IndexedDB on checkout** |

---

## 🎯 When to Re-Introduce Paid WhatsApp API (The Scale Gate)

The Meta WhatsApp Cloud API should only be evaluated and re-introduced when the platform meets **all three of the following commercial scale milestones**:

```
[SCALE GATE: RE-EVALUATING WHATSAPP CLOUD API]
  ├── Milestone 1: Platform has successfully processed ≥ 25,000 paid ticket passes.
  ├── Milestone 2: Tick8's has accumulated ≥ ₹1,50,000 in net retained platform convenience fee reserves.
  └── Milestone 3: Formal business registration (Private Limited / LLP with GSTIN & Bank Account) is complete.
```

Until these three financial milestones are achieved, **the platform remains 100% committed to the zero-cost client-side architecture.**

---

## 📋 Implementation Checklist for Autonomous Agents

When building modules across `apps/*` and `packages/*`, agents must adhere to these directives:

- [ ] **No Monolithic WhatsApp SDKs**: Ensure no `@whatsapp/*` or paid messaging packages are installed in `package.json`.
- [ ] **Native Share Buttons**: Ensure all ticket and split-pay share triggers use `wa.me` links or `navigator.share()` API.
- [ ] **IndexedDB First**: Ensure `/tickets/[id]` Server and Client Components commit ticket blobs to `Dexie.js` immediately upon render.
- [ ] **Promoter QR Mode**: Ensure Page 10 (`/promoter/pos`) implements the full-screen "Scan to Claim" QR modal upon successful cash collection.
- [ ] **Telegram Webhook**: Wire Fastify night-end summaries to the Telegram Bot API (`packages/api-core/src/modules/telemetry/telegram.ts`).
- [ ] **Verify Invariant**: Ensure zero automated test files make mock calls to Meta WhatsApp endpoints.

---
*Authored and certified by the Chief Product Architect & Lead Distributed Systems Engineer for Tick8’s™.*
