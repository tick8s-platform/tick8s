"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { useHostDashboard } from "./host-dashboard-context";
import { HostDialog, formatInr } from "./host-ui";

export function QuickHandshakeModal() {
  const { otpModalPromoter, setOtpModalPromoter, settlePromoterOtp } =
    useHostDashboard();

  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleClose = () => {
    setOtpModalPromoter(null);
    setOtp("");
    setError(null);
    setDone(false);
  };

  if (!otpModalPromoter) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Enter the 6-digit handover code shown on the promoter's phone.");
      return;
    }
    setSubmitting(true);
    try {
      await settlePromoterOtp(otpModalPromoter.id, otp.trim());
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to verify handover code.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HostDialog
      open={Boolean(otpModalPromoter)}
      onClose={handleClose}
      title="Confirm Cash Handover"
      subtitle="Confirm you received the cash before adding more tickets to their limit"
      icon={<KeyRound size={18} className="text-[var(--host-amber)]" aria-hidden="true" />}
    >
      {done ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[var(--host-mint)] font-semibold text-[13px]">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>Cash collected</span>
            </div>
            <p className="text-[12.5px] text-[var(--host-text-secondary)]">
              {otpModalPromoter.name}&apos;s cash handover has been verified and
              added to your collected cash.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="host-fy-primary w-full h-11 rounded-full font-display text-[14px] font-semibold"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
          <div className="rounded-[16px] border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 space-y-1">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">
              Promoter
            </p>
            <p className="font-display text-[15px] font-semibold text-[var(--host-text-primary)] break-words">
              {otpModalPromoter.name}{" "}
              <span className="font-mono text-[12px] text-[var(--host-text-dim)]">
                ({otpModalPromoter.referralCode})
              </span>
            </p>
            <p className="pt-1 font-mono text-[20px] font-bold text-[var(--host-amber)] host-tabular">
              Cash due: {formatInr(otpModalPromoter.currentFloatInr)}
            </p>
          </div>

          <div>
            <label
              htmlFor="modal-handover-otp"
              className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
            >
              6-digit promoter handover code
            </label>
            <input
              id="modal-handover-otp"
              required
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="w-full h-14 px-4 text-center font-mono text-[24px] font-bold tracking-[0.4em] text-[var(--fy-mark)] placeholder:text-[var(--host-text-dim)]/40"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-3.5 py-2.5 text-[12.5px] text-[var(--host-crimson-text)]"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold disabled:opacity-50"
            >
              {submitting ? "Verifying..." : "Confirm Cash Received"}
            </button>
          </div>
        </form>
      )}
    </HostDialog>
  );
}
