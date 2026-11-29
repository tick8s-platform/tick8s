"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Ticket } from "lucide-react";
import { useHostDashboard } from "./host-dashboard-context";
import { useHostOsModules } from "./host-os-modules-context";
import { HostDialog, HostSelect } from "./host-ui";
import type { IssuedCompTicketResult } from "@/lib/host-dashboard-api";

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/[\s-]/g, "");
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  return digits;
}

export function CompTicketModal() {
  const { compModalOpen, setCompModalOpen, activeEvent, issueCompPass } =
    useHostDashboard();
  const { sponsors, claimSponsorVipPass } = useHostOsModules();

  const [tierId, setTierId] = useState("");
  const [sponsorId, setSponsorId] = useState("");
  const [attendeeName, setAttendeeName] = useState("");
  const [attendeePhone, setAttendeePhone] = useState("+91");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<IssuedCompTicketResult | null>(null);

  useEffect(() => {
    if (compModalOpen && activeEvent?.tiers[0]) {
      setTierId((prev) =>
        activeEvent.tiers.some((t) => t.id === prev)
          ? prev
          : activeEvent.tiers[0]!.id,
      );
    }
  }, [compModalOpen, activeEvent]);

  if (!activeEvent) return null;

  const handleClose = () => {
    setCompModalOpen(false);
    setError(null);
    setIssued(null);
    setSponsorId("");
    setAttendeeName("");
    setAttendeePhone("+91");
    setNotes("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = attendeeName.trim();
    const cleanPhone = normalizeIndianPhone(attendeePhone.trim());

    if (cleanName.length < 2) {
      setError("Enter the guest's full name (at least 2 characters).");
      return;
    }
    if (!/^\+[1-9]\d{7,14}$/.test(cleanPhone)) {
      setError(
        "Enter a valid mobile number with country code, e.g. +919876543210.",
      );
      return;
    }
    const targetTierId = tierId || activeEvent.tiers[0]?.id || "";
    if (!targetTierId) {
      setError("Add at least one ticket tier before issuing a comp pass.");
      return;
    }

    setSubmitting(true);
    try {
      const trimmedNotes = notes.trim();
      const res = await issueCompPass({
        tierId: targetTierId,
        attendeeName: cleanName,
        attendeePhone: cleanPhone,
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      });
      if (sponsorId) {
        await claimSponsorVipPass(sponsorId);
      }
      setIssued(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to issue complimentary pass.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HostDialog
      open={compModalOpen}
      onClose={handleClose}
      title="Issue Complimentary Pass"
      subtitle={activeEvent.title}
      icon={<Ticket size={18} className="text-[var(--host-mint)]" aria-hidden="true" />}
    >
      {issued ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[var(--host-mint)] font-semibold text-[13px]">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>Pass issued and synced</span>
            </div>
            <p className="font-mono text-[22px] font-bold text-[var(--host-text-primary)] host-tabular">
              {issued.serialNumber}
            </p>
            <p className="text-[12.5px] text-[var(--host-text-secondary)]">
              {issued.attendeeName} · {issued.tierName} ({issued.attendeePhone})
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
          <div>
            <label
              htmlFor="comp-tier-select"
              className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
            >
              Ticket tier
            </label>
            <HostSelect
              id="comp-tier-select"
              ariaLabel="Ticket tier"
              value={tierId}
              onChange={setTierId}
              placeholder="No tiers configured"
              options={activeEvent.tiers.map((tier) => ({
                value: tier.id,
                label: tier.name,
                hint: `₹${tier.priceInr.toLocaleString("en-IN")} · ${Math.max(
                  0,
                  tier.totalCapacity - tier.seatsSold,
                ).toLocaleString("en-IN")} left`,
              }))}
            />
          </div>

          <div>
            <label
              htmlFor="comp-guest-name"
              className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
            >
              Guest full name
            </label>
            <input
              id="comp-guest-name"
              required
              value={attendeeName}
              onChange={(e) => setAttendeeName(e.target.value)}
              placeholder="Dr. R.K. Sinha"
              className="w-full h-11 px-3.5 text-[14px] placeholder:text-[var(--host-text-dim)]"
            />
          </div>

          <div>
            <label
              htmlFor="comp-guest-phone"
              className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
            >
              WhatsApp / Mobile number
            </label>
            <input
              id="comp-guest-phone"
              required
              type="tel"
              value={attendeePhone}
              onChange={(e) => setAttendeePhone(e.target.value)}
              placeholder="+919876543210"
              aria-describedby="comp-phone-hint"
              className="w-full h-11 px-3.5 font-mono text-[14px] placeholder:text-[var(--host-text-dim)]"
            />
            <p id="comp-phone-hint" className="mt-1.5 text-[11.5px] text-[var(--host-text-dim)]">
              Format: +91 followed by 10 digits (or enter 10 digits directly).
            </p>
          </div>

          <div>
            <label
              htmlFor="comp-guest-note"
              className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
            >
              Internal note (optional)
            </label>
            <input
              id="comp-guest-note"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Press, artist guest, or faculty VIP"
              className="w-full h-11 px-3.5 text-[14px] placeholder:text-[var(--host-text-dim)]"
            />
          </div>

          {sponsors.length > 0 && (
            <div>
              <label
                htmlFor="comp-sponsor-select"
                className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
              >
                Deduct from sponsor VIP quota (optional)
              </label>
              <HostSelect
                id="comp-sponsor-select"
                ariaLabel="Deduct from sponsor VIP quota"
                value={sponsorId}
                onChange={setSponsorId}
                options={[
                  { value: "", label: "General Host Guestlist (no sponsor)" },
                  ...sponsors.map((sp) => ({
                    value: sp.id,
                    label: `${sp.brandName} (${sp.vipPassesClaimed}/${sp.vipPassesQuota} claimed)`,
                  })),
                ]}
              />
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-3.5 py-2.5 text-[12.5px] text-[var(--host-crimson-text)]"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || activeEvent.tiers.length === 0}
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold disabled:opacity-50"
            >
              {submitting ? "Issuing pass..." : "Issue Comp Pass"}
            </button>
          </div>
        </form>
      )}
    </HostDialog>
  );
}
