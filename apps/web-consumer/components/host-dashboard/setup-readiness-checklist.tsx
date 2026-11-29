"use client";

import { CheckCircle, Clock } from "@phosphor-icons/react";
import type { OrganizerEventSummaryDto } from "@tick8s/types";
import { useHostDashboard } from "./host-dashboard-context";

export function SetupReadinessChecklist({
  summary,
}: {
  summary: OrganizerEventSummaryDto;
}) {
  const { setNocModalOpen, activeEventId, nocGeneratedMap } = useHostDashboard();
  const nocDone = Boolean(nocGeneratedMap[activeEventId]);

  const items = [
    {
      label: "Event published & live",
      done: summary.status !== "draft",
    },
    {
      label: `Ticket tiers active (${summary.tiers.length})`,
      done: summary.tiers.length > 0,
    },
    {
      label: "Campus promoter quotas",
      done: summary.activePromotersCount > 0,
    },
    {
      label: "Gate scanner nodes",
      done: summary.activeBouncersCount > 0,
    },
    {
      label: "Police / SDO NOC clearance",
      done: nocDone,
      action: () => setNocModalOpen(true),
    },
    {
      label: "Cash float reconciliation",
      done: summary.cashFloatingInr === 0,
    },
  ];

  const completed = items.filter((i) => i.done).length;

  return (
    <div className="host-card rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="font-display text-sm font-semibold text-[var(--host-text-primary)]">
            Setup checklist
          </h2>
          <span className="font-mono text-[11px] text-[var(--host-mint)] bg-[var(--host-mint-soft)] border border-[var(--host-mint-border)] rounded-full px-2 py-0.5">
            {completed}/{items.length}
          </span>
        </div>

        <ul className="space-y-2.5">
          {items.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {item.done ? (
                  <CheckCircle
                    size={17}
                    weight="fill"
                    className="text-[var(--host-mint)] shrink-0"
                  />
                ) : (
                  <Clock size={17} className="text-[var(--host-text-muted)] shrink-0" />
                )}
                <span
                  className={`text-[13px] truncate ${
                    item.done ? "text-[var(--host-text-primary)]" : "text-[var(--host-text-muted)]"
                  }`}
                >
                  {item.label}
                </span>
              </div>

              {item.action && !item.done && (
                <button
                  type="button"
                  onClick={item.action}
                  className="shrink-0 font-mono text-[11px] text-[var(--host-mint)] hover:underline"
                >
                  Generate →
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
