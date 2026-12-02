import Link from "next/link";
import { Compass } from "lucide-react";
import { HostPortalShell } from "@tick8s/ui";

export default function DepartmentNotFound() {
  return (
    <HostPortalShell className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-6 text-center shadow-[var(--fy-shadow)]">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--host-mint-bg)] text-[var(--host-mint)]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="font-mono mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--host-mint)]">
          404 · Page Not Found
        </p>
        <h1 className="font-display mt-1 text-xl font-bold text-[var(--host-text-primary)]">
          We couldn&apos;t find that team page
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--host-text-muted)]">
          Check the event code or pick your team from the main directory.
        </p>
        <div className="mt-6 flex justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--host-mint-fill)] px-5 text-sm font-bold text-[var(--host-mint-ink)] no-underline"
          >
            Back to Teams
          </Link>
        </div>
      </div>
    </HostPortalShell>
  );
}
