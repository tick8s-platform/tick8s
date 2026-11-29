import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HelpFaqAccordion } from "../../components/help-faq-accordion";

export const metadata: Metadata = {
  title: "Help & Organizer Desk · tick8's",
  description:
    "Support, FAQs, 24/7 WhatsApp concierge, grievance desk, and organizer onboarding for tick8's.",
};

export default function HelpPage() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 820, display: "grid", gap: 40 }}>
        {/* Header */}
        <header>
          <h1
            className="display"
            style={{
              fontSize: "clamp(1.85rem, 3.8vw, 2.7rem)",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              margin: "0 0 12px",
            }}
          >
            Help and support desk
          </h1>
          <p
            style={{
              color: "var(--secondary)",
              fontSize: 15,
              lineHeight: 1.65,
              maxWidth: 600,
              margin: 0,
            }}
          >
            Need help with a UPI pass, offline gate sync, or hosting an event in Sasaram, Dehri, Gaya, or Patna? Reach our team directly or check the answers below.
          </p>
        </header>

        {/* Direct Contacts (Ruled Strip) */}
        <div
          id="support"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
            paddingTop: 24,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            scrollMarginTop: 88,
          }}
        >
          {[
            {
              label: "Attendee support",
              value: "support@tick8s.in",
              sub: "9 AM to 10 PM IST, 7 days",
              href: "mailto:support@tick8s.in",
            },
            {
              label: "Host onboarding",
              value: "hosts@tick8s.in",
              sub: "Rohtas, Magadh, and Patna active",
              href: "mailto:hosts@tick8s.in",
            },
            {
              label: "Press and partnerships",
              value: "press@tick8s.in",
              sub: "Media kit, campus fests, NGOs",
              href: "mailto:press@tick8s.in",
            },
          ].map((card) => (
            <a
              key={card.label}
              href={card.href}
              style={{
                display: "grid",
                gap: 4,
                padding: "8px 0",
                textDecoration: "none",
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 500, color: "var(--muted)" }}>
                {card.label}
              </div>
              <div
                className="tabular"
                style={{ fontSize: 15, fontWeight: 600, color: "var(--mint)" }}
              >
                {card.value}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--secondary)" }}>
                {card.sub}
              </div>
            </a>
          ))}
        </div>

        {/* 24/7 WhatsApp Concierge & Grievance Desk */}
        <div
          id="concierge"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 28,
            paddingTop: 28,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            scrollMarginTop: 88,
          }}
        >
          <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
            <h2 className="display" style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>
              24/7 WhatsApp concierge
            </h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
              Stuck at a stadium gate, waiting on a UPI hold release, or recovering an offline TOTP pass? Message our round-the-clock concierge desk.
            </p>
            <div style={{ marginTop: 4 }}>
              <Button
                variant="default"
                size="lg"
                render={
                  <a
                    href="https://wa.me/918000084258?text=Hi%20Tick8s%20Concierge%2C%20I%20need%20help%20with%20my%20pass."
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                Open WhatsApp concierge
              </Button>
            </div>
          </div>

          <div id="grievance" style={{ display: "grid", gap: 8, alignContent: "start", scrollMarginTop: 88 }}>
            <h2 className="display" style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>
              Grievance redressal desk
            </h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
              Grievance Officer: Tick8&apos;s Entertainment Services Pvt. Ltd., Ward 5, Sasaram, Rohtas, Bihar 821115. Acknowledgement within 24 hours; resolution within 7 business days.
            </p>
            <div style={{ marginTop: 4 }}>
              <Button
                variant="secondary"
                size="lg"
                render={
                  <a href="mailto:grievance@tick8s.in?subject=Tick8s%20Grievance%20Escalation" />
                }
              >
                grievance@tick8s.in
              </Button>
            </div>
          </div>
        </div>

        {/* Organizer onboarding anchor */}
        <div
          id="organizers"
          style={{
            paddingTop: 28,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            scrollMarginTop: 88,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: 520 }}>
            <h2 className="display" style={{ fontSize: 19, fontWeight: 600, margin: "0 0 6px" }}>
              Launch event passes in 48 hours at 6–7% platform split
            </h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
              Built for college fests, dandiya grounds, and live auditoriums with offline gate mesh and SDO NOC tooling.
            </p>
          </div>
          <Button variant="default" size="lg" render={<Link href="/host" />}>
            Switch to Host
          </Button>
        </div>

        {/* FAQ accordion */}
        <div id="faqs" style={{ scrollMarginTop: 88 }}>
          <HelpFaqAccordion />
        </div>

        {/* Media kit anchor */}
        <div
          id="media-kit"
          style={{
            paddingTop: 28,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            scrollMarginTop: 88,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div className="display" style={{ fontSize: 16, fontWeight: 600, marginBottom: 2 }}>
              Press and brand assets
            </div>
            <div className="muted" style={{ fontSize: 13.5 }}>
              Download vector wordmarks and district campaign kits via press@tick8s.in.
            </div>
          </div>
          <Button
            variant="secondary"
            size="lg"
            render={<a href="/assets/brand/logo-teal.svg" download />}
          >
            Download SVG logo
          </Button>
        </div>

        {/* Bottom links */}
        <div
          style={{
            paddingTop: 24,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Button variant="default" size="lg" render={<Link href="/search" />}>
            Explore live events
          </Button>
          <Button variant="secondary" size="lg" render={<Link href="/privacy" />}>
            Privacy and DPDP
          </Button>
          <Button variant="secondary" size="lg" render={<Link href="/terms" />}>
            Terms
          </Button>
        </div>
      </div>
    </section>
  );
}
