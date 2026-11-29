"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Banknote, Check, Copy, Download, Settings } from "lucide-react";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import { useHostOsModules } from "@/components/host-dashboard/host-os-modules-context";
import {
  CountUp,
  Magnetic,
  MotionCard,
  ViewHead,
  viewV,
} from "@/components/host-dashboard/host-motion";
import {
  HostEmptyState,
  HostStatusBadge,
  formatInr,
} from "@/components/host-dashboard/host-ui";

export default function FinancesPage() {
  const { summary, activeEvent } = useHostDashboard();
  const { payouts, vendors, bankSettings } = useHostOsModules();
  const [copiedUtrId, setCopiedUtrId] = useState<string | null>(null);

  const gross = summary?.grossRevenueInr ?? 0;
  const feeTotal = Math.max(0, gross - (summary?.netPayoutInr ?? gross));
  const netTicketEarnings = summary?.netPayoutInr ?? 0;
  const vendorObligations = vendors.reduce(
    (acc, v) => acc + Math.max(0, v.quotedInr - v.advancePaidInr),
    0,
  );

  const exportLedgerCsv = () => {
    const header = [
      "Payout Ref",
      "Date",
      "Gross INR",
      "Platform Fee INR",
      "GST INR",
      "Net Transfer INR",
      "Status",
      "UTR",
    ];
    const rows = payouts.map((p) => [
      p.reference,
      p.settledAt,
      p.grossInr,
      p.platformFeeInr,
      p.gstInr,
      p.netTransferInr,
      p.status,
      p.utrNumber ?? "Scheduled",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeEvent?.slug ?? "tick8s"}-payout-ledger.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyUtr = (id: string, utr: string) => {
    void navigator.clipboard?.writeText(utr);
    setCopiedUtrId(id);
    window.setTimeout(() => setCopiedUtrId(null), 1600);
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Finances & Payouts"
        id="host-h-finances"
        sub="Settlement bank profile, GST breakdown, and UTR payout ledger."
      >
        <Magnetic className="host-fy-primary" onClick={exportLedgerCsv}>
          <Download size={16} aria-hidden="true" />
          Export Ledger CSV
        </Magnetic>
      </ViewHead>

      {/* Bento KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MotionCard as="article" lift className="host-fy-hero border-0 flex flex-col justify-between min-h-[136px]">
          <span className="text-[13px] font-medium text-[#d8f3e3]">Gross Ticket Revenue</span>
          <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] host-tabular">
            <CountUp value={gross} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[#b9e6cb]">
            Before platform &amp; GST splits
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[136px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Net Ticket Earnings</span>
          <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--fy-text)] host-tabular">
            <CountUp value={netTicketEarnings} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            After {formatInr(feeTotal)} platform + GST
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[136px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Vendor Balance Due</span>
          <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--host-amber)] host-tabular">
            <CountUp value={vendorObligations} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Across {vendors.length} contracted vendors
          </span>
        </MotionCard>
      </div>

      {/* Top Split: Verified Bank Card + Financial Waterfall */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section
          aria-label="Settlement bank profile"
          className="lg:col-span-5 host-focal-card rounded-xl p-5 flex flex-col justify-between gap-5"
        >
          <div>
            <HostStatusBadge
              tone={bankSettings.kycVerified ? "mint" : "amber"}
            >
              <BadgeCheck size={13} aria-hidden="true" />
              <span>
                {bankSettings.kycVerified ? "Bank Verified" : "KYC Pending"}
              </span>
            </HostStatusBadge>
            <h2 className="mt-3 font-display text-[17px] font-bold text-[var(--host-text-primary)] break-words">
              {bankSettings.legalEntityName}
            </h2>
            <p className="mt-0.5 font-mono text-[12px] text-[var(--host-text-muted)]">
              GSTIN: {bankSettings.gstin}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 space-y-2.5 text-[12.5px]">
            <div className="flex justify-between gap-3">
              <span className="text-[var(--host-text-dim)]">Settlement bank</span>
              <span className="font-medium text-[var(--host-text-primary)] text-right">
                {bankSettings.bankName}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[var(--host-text-dim)]">Account / IFSC</span>
              <span className="font-mono text-[var(--host-text-primary)] text-right">
                {bankSettings.accountMask} · {bankSettings.ifscCode}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[var(--host-text-dim)]">UPI payout ID</span>
              <span className="font-mono text-[var(--host-mint)] text-right break-all">
                {bankSettings.upiVpa}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[var(--host-text-dim)]">Auto settlement</span>
              <span className="text-[var(--host-text-primary)] text-right">
                {bankSettings.payoutCycle}
              </span>
            </div>
          </div>

          <Link
            href="/host/dashboard/settings"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)] hover:border-[var(--host-mint-border)]"
          >
            <Settings size={13} aria-hidden="true" />
            <span>Edit Bank &amp; Tax Profile</span>
          </Link>
        </section>

        <section
          aria-label="Event earnings waterfall"
          className="lg:col-span-7 host-card rounded-xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                Event Earnings Waterfall
              </h2>
              <p className="text-[12px] text-[var(--host-text-dim)]">
                Transparent platform fee, GST, and remaining vendor payables.
              </p>
            </div>
            <button
              type="button"
              onClick={exportLedgerCsv}
              disabled={payouts.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12px] font-medium text-[var(--host-text-secondary)] transition-colors hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)] disabled:opacity-40"
            >
              <Download size={13} aria-hidden="true" />
              <span>Download CSV</span>
            </button>
          </div>

          <div className="divide-y divide-[var(--host-border-subtle)] text-[13px]">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[var(--host-text-secondary)]">
                Gross Ticket Sales (All Channels)
              </span>
              <span className="font-mono font-bold text-[var(--host-text-primary)] host-tabular whitespace-nowrap">
                {formatInr(gross)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[var(--host-text-muted)]">
                Tick8&apos;s Platform Fee &amp; GST on Fee
              </span>
              <span className="font-mono text-[var(--host-crimson-text)] host-tabular whitespace-nowrap">
                {feeTotal > 0 ? `-${formatInr(feeTotal)}` : formatInr(0)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="font-semibold text-[var(--host-mint)]">
                Your Net Ticket Earnings
              </span>
              <span className="font-mono text-[16px] font-bold text-[var(--host-mint)] host-tabular whitespace-nowrap">
                {formatInr(netTicketEarnings)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[var(--host-text-muted)]">
                Unsettled Cash Held by Promoters
              </span>
              <span className="font-mono text-[var(--host-amber)] host-tabular whitespace-nowrap">
                {formatInr(summary?.cashFloatingInr ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[var(--host-text-muted)]">
                Remaining Vendor Balance Due
              </span>
              <span className="font-mono text-[var(--host-text-secondary)] host-tabular whitespace-nowrap">
                {formatInr(vendorObligations)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Bank Payout History Table */}
      <section
        aria-label="Bank settlement transfers"
        className="host-card rounded-xl overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--host-border-card)] px-5 py-4">
          <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
            Bank Settlement Transfers
          </h2>
          <span className="font-mono text-[11.5px] text-[var(--host-text-dim)]">
            Direct IMPS / NEFT payouts
          </span>
        </div>

        {payouts.length === 0 ? (
          <div className="p-5">
            <HostEmptyState
              icon={<Banknote size={18} />}
              title="No bank settlements initiated yet"
              description="Confirmed online UPI ticket batches settle automatically on your T+2 payout schedule."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[11px] font-medium text-[var(--host-text-dim)]">
                  <th className="py-3 pl-5 pr-3">Reference</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3 text-right">Gross Batch</th>
                  <th className="py-3 px-3 text-right">Fee + GST</th>
                  <th className="py-3 px-3 text-right">Net Settled</th>
                  <th className="py-3 px-3">Bank UTR</th>
                  <th className="py-3 pl-3 pr-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--host-border-subtle)]">
                {payouts.map((pay) => (
                  <tr
                    key={pay.id}
                    className="transition-colors hover:bg-[var(--host-bg-raised)]"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono font-semibold text-[var(--host-text-primary)] whitespace-nowrap">
                      {pay.reference}
                    </td>
                    <td className="py-3.5 px-3 text-[var(--host-text-secondary)] whitespace-nowrap">
                      {pay.settledAt}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-secondary)] host-tabular whitespace-nowrap">
                      {formatInr(pay.grossInr)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-muted)] host-tabular whitespace-nowrap">
                      -{formatInr(pay.platformFeeInr + pay.gstInr)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-[var(--host-mint)] host-tabular whitespace-nowrap">
                      {formatInr(pay.netTransferInr)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11.5px] text-[var(--host-text-muted)] whitespace-nowrap">
                      {pay.utrNumber ? (
                        <button
                          type="button"
                          onClick={() => copyUtr(pay.id, pay.utrNumber!)}
                          className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                          title="Copy UTR number"
                        >
                          <span>{pay.utrNumber}</span>
                          {copiedUtrId === pay.id ? (
                            <Check size={11} className="text-[var(--host-mint)]" aria-hidden="true" />
                          ) : (
                            <Copy size={11} className="text-[var(--host-text-dim)]" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <span className="text-[var(--host-text-dim)]">Pending cycle</span>
                      )}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <HostStatusBadge
                        tone={pay.status === "settled" ? "mint" : "amber"}
                      >
                        {pay.status === "settled" ? "Settled" : "Scheduled"}
                      </HostStatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </motion.div>
  );
}
