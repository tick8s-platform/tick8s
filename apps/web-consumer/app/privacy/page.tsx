import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy · tick8's",
  description:
    "DPDP Act 2023 compliance, minimal data collection, offline Dexie pass storage, and erasure rights on tick8's.",
};

const PRIVACY_SECTIONS = [
  {
    code: "01 · DATA MINIMIZATION",
    title: "Only what gets you through the gate",
    body: "Tick8's collects your name, verified phone number, and optional student roll ID solely to issue cryptographic passes, prevent duplicate ticket scalping, and generate GST SAC 9996 receipts.",
  },
  {
    code: "02 · ZERO-NETWORK VAULT",
    title: "Local device storage for 0 kbps gates",
    body: "District preference (tick8s-district) and decrypted rotating TOTP secrets are cached inside your browser's IndexedDB (Dexie.js) so your gate QR works in stadium dead zones without sharing location tracking.",
  },
  {
    code: "03 · AUTH & PAYMENTS",
    title: "Zero raw UPI or card storage",
    body: "Phone OTP sign-in is handled by Clerk and UPI settlement runs directly through Razorpay. Tick8's never stores UPI PINs, bank credentials, or card numbers.",
  },
  {
    code: "04 · DPDP ACT 2023",
    title: "Retention, export, and 1-click erasure",
    body: "Attendee gate PII is automatically pseudonymized 90 days after event completion. From Account & DPDP in Profile, you can download a SHA-256 signed JSON archive or scrub personal fields permanently at any time (with pseudonymized GST ledger lines preserved strictly per Section 8(7) tax law).",
  },
] as const;

export default function PrivacyPage() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 820 }}>
        <div className="eyebrow">DPDP Act (2023) · Updated Nov 2026</div>
        <h1
          className="display"
          style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", margin: "8px 0 10px" }}
        >
          Privacy Policy
        </h1>
        <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
          Plain-language privacy commitments built for fast regional event access and full user control.
        </p>

        <div style={{ display: "grid", gap: 14 }}>
          {PRIVACY_SECTIONS.map((item) => (
            <article
              key={item.code}
              className="glass"
              style={{
                padding: 22,
                borderRadius: 12,
                display: "grid",
                gap: 6,
              }}
            >
              <span className="tabular" style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)" }}>
                {item.code}
              </span>
              <h2 className="display" style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
                {item.title}
              </h2>
              <p style={{ fontSize: 14, lineHeight: 1.65, color: "var(--secondary)", margin: 0 }}>
                {item.body}
              </p>
            </article>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
          <Link href="/profile" className="mint-button chamfer-button">
            Manage DPDP controls
          </Link>
          <Link href="/" className="ghost-button">
            Back to discovery
          </Link>
        </div>
      </div>
    </section>
  );
}
