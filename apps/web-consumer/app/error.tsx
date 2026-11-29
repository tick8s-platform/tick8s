"use client";

import Link from "next/link";
import { useEffect } from "react";
import { WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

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
      style={{ minHeight: "70dvh", display: "flex", alignItems: "center" }}
    >
      <div className="page-frame" style={{ maxWidth: 600, textAlign: "center" }}>
        <div
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 56,
            height: 56,
            clipPath: "var(--chamfer)",
            background: "rgba(255, 51, 102, 0.12)",
            border: "1px solid rgba(255, 51, 102, 0.28)",
            color: "var(--crimson)",
            marginBottom: 24,
          }}
        >
          <WarningCircle size={26} weight="bold" />
        </div>

        <h1
          className="display"
          style={{
            fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
            marginBottom: 12,
          }}
        >
          Something went sideways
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
          <Button type="button" variant="default" size="lg" onClick={reset}>
            Try again
          </Button>
          <Button variant="secondary" size="lg" render={<Link href="/" />}>
            Go home
          </Button>
        </div>
      </div>
    </section>
  );
}
