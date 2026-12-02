import Link from "next/link";
import { Wallet } from "lucide-react";
import { HostPortalShell } from "@tick8s/ui";

export default function PromoterNotFound() {
  return (
    <HostPortalShell className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-6 text-center shadow-[var(--fy-shadow)]">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--host-mint-bg)] text-[var(--host-mint)]">
          <Wallet className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="font-mono mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--host-mint)]">
          404 · Page Not Found
        </p>
        <h1 className="font-display mt-1 text-xl font-bold text-[var(--host-text-primary)]">
          That promoter page doesn&apos;t exist
        </h1>
        <p className="mt-2 text-sm text-[var(--host-text-muted)]">
          Head back to your main sales hub to view referrals, cash limits, and UPI QRs.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--host-mint-fill)] px-5 text-sm font-bold text-[var(--host-mint-ink)] no-underline"
          >
            Go to Sales Hub
          </Link>
        </div>
      </div>
    </HostPortalShell>
  );
}
