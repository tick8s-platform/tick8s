"use client";

import { CaretRight } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useHostDashboard } from "./host-dashboard-context";
import { HostStatusBadge, formatInr } from "./host-ui";
import { cn } from "@/lib/utils";

interface ActionItem {
  id: string;
  title: string;
  detail: string;
  tone: "amber" | "mint" | "neutral";
  ctaLabel: string;
  onAction: () => void;
}

export function ActionNeededCard() {
  const router = useRouter();
  const {
    summary,
    promoters,
    setOtpModalPromoter,
    setCompModalOpen,
    setNocModalOpen,
  } = useHostDashboard();

  if (!summary) return null;

  const topCashPromoter = [...promoters].sort(
    (a, b) => b.currentFloatInr - a.currentFloatInr,
  )[0];
  const pendingPromotersCount = promoters.filter(
    (p) => p.currentFloatInr > 0,
  ).length;

  const nearCapTier = summary.tiers.find(
    (t) =>
      t.totalCapacity > 0 &&
      t.seatsSold < t.totalCapacity &&
      t.seatsSold / t.totalCapacity >= 0.75,
  );

  const actions: ActionItem[] = [
    {
      id: "collect-cash",
      title:
        summary.cashFloatingInr > 0
          ? `Collect ${formatInr(summary.cashFloatingInr)} cash`
          : "All promoter cash collected",
      detail:
        pendingPromotersCount > 0 && topCashPromoter
          ? `${pendingPromotersCount} promoters · Top: ${topCashPromoter.name}`
          : "All promoter cash collected",
      tone: summary.cashFloatingInr > 0 ? "amber" : "mint",
      ctaLabel: summary.cashFloatingInr > 0 ? "Collect" : "View",
      onAction: () => {
        if (topCashPromoter && topCashPromoter.currentFloatInr > 0) {
          setOtpModalPromoter(topCashPromoter);
        } else {
          router.push("/host/dashboard/promoters");
        }
      },
    },
    {
      id: "tier-nudge",
      title: nearCapTier
        ? `${nearCapTier.name} is ${Math.round((nearCapTier.seatsSold / nearCapTier.totalCapacity) * 100)}% sold`
        : "Review ticket prices",
      detail: nearCapTier
        ? "Raise next tier price or save gate tickets"
        : "All ticket types are open for booking",
      tone: nearCapTier ? "amber" : "neutral",
      ctaLabel: "Tickets",
      onAction: () => router.push("/host/dashboard/events"),
    },
    {
      id: "vip-guestlist",
      title: "VIP & Sponsor Passes",
      detail: "Send entry passes to artists & press",
      tone: "mint",
      ctaLabel: "Send pass",
      onAction: () => setCompModalOpen(true),
    },
    {
      id: "police-noc",
      title: "Police Permission (NOC)",
      detail: "Download signed crowd plan letter",
      tone: "neutral",
      ctaLabel: "Download",
      onAction: () => setNocModalOpen(true),
    },
  ];

  const urgentCount = actions.filter((a) => a.tone === "amber").length;

  return (
    <section
      aria-label="To do today"
      className="host-card rounded-2xl p-5 flex flex-col justify-between gap-4 h-full"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)]">
            To Do Now
          </h2>
          <HostStatusBadge tone={urgentCount > 0 ? "amber" : "neutral"}>
            {urgentCount > 0 ? `${urgentCount} priority` : `${actions.length} ready`}
          </HostStatusBadge>
        </div>

        <div className="mt-3 divide-y divide-[var(--host-border-subtle)]">
          {actions.map((item) => {
            const dotColor =
              item.tone === "amber"
                ? "bg-[var(--host-amber)]"
                : item.tone === "mint"
                  ? "bg-[var(--host-mint)]"
                  : "bg-[var(--host-text-dim)]";
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onAction}
                className="group host-row-interactive w-full min-h-[56px] flex items-center justify-between gap-3 py-2.5 text-left rounded-xl px-2.5 -mx-2.5"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 h-2 w-2 rounded-full shrink-0",
                      dotColor,
                      item.tone === "amber" && "host-pulse-dot",
                    )}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-[var(--host-text-primary)]">
                      {item.title}
                    </div>
                    <div className="truncate text-[11.5px] text-[var(--host-text-muted)]">
                      {item.detail}
                    </div>
                  </div>
                </div>
                <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 text-[11.5px] font-semibold text-[var(--host-text-secondary)] transition-[border-color,color,background-color] duration-150 group-hover:border-[var(--host-border-strong)] group-hover:text-[var(--host-text-primary)]">
                  <span>{item.ctaLabel}</span>
                  <CaretRight
                    size={12}
                    weight="bold"
                    className="text-[var(--host-text-dim)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--host-text-primary)]"
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--host-border-subtle)] pt-3 flex items-center justify-between text-[12px] text-[var(--host-text-muted)]">
        <span>Show-day checklist</span>
        <button
          type="button"
          onClick={() => router.push("/host/dashboard/plan")}
          className="font-medium text-[var(--host-text-secondary)] hover:text-[var(--host-text-primary)] hover:underline"
        >
          Open Project Plan
        </button>
      </div>
    </section>
  );
}
