import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Privacy Policy · tick8's",
  description:
    "DPDP Act 2023 compliance, minimal data collection, offline Dexie pass storage, and erasure rights on tick8's.",
};

const PRIVACY_SECTIONS = [
  {
    id: "minimization",
    title: "Only what gets you through the gate",
    body: "Tick8's collects your name, verified phone number, and optional student roll ID solely to issue cryptographic passes, prevent duplicate ticket scalping, and generate GST SAC 9996 receipts.",
  },
  {
    id: "offline-vault",
    title: "Local device storage for 0 kbps gates",
    body: "District preference (tick8s-district) and decrypted rotating TOTP secrets are cached inside your browser's IndexedDB (Dexie.js) so your gate QR works in stadium dead zones without sharing location tracking.",
  },
  {
    id: "auth-payments",
    title: "Zero raw UPI or card storage",
    body: "Email and Google OAuth sign-in are handled by Clerk and UPI settlement runs directly through Razorpay. Tick8's never stores UPI PINs, bank credentials, or card numbers.",
  },
  {
    id: "dpdp-2023",
    title: "Retention, export, and 1-click erasure (DPDP Act 2023)",
    body: "Attendee gate PII is automatically pseudonymized 90 days after event completion. From Account and Settings, you can download a SHA-256 signed JSON archive or scrub personal fields permanently at any time (with pseudonymized GST ledger lines preserved strictly per Section 8(7) tax law).",
  },
] as const;

export default function PrivacyPage() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 780 }}>
        <h1
          className="display"
          style={{
            fontSize: "clamp(1.85rem, 3.8vw, 2.65rem)",
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
            margin: "0 0 10px",
          }}
        >
          Privacy policy
        </h1>
        <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.6, marginBottom: 28 }}>
          Plain-language privacy commitments under India&apos;s DPDP Act 2023 (updated Nov 2026).
        </p>

        <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
          {PRIVACY_SECTIONS.map((item) => (
            <article
              key={item.id}
              id={item.id}
              style={{
                padding: "20px 0",
                borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                display: "grid",
                gap: 6,
                scrollMarginTop: 92,
              }}
            >
              <h2 className="display" style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>
                {item.title}
              </h2>
              <p style={{ fontSize: 14, lineHeight: 1.65, color: "var(--secondary)", margin: 0 }}>
                {item.body}
              </p>
            </article>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
          <Button variant="default" size="lg" render={<Link href="/profile?tab=danger" />}>
            Manage DPDP controls
          </Button>
          <Button variant="secondary" size="lg" render={<Link href="/" />}>
            Back to discovery
          </Button>
        </div>
      </div>
    </section>
  );
}
