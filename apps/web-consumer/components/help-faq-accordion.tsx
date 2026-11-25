"use client";

import { useState } from "react";
import { CaretDown } from "@phosphor-icons/react";

interface FaqItem {
  q: string;
  a: string;
}

interface FaqGroup {
  group: string;
  items: FaqItem[];
}

const FAQ_GROUPS: FaqGroup[] = [
  {
    group: "Passes & Tickets",
    items: [
      {
        q: "Do my tickets work with zero mobile data at the venue?",
        a: "Yes. Once you open your pass while online, it caches itself inside your browser's encrypted IndexedDB vault. At the gate, the scanner reads your rotating 15-second TOTP token entirely offline — no internet, no SMS, no receipt screenshots.",
      },
      {
        q: "How long does the offline pass stay valid?",
        a: "Your cached pass is valid until the event date passes. The TOTP rotates every 15 seconds while you view it, so a screenshotted QR will not work at the gate — only the live rotating pass will.",
      },
      {
        q: "Can someone duplicate or screenshot my pass?",
        a: "No. Each QR encodes a 15-second rotating TOTP token and a one-time Ed25519 gate signature. Screenshots are automatically flagged by the venue scanner as stale within 15 seconds.",
      },
      {
        q: "What happens if I delete my browser data?",
        a: "Your passes are re-downloadable at any time from /tickets when signed in with your registered phone number. We always keep a server-side encrypted copy of your TOTP seed until the event ends.",
      },
    ],
  },
  {
    group: "Payment & Fees",
    items: [
      {
        q: "How much convenience fee does tick8's charge?",
        a: "A flat 2.5% micro-commission with zero hidden markup, zero surge pricing, and zero booking surprise. Compared to aggregators charging 10–15%, that's up to 6× cheaper on a ₹500 ticket.",
      },
      {
        q: "My UPI payment got deducted but I didn't get a pass.",
        a: "Holds auto-release within 15 minutes if the payment gateway does not confirm. Your UPI refund returns within 2–5 business days per NPCI norms. Contact support@tick8s.in with your phone number and transaction reference.",
      },
      {
        q: "What is the squad split-pay feature?",
        a: "Squad split lets one person initiate a group booking (2–10 people), share a WhatsApp pay-link to each friend, and everyone pays their own share via UPI. Once all shares settle inside the 30-minute lock, the squad's passes unlock automatically in the leader's vault.",
      },
      {
        q: "Is my UPI handle stored on tick8's servers?",
        a: "Never. UPI payments flow through Razorpay's PCI-DSS certified infrastructure. tick8's only receives a webhook confirming payment success — not your UPI credentials.",
      },
    ],
  },
  {
    group: "Events & Discovery",
    items: [
      {
        q: "Which cities and districts does tick8's cover?",
        a: "tick8's is active across 5 launch districts — Sasaram, Dehri-on-Sone, Gaya, Patna, and Aurangabad — with neighbouring Rohtas and Magadh campus circuits onboarded on request.",
      },
      {
        q: "How do I find events near me?",
        a: "Use the district selector in the top bar to pin your city. The home feed, trending rail, and search all personalise to your district first. You can also search by category (Music, Comedy, Theatre, Food & Drinks).",
      },
      {
        q: "Are events on tick8's verified and licensed?",
        a: "Yes. Every event goes through organizer onboarding: GST registration, district police NOC upload, and venue capacity validation before listing. The 'Verified' badge on an event card confirms this check is complete.",
      },
    ],
  },
  {
    group: "Organizers & Hosting",
    items: [
      {
        q: "How do I list my event on tick8's?",
        a: "Email hosts@tick8s.in with your event details, venue address, and your GSTIN (if applicable). Our district partnership team onboards you within 48 hours and walks through inventory setup, promoter referral link generation, and police NOC submission.",
      },
      {
        q: "How do payouts work for organizers?",
        a: "Ticket revenue is settled to your registered UPI handle or bank account via Razorpay Route, minus the 2.5% platform commission and 1.8% payment gateway fee. Settlement runs T+2 from event end date.",
      },
      {
        q: "Does tick8's support offline gate scanning?",
        a: "Yes. The tick8's Gate Bouncer app (Android) uses Bluetooth Nearby Connections to sync the latest signed ticket manifest to all scanners at the venue — even if the venue has zero internet. Duplicate scan detection is enforced locally.",
      },
    ],
  },
];

function AccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      style={{
        borderBottom: "1px solid rgba(255, 255, 255, 0.07)",
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          padding: "18px 0",
          background: "none",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
          whiteSpace: "normal",
        }}
      >
        <span
          className="display"
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: "var(--ink)",
            lineHeight: 1.45,
          }}
        >
          {item.q}
        </span>
        <span
          style={{
            flexShrink: 0,
            color: "var(--mint)",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 240ms cubic-bezier(0.4, 0, 0.2, 1)",
            marginTop: 2,
          }}
        >
          <CaretDown size={16} weight="bold" />
        </span>
      </button>
      <div
        style={{
          overflow: "hidden",
          maxHeight: isOpen ? 400 : 0,
          transition: "max-height 280ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <p
          style={{
            fontSize: 14,
            color: "var(--muted)",
            lineHeight: 1.7,
            paddingBottom: 18,
            margin: 0,
          }}
        >
          {item.a}
        </p>
      </div>
    </div>
  );
}

export function HelpFaqAccordion() {
  const [openKey, setOpenKey] = useState<string | null>(
    "Passes & Tickets-0"
  );

  return (
    <div style={{ display: "grid", gap: 32 }}>
      {FAQ_GROUPS.map((group) => (
        <div key={group.group}>
          <div
            className="eyebrow"
            style={{ marginBottom: 4, color: "var(--mint)" }}
          >
            {group.group}
          </div>
          <div
            className="glass"
            style={{ padding: "0 24px", borderRadius: 12 }}
          >
            {group.items.map((item, idx) => {
              const key = `${group.group}-${idx}`;
              return (
                <AccordionItem
                  key={key}
                  item={item}
                  isOpen={openKey === key}
                  onToggle={() =>
                    setOpenKey((prev) => (prev === key ? null : key))
                  }
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
