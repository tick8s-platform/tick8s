"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Pause, Pencil, Play, Plus, Tag, Ticket, Trash2, Users } from "lucide-react";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import { useHostOsModules } from "@/components/host-dashboard/host-os-modules-context";
import { TierCapacityCard } from "@/components/host-dashboard/tier-capacity-card";
import { EventRosterTable } from "@/components/host-dashboard/event-roster-table";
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
import { cn } from "@/lib/utils";

export default function TicketsAndOffersPage() {
  const {
    activeEvent,
    summary,
    events,
    loading,
    pausedTierIds,
    createTier,
    updateTier,
    deleteTier,
  } = useHostDashboard();
  const { promos, addPromo, updatePromo, deletePromo } = useHostOsModules();

  const [squadDiscountOn, setSquadDiscountOn] = useState(true);

  // Ticket Slab Add/Edit modal
  const [tierModalOpen, setTierModalOpen] = useState(false);
  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  const [tierName, setTierName] = useState("");
  const [tierPrice, setTierPrice] = useState("499");
  const [tierCapacity, setTierCapacity] = useState("250");
  const [tierError, setTierError] = useState<string | null>(null);

  // Promo Code form
  const [newCode, setNewCode] = useState("");
  const [discountType, setDiscountType] = useState<"flat" | "percent">("flat");
  const [discountValue, setDiscountValue] = useState("50");
  const [usageLimit, setUsageLimit] = useState("100");
  const [promoError, setPromoError] = useState<string | null>(null);

  const openAddTier = () => {
    setEditingTierId(null);
    setTierName("");
    setTierPrice("499");
    setTierCapacity("250");
    setTierError(null);
    setTierModalOpen(true);
  };

  const openEditTier = (t: { id: string; name: string; priceInr: number; totalCapacity: number }) => {
    setEditingTierId(t.id);
    setTierName(t.name);
    setTierPrice(String(t.priceInr));
    setTierCapacity(String(t.totalCapacity));
    setTierError(null);
    setTierModalOpen(true);
  };

  const handleSaveTier = async (e: React.FormEvent) => {
    e.preventDefault();
    setTierError(null);
    const cleanName = tierName.trim();
    const price = Number(tierPrice);
    const cap = Math.floor(Number(tierCapacity));
    if (cleanName.length < 2) {
      setTierError("Slab name must be at least 2 characters.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setTierError("Price must be ₹0 or higher.");
      return;
    }
    if (!Number.isFinite(cap) || cap < 1) {
      setTierError("Capacity must be at least 1.");
      return;
    }
    try {
      if (editingTierId) {
        await updateTier(editingTierId, { name: cleanName, priceInr: price, totalCapacity: cap });
      } else {
        await createTier({ name: cleanName, priceInr: price, totalCapacity: cap });
      }
      setTierModalOpen(false);
    } catch (err) {
      setTierError(err instanceof Error ? err.message : "Failed to save ticket slab.");
    }
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const code = newCode.trim().toUpperCase();
    const val = Number(discountValue);
    const limit = Math.floor(Number(usageLimit));
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
      setPromoError("Code must be 3–20 letters or numbers (no spaces).");
      return;
    }
    if (promos.some((p) => p.code === code)) {
      setPromoError(`Promo code ${code} already exists.`);
      return;
    }
    if (!Number.isFinite(val) || val <= 0) {
      setPromoError("Enter a discount value greater than 0.");
      return;
    }
    if (discountType === "percent" && val > 100) {
      setPromoError("Percentage discount cannot exceed 100%.");
      return;
    }
    if (!Number.isFinite(limit) || limit < 1) {
      setPromoError("Usage limit must be at least 1.");
      return;
    }

    await addPromo({
      code,
      discountType,
      discountValue: val,
      usageLimit: limit,
    });
    setNewCode("");
  };

  if (loading && !activeEvent) {
    return (
      <div className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
        <div className="h-[340px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
      </div>
    );
  }

  const tiers = summary?.tiers ?? activeEvent?.tiers ?? [];
  const totalSold = summary?.ticketsSold ?? 0;
  const totalCap = summary?.totalCapacity ?? 0;
  const activePromosCount = promos.filter((p) => p.isActive).length;

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Tickets & Offers"
        id="host-h-events"
        sub="Create ticket slabs, adjust pricing & capacity, and manage promo codes."
      >
        <Magnetic
          className={squadDiscountOn ? "host-fy-ghost" : "host-fy-ghost"}
          onClick={() => setSquadDiscountOn((s) => !s)}
        >
          <Users size={16} aria-hidden="true" />
          Squad 4+: {squadDiscountOn ? "10% Off Active" : "Paused"}
        </Magnetic>
        <Magnetic className="host-fy-primary" onClick={openAddTier}>
          <Plus size={16} aria-hidden="true" />
          Add Ticket Slab
        </Magnetic>
      </ViewHead>

      {/* Bento KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MotionCard as="article" lift className="host-fy-hero border-0 flex flex-col justify-between min-h-[126px]">
          <span className="text-[13px] font-medium text-[#d8f3e3]">Tickets Sold</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] host-tabular">
            <CountUp value={totalSold} indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[#b9e6cb]">
            of {totalCap.toLocaleString("en-IN")} total capacity
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[126px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Active Ticket Slabs</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--host-text-primary)] host-tabular">
            <CountUp value={tiers.length} />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            {Object.values(pausedTierIds).filter(Boolean).length} paused at gate
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[126px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Active Promo Codes</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--fy-text)] host-tabular">
            <CountUp value={activePromosCount} />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            {promos.reduce((a, p) => a + p.usedCount, 0)} redemptions total
          </span>
        </MotionCard>
      </div>

      {/* Top Grid: Tier Manager Table + Capacity Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section
          aria-label="Active ticket slabs"
          className="lg:col-span-8 host-card rounded-xl overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--host-border-card)] px-5 py-4">
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)] truncate">
                Active Ticket Slabs · {activeEvent?.title ?? "Event"}
              </h2>
              <p className="text-[12px] text-[var(--host-text-dim)]">
                Add new slabs, edit capacity, pause gate inventory, or step pricing.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddTier}
              className="host-fy-primary inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-display font-semibold"
            >
              <Plus size={13} aria-hidden="true" />
              <span>Add Slab</span>
            </button>
          </div>

          {tiers.length === 0 ? (
            <div className="p-5">
              <HostEmptyState
                icon={<Ticket size={18} />}
                title="No ticket slabs configured"
                description="Add a ticket tier to start selling passes for this event."
                action={
                  <button
                    type="button"
                    onClick={openAddTier}
                    className="host-fy-primary h-9 rounded-full px-4 font-display text-[12.5px] font-semibold"
                  >
                    Add Ticket Slab
                  </button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="border-b border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[11px] font-medium text-[var(--host-text-dim)]">
                    <th className="py-3 pl-5 pr-3">Ticket Slab</th>
                    <th className="py-3 px-3 text-right">Price</th>
                    <th className="py-3 px-3 text-right">Sold / Cap</th>
                    <th className="py-3 px-3 text-right">Revenue</th>
                    <th className="py-3 pl-3 pr-5 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--host-border-subtle)]">
                  {tiers.map((tier) => {
                    const paused = Boolean(pausedTierIds[tier.id]);
                    const estRevenue = tier.seatsSold * tier.priceInr;

                    return (
                      <tr
                        key={tier.id}
                        className="transition-colors hover:bg-[var(--host-bg-raised)]"
                      >
                        <td className="py-3.5 pl-5 pr-3 min-w-[160px]">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[var(--host-text-primary)]">
                              {tier.name}
                            </span>
                            {paused && (
                              <HostStatusBadge tone="amber">Paused</HostStatusBadge>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-[var(--host-mint)] host-tabular whitespace-nowrap">
                          {formatInr(tier.priceInr)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-primary)] host-tabular whitespace-nowrap">
                          {tier.seatsSold.toLocaleString("en-IN")} /{" "}
                          {tier.totalCapacity.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-secondary)] host-tabular whitespace-nowrap">
                          {formatInr(estRevenue)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                void updateTier(tier.id, {
                                  priceInr: Math.max(0, tier.priceInr - 100),
                                })
                              }
                              disabled={tier.priceInr <= 0}
                              aria-label={`Decrease ${tier.name} price by ₹100`}
                              className="h-8 rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 font-mono text-[11px] font-medium text-[var(--host-text-secondary)] transition-colors hover:border-[var(--host-border-strong)] disabled:opacity-40"
                            >
                              -₹100
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void updateTier(tier.id, {
                                  priceInr: tier.priceInr + 100,
                                })
                              }
                              aria-label={`Increase ${tier.name} price by ₹100`}
                              className="h-8 rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 font-mono text-[11px] font-medium text-[var(--host-text-secondary)] transition-colors hover:border-[var(--host-mint-border)] hover:text-[var(--host-mint)]"
                            >
                              +₹100
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditTier(tier)}
                              aria-label={`Edit ${tier.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                            >
                              <Pencil size={12} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void updateTier(tier.id, { isActive: paused })
                              }
                              className={cn(
                                "inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-[11px] font-medium transition-colors",
                                paused
                                  ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                                  : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)] hover:border-[var(--host-border-strong)]",
                              )}
                            >
                              {paused ? (
                                <Play size={11} aria-hidden="true" />
                              ) : (
                                <Pause size={11} aria-hidden="true" />
                              )}
                              <span>{paused ? "Resume" : "Pause"}</span>
                            </button>
                            {tier.seatsSold === 0 && (
                              <button
                                type="button"
                                onClick={() => void deleteTier(tier.id)}
                                aria-label={`Delete ${tier.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                              >
                                <Trash2 size={12} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="lg:col-span-4">
          <TierCapacityCard />
        </div>
      </div>

      {/* Promo Codes Section */}
      <section aria-label="Promo codes and campus discounts" className="host-card rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Tag size={15} className="text-[var(--host-mint)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                Promo Codes &amp; Campus Discounts
              </h2>
              <p className="text-[12px] text-[var(--host-text-dim)]">
                Create flat ₹ or percentage discount codes with usage caps.
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleAddPromo(e)} className="flex flex-wrap items-end gap-2" noValidate>
            <div>
              <label htmlFor="promo-code-input" className="sr-only">
                Promo code
              </label>
              <input
                id="promo-code-input"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                placeholder="CODE (e.g. FEST15)"
                className="h-10 w-36 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 font-mono text-[12px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <HostSelect
                id="promo-type-select"
                size="sm"
                className="w-36"
                ariaLabel="Discount type"
                value={discountType}
                onChange={(val) => setDiscountType(val as "flat" | "percent")}
                options={[
                  { value: "flat", label: "Flat ₹ Off" },
                  { value: "percent", label: "% Off" },
                ]}
              />
            </div>
            <div>
              <label htmlFor="promo-val-input" className="sr-only">
                Discount value
              </label>
              <input
                id="promo-val-input"
                type="number"
                min={1}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder={discountType === "flat" ? "₹50" : "10%"}
                className="h-10 w-24 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 font-mono text-[12.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label htmlFor="promo-limit-input" className="sr-only">
                Usage limit
              </label>
              <input
                id="promo-limit-input"
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="Cap"
                title="Max redemptions"
                className="h-10 w-24 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 font-mono text-[12.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <button
              type="submit"
              className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-display font-semibold"
            >
              <Plus size={13} aria-hidden="true" />
              <span>Add Code</span>
            </button>
          </form>
        </div>

        {promoError && (
          <p
            role="alert"
            className="rounded-lg border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-3 py-2 text-[12px] text-[var(--host-crimson-text)]"
          >
            {promoError}
          </p>
        )}

        {promos.length === 0 ? (
          <HostEmptyState
            icon={<Tag size={17} />}
            title="No promo codes active"
            description="Add a code above to share instant discounts with college groups or VIP partners."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {promos.map((pc) => (
              <div
                key={pc.id}
                className="rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[13.5px] font-bold text-[var(--host-mint)]">
                    {pc.code}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-[var(--host-text-secondary)] break-words">
                    {pc.discountType === "flat"
                      ? `₹${pc.discountValue} flat off`
                      : `${pc.discountValue}% off`}
                  </div>
                  <div className="mt-1.5 font-mono text-[11.5px] text-[var(--host-text-dim)] host-tabular">
                    {pc.usedCount} / {pc.usageLimit} redeemed
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void updatePromo(pc.id, { isActive: !pc.isActive })}
                    aria-pressed={pc.isActive}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                      pc.isActive
                        ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                        : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-dim)]",
                    )}
                  >
                    {pc.isActive ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deletePromo(pc.id)}
                    aria-label={`Delete promo code ${pc.code}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                  >
                    <Trash2 size={12} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Workspace Event Roster */}
      <EventRosterTable events={events} />

      {/* Add / Edit Ticket Slab Modal */}
      <HostDialog
        open={tierModalOpen}
        onClose={() => {
          setTierModalOpen(false);
          setTierError(null);
        }}
        title={editingTierId ? "Edit Ticket Slab" : "Add Ticket Slab"}
        subtitle="Configure slab name, INR price, and total capacity"
      >
        <form onSubmit={(e) => void handleSaveTier(e)} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="tier-name-input"
              className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
            >
              Slab name
            </label>
            <input
              id="tier-name-input"
              required
              value={tierName}
              onChange={(e) => setTierName(e.target.value)}
              placeholder="e.g. Early Bird General, Fan Pit VIP"
              className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tier-price-input"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Price (INR)
              </label>
              <input
                id="tier-price-input"
                type="number"
                min={0}
                value={tierPrice}
                onChange={(e) => setTierPrice(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="tier-cap-input"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Total capacity
              </label>
              <input
                id="tier-cap-input"
                type="number"
                min={1}
                value={tierCapacity}
                onChange={(e) => setTierCapacity(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>

          {tierError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {tierError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setTierModalOpen(false)}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold"
            >
              {editingTierId ? "Save Changes" : "Create Slab"}
            </button>
          </div>
        </form>
      </HostDialog>
    </motion.div>
  );
}
