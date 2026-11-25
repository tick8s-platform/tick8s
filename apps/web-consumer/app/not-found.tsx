import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page Not Found · tick8's" };

export default function NotFoundPage() {
  return (
    <section
      className="page-top section"
      style={{ minHeight: "70vh", display: "flex", alignItems: "center" }}
    >
      <div className="page-frame" style={{ maxWidth: 640, textAlign: "center" }}>
        {/* Large ticket stub visual */}
        <div
          aria-hidden
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 96,
            height: 96,
            borderRadius: "50%",
            background: "rgba(0, 255, 163, 0.08)",
            border: "1px solid rgba(0, 255, 163, 0.2)",
            marginBottom: 28,
          }}
        >
          <span
            className="tabular"
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: "var(--mint)",
              letterSpacing: "-0.04em",
            }}
          >
            404
          </span>
        </div>

        <h1
          className="display"
          style={{
            fontSize: "clamp(2rem, 5vw, 3rem)",
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            marginBottom: 14,
          }}
        >
          This ticket stub is empty.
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
          <Link href="/search" className="mint-button chamfer-button">
            Browse live events
          </Link>
          <Link href="/" className="ghost-button">
            Home
          </Link>
        </div>
      </div>
    </section>
  );
}
