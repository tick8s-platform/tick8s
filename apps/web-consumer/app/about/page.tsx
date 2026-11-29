import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Tick8's · Company, Press & Careers",
  description:
    "Tick8's is a hyperlocal live-event OS built for Tier-2 and Tier-3 India, starting in Sasaram, Rohtas, Gaya, and Patna.",
};

const PILLARS = [
  {
    title: "6–7% platform split, ₹0 setup",
    body: "Organizers keep 93–94% of ticket sales with automated Razorpay Route payouts and SAC 9996 GST receipts.",
  },
  {
    title: "0 kbps offline gate sync",
    body: "Passes cached in browser IndexedDB verify via Ed25519 and 15-second rotating TOTP inside dead-zone venues.",
  },
  {
    title: "Rooted in Rohtas and Bihar",
    body: "Serving college fests, dandiya grounds, local comedy circuits, and community causes from Sasaram outward.",
  },
] as const;

const OPEN_ROLES = [
  {
    title: "Campus Growth and Festival Lead",
    location: "Sasaram or Patna · Hybrid",
    summary:
      "Partner with student cultural committees, coaching hubs, and local sound collectives across Bihar.",
  },
  {
    title: "Flutter Offline Mesh Engineer",
    location: "Remote (India)",
    summary:
      "Refine Nearby Connections BLE/Wi-Fi Direct gate sync and Ed25519 QR verification on entry scanners.",
  },
  {
    title: "Full-Stack TypeScript Builder",
    location: "Remote (India)",
    summary:
      "Ship Next.js App Router consumer experiences and Fastify + Supabase + Upstash ticketing primitives.",
  },
] as const;

export default function AboutPage() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 840, display: "grid", gap: 40 }}>
        {/* Company Info */}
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
            Built for the districts big ticket apps ignore
          </h1>
          <p style={{ color: "var(--secondary)", fontSize: 15, lineHeight: 1.65, margin: 0 }}>
            Tick8&apos;s replaces cash receipt books, WhatsApp screenshot chaos, and 15% aggregator fees with a transparent 6–7% UPI Route split and cryptographic offline QR passes for Sasaram, Dehri-on-Sone, Gaya, Aurangabad, and Patna.
          </p>
        </header>

        {/* 3-Column Ruled Strip (No Card Boxes) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 24,
            paddingTop: 24,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          {PILLARS.map((item) => (
            <article key={item.title} style={{ display: "grid", gap: 6 }}>
              <h2 className="display" style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>
                {item.title}
              </h2>
              <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                {item.body}
              </p>
            </article>
          ))}
        </div>

        {/* Press */}
        <section
          id="press"
          style={{
            paddingTop: 28,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            scrollMarginTop: 92,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: 520, display: "grid", gap: 6 }}>
            <h2 className="display" style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>
              Press and media kit
            </h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
              Reach our media desk at{" "}
              <a href="mailto:press@tick8s.in" style={{ color: "var(--mint)", fontWeight: 600 }}>
                press@tick8s.in
              </a>{" "}
              for interviews, district event coverage, and vector wordmarks.
            </p>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <Image
              src="/assets/brand/logo-teal.svg"
              width={96}
              height={32}
              alt="tick8's wordmark"
              style={{ width: 96, height: 32, objectFit: "contain" }}
            />
            <Button
              variant="secondary"
              size="lg"
              render={<a href="/assets/brand/logo-teal.svg" download />}
            >
              Download SVG kit
            </Button>
          </div>
        </section>

        {/* Careers */}
        <section
          id="careers"
          style={{
            paddingTop: 28,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            scrollMarginTop: 92,
            display: "grid",
            gap: 16,
          }}
        >
          <h2 className="display" style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>
            Careers at Tick8&apos;s
          </h2>

          <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
            {OPEN_ROLES.map((role) => (
              <div
                key={role.title}
                style={{
                  padding: "16px 0",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ maxWidth: 560 }}>
                  <h3 className="display" style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>
                    {role.title}
                  </h3>
                  <div className="muted" style={{ fontSize: 12.5, margin: "2px 0 4px" }}>
                    {role.location}
                  </div>
                  <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.55, margin: 0 }}>
                    {role.summary}
                  </p>
                </div>
                <a
                  href={`mailto:careers@tick8s.in?subject=${encodeURIComponent(`Application: ${role.title}`)}`}
                  style={{ color: "var(--mint)", fontSize: 13.5, fontWeight: 600 }}
                >
                  Apply via email
                </a>
              </div>
            ))}
          </div>
        </section>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Button variant="default" size="lg" render={<Link href="/host" />}>
            Switch to Host
          </Button>
          <Button variant="secondary" size="lg" render={<Link href="/help" />}>
            Help and Support
          </Button>
        </div>
      </div>
    </section>
  );
}
