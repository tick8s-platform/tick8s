"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to error reporting service if connected
    console.error("[tick8s]", error);
  }, [error]);

  return (
    <section
      className="page-top section"
      style={{ minHeight: "70vh", display: "flex", alignItems: "center" }}
    >
      <div className="page-frame" style={{ maxWidth: 600, textAlign: "center" }}>
        <div
          aria-hidden
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: "rgba(255, 51, 102, 0.1)",
            border: "1px solid rgba(255, 51, 102, 0.25)",
            marginBottom: 24,
          }}
        >
          <span style={{ fontSize: 28 }}>⚡</span>
        </div>

        <h1
          className="display"
          style={{
            fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            marginBottom: 12,
          }}
        >
          Something went sideways.
        </h1>

        <p
          style={{
            fontSize: 14,
            color: "var(--muted)",
            lineHeight: 1.65,
            maxWidth: 440,
            margin: "0 auto 28px",
          }}
        >
          An unexpected error occurred. Your offline passes are safe inside your
          device vault. Try again or head back to the events feed.
        </p>

        {error.digest && (
          <p
            className="tabular"
            style={{
              fontSize: 11,
              color: "var(--muted)",
              marginBottom: 24,
              opacity: 0.5,
            }}
          >
            Error ref: {error.digest}
          </p>
        )}

        <div
          style={{
            display: "flex",
            gap: 10,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={reset}
            className="mint-button chamfer-button"
          >
            Try again
          </button>
          <Link href="/" className="ghost-button">
            Go home
          </Link>
        </div>
      </div>
    </section>
  );
}
