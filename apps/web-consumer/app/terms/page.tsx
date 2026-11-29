import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Terms & Conditions · tick8's",
  description:
    "Ticket holds, 6–7% transparent pricing, rotating TOTP entry rules, squad discounts, and cancellation refunds.",
};

const TERMS_SECTIONS = [
  {
    id: "holds",
    title: "15-minute checkout seat locks",
    body: "Standard UPI checkouts reserve seats for 15 minutes while you complete payment. Unpaid holds expire automatically and return to public supply.",
  },
  {
    id: "gate",
    title: "15-second rotating TOTP entry",
    body: "Each pass carries an AES-encrypted TOTP secret paired with a single-use Ed25519 gate token refreshing every 15 seconds. Static screenshots, forwarded images, or already-scanned passes are rejected at turnstiles.",
  },
  {
    id: "fees",
    title: "6–7% platform split plus 18% GST on fee",
    body: "Tick8's charges a transparent 6–7% platform fee plus statutory 18% GST on the fee component only, displayed upfront before payment with zero hidden surge charges.",
  },
  {
    id: "refunds",
    title: "Cancellations and direct UPI refunds",
    body: "If an organizer cancels or reschedules an event, refunds return automatically to the originating UPI handle or payment source via Razorpay without manual claims.",
  },
] as const;

export default function TermsPage() {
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
          Terms and conditions
        </h1>
        <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.6, marginBottom: 28 }}>
          Clear ticketing, gate security, and fee rules governing passes issued on Tick8&apos;s (updated Nov 2026).
        </p>

        <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
          {TERMS_SECTIONS.map((item) => (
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
          <Button variant="secondary" size="lg" render={<Link href="/help" />}>
            Help and FAQs
          </Button>
          <Button variant="default" size="lg" render={<Link href="/" />}>
            Back to discovery
          </Button>
        </div>
      </div>
    </section>
  );
}
