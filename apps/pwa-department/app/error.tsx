"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { HostButton, HostPortalShell } from "@tick8s/ui";

export default function DepartmentPortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[tick8s-ops]", error);
  }, [error]);

  return (
    <HostPortalShell className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-6 text-center shadow-[var(--fy-shadow)]">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--host-crimson-bg)] text-[var(--host-crimson-text)]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="font-display mt-4 text-xl font-bold text-[var(--host-text-primary)]">
          Something stopped working
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--host-text-muted)]">
          Your saved offline updates are still safe on this device. Try reloading this view or return to the team directory.
        </p>
        {error.digest ? (
          <p className="font-mono mt-3 text-xs text-[var(--host-text-dim)]">
            Ref: {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <HostButton variant="primary" size="md" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </HostButton>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 text-sm font-semibold text-[var(--host-text-primary)] no-underline hover:border-[var(--host-border-hover)]"
          >
            All Teams
          </Link>
        </div>
      </div>
    </HostPortalShell>
  );
}
