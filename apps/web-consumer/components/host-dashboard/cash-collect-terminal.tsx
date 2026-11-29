"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, KeyRound, ShieldAlert } from "lucide-react";
import { useHostDashboard } from "./host-dashboard-context";
import { HostEmptyState, HostSelect, HostStatusBadge, formatInr } from "./host-ui";
import { cn } from "@/lib/utils";

export function CashCollectTerminal() {
  const { promoters, settlePromoterOtp } = useHostDashboard();

  const pendingPromoters = useMemo(
    () =>
      [...promoters]
        .filter((p) => p.currentFloatInr > 0)
        .sort((a, b) => b.currentFloatInr - a.currentFloatInr),
    [promoters],
  );

  const [selectedId, setSelectedId] = useState<string>(
    pendingPromoters[0]?.id ?? promoters[0]?.id ?? "",
  );
  const [handoverCode, setHandoverCode] = useState("");
  const [cashCounted, setCashCounted] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const activePromoter =
    promoters.find((p) => p.id === selectedId) ??
    pendingPromoters[0] ??
    promoters[0] ??
    null;

  useEffect(() => {
    if (activePromoter) {
      setSelectedId(activePromoter.id);
      setCashCounted(
        activePromoter.currentFloatInr > 0
          ? String(activePromoter.currentFloatInr)
          : "",
      );
    }
  }, [activePromoter?.id, activePromoter?.currentFloatInr]);

  const expectedCash = activePromoter?.currentFloatInr ?? 0;
  const countedNum = Number(cashCounted || 0);
  const variance = countedNum - expectedCash;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePromoter) return;
    setFeedback(null);
    if (!/^\d{6}$/.test(handoverCode.trim())) {
      setFeedback({
        type: "err",
        text: "Enter the 6-digit handover code shown on the promoter's phone.",
      });
      return;
    }
    setSubmitting(true);
    try {
      const collected = countedNum > 0 ? countedNum : expectedCash;
      await settlePromoterOtp(activePromoter.id, handoverCode.trim(), collected);
      setFeedback({
        type: "ok",
        text: `Collected ${formatInr(Math.min(expectedCash, collected))} from ${activePromoter.name} and updated Host Safe.`,
      });
      setHandoverCode("");
    } catch (err) {
      setFeedback({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not verify 6-digit handover code.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Cash collection terminal"
      className="host-focal-card rounded-xl p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <KeyRound size={16} className="text-[var(--host-mint)]" aria-hidden="true" />
            <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
              Cash Collection Terminal
            </h2>
          </div>
          <p className="mt-1 text-[12.5px] text-[var(--host-text-muted)]">
            Count physical notes first, then enter the 6-digit handover code from the promoter&apos;s app.
          </p>
        </div>

        <HostStatusBadge tone="mint">Mutual handover lock</HostStatusBadge>
      </div>

      {!activePromoter ? (
        <HostEmptyState
          icon={<KeyRound size={18} />}
          title="No promoters assigned"
          description="Invite field promoters below to issue cash quotas and collect settlements."
        />
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Step 1: Select Promoter */}
            <div>
              <label
                htmlFor="cash-promoter-select"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                1. Promoter handing over cash
              </label>
              <HostSelect
                id="cash-promoter-select"
                size="sm"
                ariaLabel="Promoter handing over cash"
                value={activePromoter.id}
                onChange={(val) => {
                  const next = promoters.find((p) => p.id === val);
                  setSelectedId(val);
                  setFeedback(null);
                  setCashCounted(
                    next && next.currentFloatInr > 0
                      ? String(next.currentFloatInr)
                      : "",
                  );
                }}
                options={promoters.map((p) => ({
                  value: p.id,
                  label: `${p.name} · Holding ${formatInr(p.currentFloatInr)}`,
                }))}
              />
            </div>

            {/* Step 2: Cash Counted */}
            <div>
              <label
                htmlFor="cash-counted-input"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                2. Physical cash counted (INR)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[13px] text-[var(--host-text-muted)]">
                  ₹
                </span>
                <input
                  id="cash-counted-input"
                  type="number"
                  min={0}
                  value={cashCounted}
                  onChange={(e) => setCashCounted(e.target.value)}
                  placeholder="0"
                  className="w-full h-11 sm:h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] pl-7 pr-3 font-mono text-[14px] font-semibold text-[var(--host-text-primary)] host-tabular outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              {expectedCash > 0 && cashCounted !== "" && variance !== 0 && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[var(--host-amber)]">
                  <ShieldAlert size={13} className="shrink-0" aria-hidden="true" />
                  <span>
                    Variance of {variance > 0 ? "+" : ""}
                    {formatInr(variance)} vs ledger
                  </span>
                </p>
              )}
            </div>

            {/* Step 3: 6-Digit Handover Code */}
            <div>
              <label
                htmlFor="cash-otp-input"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                3. 6-digit handover code
              </label>
              <input
                id="cash-otp-input"
                inputMode="numeric"
                maxLength={6}
                value={handoverCode}
                onChange={(e) =>
                  setHandoverCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="6-digit code"
                className="w-full h-11 sm:h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-center font-mono text-[16px] font-bold tracking-[0.35em] text-[var(--host-mint)] placeholder:tracking-normal placeholder:text-[12.5px] placeholder:font-normal placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--host-border-card)] pt-3.5">
            <div className="text-[12.5px] text-[var(--host-text-muted)]">
              Expected in hand:{" "}
              <span className="font-mono font-semibold text-[var(--host-amber)] host-tabular">
                {formatInr(expectedCash)}
              </span>
              {" · "}
              Daily cap:{" "}
              <span className="font-mono text-[var(--host-text-secondary)] host-tabular">
                {formatInr(activePromoter.maxDailyFloatInr)}
              </span>
            </div>

            <button
              type="submit"
              disabled={
                submitting ||
                handoverCode.length !== 6 ||
                expectedCash === 0
              }
              className={cn(
                "host-fy-primary inline-flex h-10 items-center gap-2 rounded-full px-5 font-display text-[13px] font-semibold disabled:opacity-40",
              )}
            >
              {submitting ? "Verifying code..." : "Confirm Cash Received"}
            </button>
          </div>

          {feedback && (
            <div
              role={feedback.type === "err" ? "alert" : "status"}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[12.5px]",
                feedback.type === "ok"
                  ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                  : "border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)]",
              )}
            >
              {feedback.type === "ok" ? (
                <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
