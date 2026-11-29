"use client";

import Link from "next/link";
import { UsersThree } from "@phosphor-icons/react";
import type { OrganizerPromoterItemDto } from "@tick8s/types";
import { useHostDashboard } from "./host-dashboard-context";
import { HostEmptyState, HostStatusBadge, formatInr } from "./host-ui";

export function PromoterLedgerPreview({
  promoters,
}: {
  promoters: OrganizerPromoterItemDto[];
}) {
  const { setOtpModalPromoter } = useHostDashboard();

  return (
    <section
      aria-label="Promoter cash"
      className="host-card rounded-2xl p-5 flex flex-col justify-between gap-4 h-full"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)]">
            Promoter Cash
          </h2>
          <Link
            href="/host/dashboard/promoters"
            className="text-[12px] font-medium text-[var(--host-text-secondary)] hover:text-[var(--host-text-primary)] hover:underline"
          >
            View all
          </Link>
        </div>

        {promoters.length === 0 ? (
          <HostEmptyState
            icon={<UsersThree size={19} weight="duotone" />}
            title="No promoters added"
            description="Invite promoters to track their cash sales and handover codes."
            action={
              <Link
                href="/host/dashboard/promoters"
                className="inline-flex h-9 items-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)]"
              >
                Invite Promoter
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--host-border-subtle)] text-[11px] font-medium text-[var(--host-text-dim)]">
                  <th className="pb-2.5 pr-3">Promoter</th>
                  <th className="pb-2.5 px-2 text-right">Cash Sales</th>
                  <th className="pb-2.5 pl-2 text-right">Handover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--host-border-subtle)]">
                {promoters.slice(0, 4).map((promoter) => {
                  const isPending = promoter.currentFloatInr > 0;
                  return (
                    <tr
                      key={promoter.id}
                      className="transition-colors hover:bg-[var(--host-bg-raised)]"
                    >
                      <td className="py-2.5 pr-3 min-w-0 max-w-[160px]">
                        <div className="truncate font-medium text-[var(--host-text-primary)]">
                          {promoter.name}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--host-text-dim)]">
                          {promoter.referralCode}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-[var(--host-text-secondary)] host-tabular whitespace-nowrap">
                        {formatInr(promoter.cashCollectedInr)}
                      </td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => setOtpModalPromoter(promoter)}
                            className="inline-flex min-h-[32px] items-center rounded-md border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] px-2.5 font-mono text-[11px] font-semibold text-[var(--host-amber)] transition-colors hover:opacity-90 host-tabular"
                            title={`Collect ${formatInr(promoter.currentFloatInr)} from ${promoter.name}`}
                          >
                            Collect {formatInr(promoter.currentFloatInr)}
                          </button>
                        ) : (
                          <HostStatusBadge tone="neutral">Cleared</HostStatusBadge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="border-t border-[var(--host-border-subtle)] pt-3 flex items-center justify-between text-[12px] text-[var(--host-text-muted)]">
        <span>Active agents</span>
        <span className="font-mono font-semibold text-[var(--host-text-primary)] host-tabular">
          {promoters.length} on roster
        </span>
      </div>
    </section>
  );
}
