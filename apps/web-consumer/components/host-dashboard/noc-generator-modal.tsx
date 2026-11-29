"use client";

import { useEffect, useState } from "react";
import { FileDown, ShieldCheck } from "lucide-react";
import { useHostDashboard } from "./host-dashboard-context";
import { HostDialog } from "./host-ui";
import { cn } from "@/lib/utils";

export function NocGeneratorModal() {
  const { nocModalOpen, setNocModalOpen, activeEvent, generateNocPdf } =
    useHostDashboard();

  const [authority, setAuthority] = useState<"sdo" | "police">("sdo");
  const [expectedAttendees, setExpectedAttendees] = useState(
    activeEvent?.totalCapacity ?? 3500,
  );
  const [securityDeployment, setSecurityDeployment] = useState(
    "4 entry gates with 8 licensed bouncers, 2 fire extinguishers per stage perimeter, CCTV coverage, and offline QR verification.",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeEvent) {
      setExpectedAttendees(activeEvent.totalCapacity);
    }
  }, [activeEvent?.id, activeEvent?.totalCapacity]);

  if (!activeEvent) return null;

  const handleClose = () => {
    setNocModalOpen(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!Number.isFinite(expectedAttendees) || expectedAttendees < 10) {
      setError("Expected attendees must be at least 10.");
      return;
    }
    if (securityDeployment.trim().length < 15) {
      setError("Add a brief crowd and fire safety deployment note.");
      return;
    }
    setSubmitting(true);
    try {
      await generateNocPdf(
        authority,
        expectedAttendees,
        securityDeployment.trim(),
      );
      handleClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate NOC document.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HostDialog
      open={nocModalOpen}
      onClose={handleClose}
      title="Police & SDO Clearance Letter"
      subtitle={activeEvent.title}
      maxWidthClass="max-w-lg"
      icon={
        <ShieldCheck size={18} className="text-[var(--host-mint)]" aria-hidden="true" />
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
        <div role="radiogroup" aria-label="Issuing authority" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            role="radio"
            aria-checked={authority === "sdo"}
            onClick={() => setAuthority("sdo")}
            className={cn(
              "min-h-[60px] rounded-[16px] border-[1.5px] p-3.5 text-left transition-all",
              authority === "sdo"
                ? "border-[var(--fy-600)] bg-[var(--fy-soft)] text-[var(--host-text-primary)] shadow-[0_0_0_2px_color-mix(in_srgb,var(--fy-600)_15%,transparent)]"
                : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-muted)] hover:border-[var(--host-border-strong)]",
            )}
          >
            <p className="text-[13px] font-semibold text-[var(--host-text-primary)]">
              Sub-Divisional Officer (SDO)
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--host-text-muted)]">
              Venue &amp; loudspeaker permit
            </p>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={authority === "police"}
            onClick={() => setAuthority("police")}
            className={cn(
              "min-h-[60px] rounded-[16px] border-[1.5px] p-3.5 text-left transition-all",
              authority === "police"
                ? "border-[var(--fy-600)] bg-[var(--fy-soft)] text-[var(--host-text-primary)] shadow-[0_0_0_2px_color-mix(in_srgb,var(--fy-600)_15%,transparent)]"
                : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-muted)] hover:border-[var(--host-border-strong)]",
            )}
          >
            <p className="text-[13px] font-semibold text-[var(--host-text-primary)]">
              Town Police Station
            </p>
            <p className="mt-0.5 text-[11.5px] text-[var(--host-text-muted)]">
              Traffic &amp; crowd bandobast
            </p>
          </button>
        </div>

        <div>
          <label
            htmlFor="noc-expected-crowd"
            className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
          >
            Expected peak attendees
          </label>
          <input
            id="noc-expected-crowd"
            type="number"
            min={10}
            max={100000}
            required
            value={expectedAttendees}
            onChange={(e) => setExpectedAttendees(Number(e.target.value))}
            className="w-full h-11 px-3.5 font-mono text-[14.5px] host-tabular"
          />
        </div>

        <div>
          <label
            htmlFor="noc-security-plan"
            className="block text-[12.5px] font-semibold text-[var(--host-text-muted)] mb-1.5"
          >
            Security &amp; crowd control plan
          </label>
          <textarea
            id="noc-security-plan"
            rows={3}
            required
            value={securityDeployment}
            onChange={(e) => setSecurityDeployment(e.target.value)}
            className="w-full px-3.5 py-2.5 text-[13px] leading-relaxed"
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
            disabled={submitting}
            className="host-fy-primary inline-flex h-11 items-center gap-1.5 rounded-full px-5 font-display text-[13.5px] font-semibold disabled:opacity-50"
          >
            <FileDown size={16} aria-hidden="true" />
            <span>{submitting ? "Generating..." : "Download NOC"}</span>
          </button>
        </div>
      </form>
    </HostDialog>
  );
}
