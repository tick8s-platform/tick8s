"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Award, Pencil, Plus, TicketPlus, Trash2 } from "lucide-react";
import type { EventSponsorDto } from "@tick8s/types";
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
  HostDialog,
  HostEmptyState,
  HostSelect,
  HostStatusBadge,
  formatInr,
} from "@/components/host-dashboard/host-ui";

const TIER_LABELS: Record<EventSponsorDto["tier"], string> = {
  title: "Title Partner",
  stage: "Stage & Zone",
  stall: "F&B / Stall",
  digital: "Digital Partner",
};

const PAYMENT_CYCLE: EventSponsorDto["paymentStatus"][] = [
  "pitched",
  "invoiced",
  "received",
];

const PAYMENT_META: Record<
  EventSponsorDto["paymentStatus"],
  { label: string; tone: "mint" | "amber" | "neutral" }
> = {
  received: { label: "Received", tone: "mint" },
  invoiced: { label: "Invoiced", tone: "amber" },
  pitched: { label: "In Talks", tone: "neutral" },
};

export default function SponsorsPage() {
  const { setCompModalOpen } = useHostDashboard();
  const { sponsors, addSponsor, updateSponsor, updateSponsorStatus, deleteSponsor } =
    useHostOsModules();
  const [showAdd, setShowAdd] = useState(false);
  const [brandName, setBrandName] = useState("");
  const [contactName, setContactName] = useState("");
  const [tier, setTier] = useState<EventSponsorDto["tier"]>("stage");
  const [amountInr, setAmountInr] = useState("50000");
  const [vipPassesQuota, setVipPassesQuota] = useState("10");
  const [deliverables, setDeliverables] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [editingSponsor, setEditingSponsor] = useState<EventSponsorDto | null>(null);
  const [editBrand, setEditBrand] = useState("");
  const [editContact, setEditContact] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editQuota, setEditQuota] = useState("");
  const [editDeliverables, setEditDeliverables] = useState("");

  const totalCommitted = sponsors.reduce((acc, s) => acc + s.amountInr, 0);
  const totalReceived = sponsors
    .filter((s) => s.paymentStatus === "received")
    .reduce((acc, s) => acc + s.amountInr, 0);
  const totalPasses = sponsors.reduce((acc, s) => acc + s.vipPassesQuota, 0);
  const claimedPasses = sponsors.reduce(
    (acc, s) => acc + s.vipPassesClaimed,
    0,
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (brandName.trim().length < 2) {
      setFormError("Enter the sponsor brand or partner name.");
      return;
    }
    const dealVal = Number(amountInr || 0);
    const quota = Number(vipPassesQuota || 0);
    if (!Number.isFinite(dealVal) || dealVal < 0) {
      setFormError("Deal value must be 0 or higher.");
      return;
    }
    await addSponsor({
      brandName: brandName.trim(),
      tier,
      amountInr: dealVal,
      paymentStatus: "invoiced",
      vipPassesQuota: Math.max(0, quota),
      deliverables: deliverables.trim() || "Brand stall + stage backdrop",
      contactName: contactName.trim() || null,
    });
    setBrandName("");
    setContactName("");
    setDeliverables("");
    setShowAdd(false);
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Sponsors & Partners"
        id="host-h-sponsors"
        sub="Track brand deals, stage deliverables, invoice status, and VIP pass quotas."
      >
        <Magnetic className="host-fy-primary" onClick={() => setShowAdd((v) => !v)}>
          <Plus size={16} aria-hidden="true" />
          {showAdd ? "Close Form" : "Add Sponsor"}
        </Magnetic>
        <Magnetic className="host-fy-ghost" onClick={() => setCompModalOpen(true)}>
          <TicketPlus size={16} aria-hidden="true" />
          Send VIP Pass
        </Magnetic>
      </ViewHead>

      {/* 3-Card Bento Sponsor Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MotionCard as="article" lift className="host-fy-hero border-0 flex flex-col justify-between min-h-[132px]">
          <span className="text-[13px] font-medium text-[#d8f3e3]">Committed Sponsor Value</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] host-tabular">
            <CountUp value={totalCommitted} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[#b9e6cb]">
            Across {sponsors.length} brand partners &amp; stalls
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[132px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Received in Bank</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--fy-text)] host-tabular">
            <CountUp value={totalReceived} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            {formatInr(Math.max(0, totalCommitted - totalReceived))} awaiting invoice clearance
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[132px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Sponsor VIP Pass Quota</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--host-text-primary)] host-tabular">
            <CountUp value={claimedPasses} /> / {totalPasses}
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Complimentary passes claimed vs allotted
          </span>
        </MotionCard>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
            Brand Deals &amp; Deliverables
          </h2>
          <p className="text-[12px] text-[var(--host-text-dim)]">
            Track sponsor payments, stage deliverables, and VIP pass allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCompModalOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)] transition-colors hover:border-[var(--host-mint-border)]"
          >
            <TicketPlus size={14} aria-hidden="true" />
            <span>Issue Sponsor VIP Pass</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAdd((s) => !s);
              setFormError(null);
            }}
            aria-expanded={showAdd}
            className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-[13px] font-semibold"
          >
            <Plus size={14} strokeWidth={2.5} aria-hidden="true" />
            <span>Add Sponsor</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={(e) => void handleAdd(e)}
          noValidate
          className="host-card rounded-xl p-4 sm:p-5 space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div className="md:col-span-2">
              <label
                htmlFor="sponsor-brand-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Brand / Partner name
              </label>
              <input
                id="sponsor-brand-input"
                required
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Boat Lifestyle Regional"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="sponsor-tier-select"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Tier
              </label>
              <HostSelect
                id="sponsor-tier-select"
                size="sm"
                ariaLabel="Tier"
                value={tier}
                onChange={(val) =>
                  setTier(val as EventSponsorDto["tier"])
                }
                options={[
                  { value: "title", label: "Title Partner" },
                  { value: "stage", label: "Stage & Zone" },
                  { value: "stall", label: "F&B / Stall" },
                  { value: "digital", label: "Digital Partner" },
                ]}
              />
            </div>
            <div>
              <label
                htmlFor="sponsor-amount-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Deal value (INR)
              </label>
              <input
                id="sponsor-amount-input"
                type="number"
                min={0}
                value={amountInr}
                onChange={(e) => setAmountInr(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="sponsor-vip-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                VIP quota
              </label>
              <input
                id="sponsor-vip-input"
                type="number"
                min={0}
                value={vipPassesQuota}
                onChange={(e) => setVipPassesQuota(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div className="md:col-span-2">
              <label
                htmlFor="sponsor-deliverables-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Promised deliverables
              </label>
              <input
                id="sponsor-deliverables-input"
                value={deliverables}
                onChange={(e) => setDeliverables(e.target.value)}
                placeholder="Stage arch logo, LED loop, booth space"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div className="md:col-span-2">
              <label
                htmlFor="sponsor-contact-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Contact person (optional)
              </label>
              <input
                id="sponsor-contact-input"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Siddharth Rao"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <button
              type="submit"
              className="host-fy-primary h-10 rounded-full px-5 font-display text-[13px] font-semibold"
            >
              Save Deal
            </button>
          </div>
          {formError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {formError}
            </p>
          )}
        </form>
      )}

      {/* Sponsor Cards Grid */}
      {sponsors.length === 0 ? (
        <HostEmptyState
          icon={<Award size={18} />}
          title="No sponsor deals logged yet"
          description="Add title partners, F&B stalls, or college sponsors to track payments and VIP pass quotas."
          action={
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="host-fy-primary h-9 rounded-full px-4 font-display text-[12.5px] font-semibold"
            >
              Add Sponsor
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sponsors.map((sp) => {
            const meta = PAYMENT_META[sp.paymentStatus];
            const nextStatus =
              PAYMENT_CYCLE[
                (PAYMENT_CYCLE.indexOf(sp.paymentStatus) + 1) %
                  PAYMENT_CYCLE.length
              ]!;
            const passPct =
              sp.vipPassesQuota > 0
                ? Math.min(
                    100,
                    Math.round((sp.vipPassesClaimed / sp.vipPassesQuota) * 100),
                  )
                : 0;
            return (
              <div key={sp.id} className="host-card rounded-xl p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-mint)]"
                    >
                      <Award size={17} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-[15px] font-bold text-[var(--host-text-primary)] break-words">
                        {sp.brandName}
                      </h3>
                      <div className="text-[12px] text-[var(--host-text-muted)]">
                        {TIER_LABELS[sp.tier]}
                        {sp.contactName ? ` · POC: ${sp.contactName}` : ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateSponsorStatus(sp.id, nextStatus)}
                      title="Click to update payment status"
                      aria-label={`${sp.brandName} payment status: ${meta.label}. Click to advance status.`}
                    >
                      <HostStatusBadge tone={meta.tone}>
                        {meta.label}
                      </HostStatusBadge>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSponsor(sp);
                        setEditBrand(sp.brandName);
                        setEditContact(sp.contactName ?? "");
                        setEditAmount(String(sp.amountInr));
                        setEditQuota(String(sp.vipPassesQuota));
                        setEditDeliverables(sp.deliverables);
                      }}
                      aria-label={`Edit ${sp.brandName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                    >
                      <Pencil size={12} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteSponsor(sp.id)}
                      aria-label={`Delete ${sp.brandName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3 text-[12.5px] text-[var(--host-text-secondary)]">
                  {sp.deliverables}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div>
                    <div className="text-[11px] text-[var(--host-text-dim)]">Deal amount</div>
                    <div className="font-mono text-[17px] font-bold text-[var(--host-mint)] host-tabular">
                      {formatInr(sp.amountInr)}
                    </div>
                  </div>

                  <div className="w-full sm:w-44 space-y-1">
                    <div className="flex justify-between font-mono text-[11.5px] text-[var(--host-text-muted)] host-tabular">
                      <span>VIP Passes</span>
                      <span>
                        {sp.vipPassesClaimed}/{sp.vipPassesQuota}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--host-bg-raised)]">
                      <div
                        className="h-full rounded-full bg-[var(--host-mint)]"
                        style={{ width: `${passPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <HostDialog
        open={Boolean(editingSponsor)}
        onClose={() => setEditingSponsor(null)}
        title={editingSponsor ? `Edit ${editingSponsor.brandName}` : "Edit Sponsor"}
        subtitle="Update deal value, VIP quota, contact, or deliverables"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingSponsor) return;
            void updateSponsor(editingSponsor.id, {
              brandName: editBrand.trim() || editingSponsor.brandName,
              contactName: editContact.trim() || null,
              amountInr: Math.max(0, Number(editAmount || 0)),
              vipPassesQuota: Math.max(0, Math.floor(Number(editQuota || 0))),
              deliverables: editDeliverables.trim(),
            });
            setEditingSponsor(null);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-sp-brand" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Brand name
              </label>
              <input
                id="edit-sp-brand"
                value={editBrand}
                onChange={(e) => setEditBrand(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label htmlFor="edit-sp-contact" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Contact person
              </label>
              <input
                id="edit-sp-contact"
                value={editContact}
                onChange={(e) => setEditContact(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label htmlFor="edit-sp-amount" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Deal amount (INR)
              </label>
              <input
                id="edit-sp-amount"
                type="number"
                min={0}
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label htmlFor="edit-sp-quota" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                VIP pass quota
              </label>
              <input
                id="edit-sp-quota"
                type="number"
                min={0}
                value={editQuota}
                onChange={(e) => setEditQuota(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="edit-sp-deliv" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
              Deliverables
            </label>
            <input
              id="edit-sp-deliv"
              value={editDeliverables}
              onChange={(e) => setEditDeliverables(e.target.value)}
              className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingSponsor(null)}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold"
            >
              Save Deal
            </button>
          </div>
        </form>
      </HostDialog>
    </motion.div>
  );
}
