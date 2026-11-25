import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions · tick8's",
  description:
    "Ticket holds, 2.5% transparent pricing, rotating TOTP entry rules, squad splits, and cancellation refunds.",
};

const TERMS_SECTIONS = [
  {
    code: "01 · INVENTORY HOLDS",
    title: "15-minute checkout & 30-minute squad locks",
    body: "Standard UPI checkouts reserve seats for 15 minutes; Squad Split rooms hold inventory for 30 minutes while friends settle shares. Unpaid holds expire automatically and return to public supply.",
  },
  {
    code: "02 · GATE VALIDATION",
    title: "15-second rotating TOTP entry",
    body: "Each pass carries an AES-encrypted TOTP secret paired with a single-use Ed25519 gate token refreshing every 15 seconds. Static screenshots, forwarded images, or already-scanned passes are rejected at turnstiles.",
  },
  {
    code: "03 · TRANSPARENT FEES",
    title: "Flat 2.5% platform split + 18% GST on fee",
    body: "Tick8's charges a flat 2.5% platform fee plus statutory 18% GST on the fee component only, displayed upfront before payment with zero hidden surge charges.",
  },
  {
    code: "04 · CANCELLATIONS & REFUNDS",
    title: "Direct UPI & source reversals",
    body: "If an organizer cancels or reschedules an event, refunds return automatically to the originating UPI handle or payment source via Razorpay without manual claims.",
  },
] as const;

export default function TermsPage() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 820 }}>
        <div className="eyebrow">Legal · Updated Nov 2026</div>
        <h1
          className="display"
          style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", margin: "8px 0 10px" }}
        >
          Terms &amp; Conditions
        </h1>
        <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
          Clear ticketing, gate security, and fee rules governing passes issued on Tick8&apos;s.
        </p>

        <div style={{ display: "grid", gap: 14 }}>
          {TERMS_SECTIONS.map((item) => (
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
          <Link href="/help" className="ghost-button">
            Help &amp; FAQs
          </Link>
          <Link href="/" className="mint-button chamfer-button">
            Back to discovery
          </Link>
        </div>
      </div>
    </section>
  );
}
