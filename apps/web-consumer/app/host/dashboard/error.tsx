"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { HostButton } from "@/components/host-dashboard/host-ui";

export default function HostDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[tick8s-host-dashboard]", error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="host-card w-full max-w-md p-6 text-center space-y-4">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--host-crimson-bg)] text-[var(--host-crimson-text)]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--host-text-primary)]">
            This dashboard screen ran into a problem
          </h1>
          <p className="mt-2 text-sm text-[var(--host-text-muted)]">
            Reload this section to retry loading live event figures, or return to Overview.
          </p>
          {error.digest ? (
            <p className="font-mono mt-2 text-xs text-[var(--host-text-dim)]">
              Ref: {error.digest}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <HostButton variant="primary" size="md" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </HostButton>
          <Link
            href="/host/dashboard"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 text-sm font-semibold text-[var(--host-text-primary)] no-underline"
          >
            Back to Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
