import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page Not Found · tick8's" };

export default function NotFoundPage() {
  return (
    <section
      className="page-top section"
      style={{ minHeight: "70dvh", display: "flex", alignItems: "center" }}
    >
      <div className="page-frame" style={{ maxWidth: 640, textAlign: "center" }}>
        {/* Ticket stub 404 marker */}
        <div
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "10px 22px",
            clipPath: "var(--chamfer)",
            background: "rgba(0, 255, 163, 0.1)",
            border: "1px solid rgba(0, 255, 163, 0.24)",
            marginBottom: 24,
          }}
        >
          <span
            className="tabular"
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: "var(--mint)",
              letterSpacing: "-0.02em",
            }}
          >
            404
          </span>
        </div>

        <h1
          className="display"
          style={{
            fontSize: "clamp(2rem, 5vw, 3rem)",
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.025em",
            marginBottom: 14,
          }}
        >
          This ticket stub is empty
        </h1>

        <p
          style={{
            fontSize: 15,
            color: "var(--muted)",
            lineHeight: 1.65,
            maxWidth: 480,
            margin: "0 auto 32px",
          }}
        >
          The page you&apos;re looking for doesn&apos;t exist. Maybe the event
          ended, the link expired, or the URL is off. Let&apos;s get you back to
          the action.
        </p>

        <div
          style={{
            display: "flex",
            gap: 10,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Button variant="default" size="lg" render={<Link href="/search" />}>
            Browse live events
          </Button>
          <Button variant="secondary" size="lg" render={<Link href="/" />}>
            Home
          </Button>
        </div>
      </div>
    </section>
  );
}
