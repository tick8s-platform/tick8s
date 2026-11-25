import type { Metadata } from "next";
import Link from "next/link";
import { HelpFaqAccordion } from "../../components/help-faq-accordion";

export const metadata: Metadata = {
  title: "Help & Organizer Desk · tick8's",
  description:
    "Support, FAQs, and organizer onboarding for tick8's — Bihar's zero-markup live event platform.",
};

export default function HelpPage() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 820 }}>
        {/* Header */}
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Support & Organizer Desk
        </div>
        <h1
          className="display"
          style={{
            fontSize: "clamp(2rem, 4.5vw, 3rem)",
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            margin: "0 0 14px",
          }}
        >
          We&apos;re here, online or off.
        </h1>
        <p
          style={{
            color: "var(--secondary)",
            fontSize: 15,
            lineHeight: 1.65,
            maxWidth: 600,
            marginBottom: 48,
          }}
        >
          Need help with a UPI pass, offline gate sync, or hosting an event in
          Sasaram, Dehri, Gaya, or Patna? Find answers below or reach us
          directly.
        </p>

        {/* Quick contact cards */}
        <div
          id="support"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
            marginBottom: 52,
            scrollMarginTop: 88,
          }}
        >
          {[
            {
              label: "Attendee Support",
              value: "support@tick8s.in",
              sub: "9 AM – 10 PM IST · 7 days",
              href: "mailto:support@tick8s.in",
            },
            {
              label: "Host Onboarding",
              value: "hosts@tick8s.in",
              sub: "Rohtas · Magadh · Patna active",
              href: "mailto:hosts@tick8s.in",
            },
            {
              label: "Press & Partnerships",
              value: "press@tick8s.in",
              sub: "Media kit, campus fests, NGOs",
              href: "mailto:press@tick8s.in",
            },
          ].map((card) => (
            <a
              key={card.label}
              href={card.href}
              className="glass"
              style={{
                display: "block",
                padding: "20px 20px 16px",
                borderRadius: 12,
                textDecoration: "none",
                transition: "border-color 180ms",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                  marginBottom: 6,
                }}
              >
                {card.label}
              </div>
              <div
                className="tabular"
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "var(--mint)",
                  marginBottom: 4,
                }}
              >
                {card.value}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                {card.sub}
              </div>
            </a>
          ))}
        </div>

        {/* Organizer onboarding anchor */}
        <div
          id="organizers"
          className="glass"
          style={{
            padding: "22px 24px",
            borderRadius: 12,
            marginBottom: 44,
            scrollMarginTop: 88,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: 520 }}>
            <div className="eyebrow" style={{ color: "var(--mint)", marginBottom: 4 }}>
              Host on tick8&apos;s
            </div>
            <h2 className="display" style={{ fontSize: 19, fontWeight: 700, margin: "0 0 6px" }}>
              Launch event passes in 48 hours at 2.5% flat split
            </h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
              Built for college fests, dandiya grounds, and live auditoriums with offline gate mesh and SDO NOC tooling.
            </p>
          </div>
          <a
            href="mailto:hosts@tick8s.in?subject=List%20an%20Event%20on%20tick8's"
            className="mint-button chamfer-button"
          >
            Request host onboarding
          </a>
        </div>

        {/* FAQ accordion */}
        <div id="faqs" style={{ scrollMarginTop: 88 }}>
          <HelpFaqAccordion />
        </div>

        {/* Media kit anchor */}
        <div
          id="media-kit"
          style={{
            marginTop: 40,
            padding: "18px 20px",
            borderRadius: 12,
            background: "rgba(14, 22, 36, 0.72)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            scrollMarginTop: 88,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div className="display" style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>
              Press &amp; brand assets
            </div>
            <div className="muted" style={{ fontSize: 13 }}>
              Download vector wordmarks and district campaign kits via press@tick8s.in.
            </div>
          </div>
          <a href="/assets/brand/logo-teal.svg" download className="ghost-button">
            Download SVG logo
          </a>
        </div>

        {/* CTA */}
        <div
          style={{
            marginTop: 52,
            paddingTop: 32,
            borderTop: "1px solid rgba(255,255,255,0.07)",
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Link href="/search" className="mint-button chamfer-button">
            Explore live events
          </Link>
          <Link href="/privacy" className="ghost-button">
            Privacy & DPDP
          </Link>
          <Link href="/terms" className="ghost-button">
            Terms
          </Link>
        </div>
      </div>
    </section>
  );
}
