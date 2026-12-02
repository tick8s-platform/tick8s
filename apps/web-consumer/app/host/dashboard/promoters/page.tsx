"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Ban, CheckCircle2, LockKeyhole, Pencil, Trash2, UserPlus, Users, X } from "lucide-react";
import type { OrganizerPromoterItemDto } from "@tick8s/types";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import { CashCollectTerminal } from "@/components/host-dashboard/cash-collect-terminal";
import {
  CountUp,
  Magnetic,
  MotionCard,
  Seg,
  ViewHead,
  viewV,
} from "@/components/host-dashboard/host-motion";
import {
  HostDialog,
  HostEmptyState,
  HostStatusBadge,
  formatInr,
} from "@/components/host-dashboard/host-ui";
import { cn } from "@/lib/utils";

export default function PromotersCashPage() {
  const {
    promoters,
    pausedPromoterIds,
    summary,
    setOtpModalPromoter,
    invitePromoter,
    updatePromoter,
    removePromoter,
  } = useHostDashboard();
  const [filter, setFilter] = useState<"all" | "pending" | "settled">("all");
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentPhone, setNewAgentPhone] = useState("");
  const [newAgentEmail, setNewAgentEmail] = useState("");
  const [newAgentCap, setNewAgentCap] = useState("10000");
  const [newAgentCommission, setNewAgentCommission] = useState("10");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [customAgentsNotice, setCustomAgentsNotice] = useState<string | null>(
    null,
  );

  // Edit promoter modal
  const [editingPromoter, setEditingPromoter] =
    useState<OrganizerPromoterItemDto | null>(null);
  const [editCap, setEditCap] = useState("10000");
  const [editCommission, setEditCommission] = useState("10");
  const [editError, setEditError] = useState<string | null>(null);

  const cashWithPromoters =
    summary?.cashFloatingInr ??
    promoters.reduce((acc, p) => acc + p.currentFloatInr, 0);
  const cashInSafe = summary?.cashInSafeInr ?? 0;
  const nearLimitCount = promoters.filter(
    (p) =>
      p.maxDailyFloatInr > 0 && p.currentFloatInr / p.maxDailyFloatInr >= 0.8,
  ).length;

  const counts = useMemo(
    () => ({
      all: promoters.length,
      pending: promoters.filter((p) => p.currentFloatInr > 0).length,
      settled: promoters.filter((p) => p.currentFloatInr === 0).length,
    }),
    [promoters],
  );

  const filteredPromoters = useMemo(() => {
    return promoters.filter((p) => {
      if (filter === "pending") return p.currentFloatInr > 0;
      if (filter === "settled") return p.currentFloatInr === 0;
      return true;
    });
  }, [promoters, filter]);

  const togglePause = (id: string) => {
    void updatePromoter(id, { paused: !pausedPromoterIds[id] });
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    const cleanName = newAgentName.trim();
    const cleanPhone = newAgentPhone.trim();
    const cleanEmail = newAgentEmail.trim().toLowerCase();
    const cap = Math.max(0, Number(newAgentCap || 10000));
    const comm = Math.min(50, Math.max(0, Number(newAgentCommission || 10)));
    if (cleanName.length < 2) {
      setInviteError("Enter the promoter's full name.");
      return;
    }
    if (!cleanPhone && !cleanEmail) {
      setInviteError("Enter a valid Indian mobile number or a Google email.");
      return;
    }
    if (cleanPhone && !/^(\+91)?[6-9]\d{9}$/.test(cleanPhone.replace(/[\s-]/g, ""))) {
      setInviteError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setInviteError("Enter a valid Google email address.");
      return;
    }
    try {
      const created = await invitePromoter({
        name: cleanName,
        ...(cleanPhone ? { phone: cleanPhone } : {}),
        ...(cleanEmail ? { email: cleanEmail } : {}),
        maxDailyFloatInr: cap,
        commissionRatePercent: comm,
      });
      setCustomAgentsNotice(
        `${created.name} added to roster (Code: ${created.referralCode}) with ${formatInr(created.maxDailyFloatInr)} daily cap and ${created.commissionRatePercent}% commission.`,
      );
      setNewAgentName("");
      setNewAgentPhone("");
      setNewAgentEmail("");
      setShowAddAgent(false);
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : "Failed to add promoter.");
    }
  };

  const openEditPromoter = (p: OrganizerPromoterItemDto) => {
    setEditingPromoter(p);
    setEditCap(String(p.maxDailyFloatInr));
    setEditCommission(String(p.commissionRatePercent));
    setEditError(null);
  };

  const handleSavePromoter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPromoter) return;
    setEditError(null);
    const cap = Number(editCap);
    const comm = Number(editCommission);
    if (!Number.isFinite(cap) || cap < 0) {
      setEditError("Daily cash cap must be ₹0 or higher.");
      return;
    }
    if (!Number.isFinite(comm) || comm < 0 || comm > 50) {
      setEditError("Commission rate must be between 0% and 50%.");
      return;
    }
    await updatePromoter(editingPromoter.id, {
      maxDailyFloatInr: cap,
      commissionRatePercent: comm,
    });
    setEditingPromoter(null);
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Promoters & Cash"
        id="host-h-promoters"
        sub="Reconcile field cash floats via 6-digit OTP handshakes and manage agent caps."
      >
        <Magnetic
          className="host-fy-primary"
          onClick={() => setShowAddAgent((v) => !v)}
        >
          <UserPlus size={16} aria-hidden="true" />
          {showAddAgent ? "Close Invite" : "Invite Promoter"}
        </Magnetic>
      </ViewHead>

      {/* 3-Card Bento Cash Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MotionCard as="article" lift className="host-fy-hero border-0 flex flex-col justify-between min-h-[136px]">
          <span className="text-[13px] font-medium text-[#d8f3e3]">Cash With Promoters</span>
          <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] host-tabular">
            <CountUp value={cashWithPromoters} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[#b9e6cb]">
            Collect in person before raising cash quotas
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[136px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Confirmed in Host Safe</span>
          <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--fy-text)] host-tabular">
            <CountUp value={cashInSafe} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Settled via 6-digit handover receipts
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[136px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Agents Near Float Cap</span>
          <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--host-text-primary)] host-tabular">
            <CountUp value={nearLimitCount} /> / {promoters.length}
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            At 80%+ of their daily cash float limit
          </span>
        </MotionCard>
      </div>

      {/* Cash Collect Terminal */}
      <CashCollectTerminal />

      {/* Promoter Roster & Daily Float Limits */}
      <section
        aria-label="Promoter roster and cash limits"
        className="host-card overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--host-border-card)] px-5 py-4">
          <div>
            <h2 className="font-display text-[16px] font-semibold text-[var(--host-text-primary)]">
              Field Promoter Roster &amp; Cash Caps
            </h2>
            <p className="text-[12.5px] text-[var(--host-text-dim)]">
              Pause cash issuing when an agent nears cap, or verify a handover code.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Seg<"all" | "pending" | "settled">
              id="promoter-filter"
              label="Filter promoters"
              value={filter}
              onChange={setFilter}
              options={[
                { id: "all", label: `All (${counts.all})` },
                { id: "pending", label: `Holding Cash (${counts.pending})` },
                { id: "settled", label: `Settled (${counts.settled})` },
              ]}
            />

            <button
              type="button"
              onClick={() => {
                setShowAddAgent((s) => !s);
                setInviteError(null);
              }}
              aria-expanded={showAddAgent}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12px] font-medium text-[var(--host-text-primary)] transition-colors hover:border-[var(--host-mint-border)]"
            >
              <UserPlus size={14} aria-hidden="true" />
              <span>Invite Promoter</span>
            </button>
          </div>
        </div>

        {showAddAgent && (
          <form
            onSubmit={(e) => void handleInviteSubmit(e)}
            noValidate
            className="border-b border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-5 py-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              <div>
                <label
                  htmlFor="invite-promoter-name"
                  className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  Promoter full name
                </label>
                <input
                  id="invite-promoter-name"
                  required
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  placeholder="Rohan Kumar"
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div>
                <label
                  htmlFor="invite-promoter-email"
                  className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  Google Email (portal login)
                </label>
                <input
                  id="invite-promoter-email"
                  type="email"
                  value={newAgentEmail}
                  onChange={(e) => setNewAgentEmail(e.target.value)}
                  placeholder="rohan@gmail.com"
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div>
                <label
                  htmlFor="invite-promoter-phone"
                  className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  WhatsApp / Mobile
                </label>
                <input
                  id="invite-promoter-phone"
                  type="tel"
                  value={newAgentPhone}
                  onChange={(e) => setNewAgentPhone(e.target.value)}
                  placeholder="+91 98350 00000"
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div>
                <label
                  htmlFor="invite-promoter-cap"
                  className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  Daily cash cap (INR)
                </label>
                <input
                  id="invite-promoter-cap"
                  type="number"
                  min={0}
                  value={newAgentCap}
                  onChange={(e) => setNewAgentCap(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div>
                <label
                  htmlFor="invite-promoter-comm"
                  className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  Commission (%)
                </label>
                <input
                  id="invite-promoter-comm"
                  type="number"
                  min={0}
                  max={50}
                  value={newAgentCommission}
                  onChange={(e) => setNewAgentCommission(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <button
                type="submit"
                className="host-fy-primary h-10 rounded-full px-5 font-display text-[13px] font-semibold"
              >
                Add Promoter
              </button>
            </div>
            {inviteError && (
              <p
                role="alert"
                className="text-[12px] text-[var(--host-crimson-text)]"
              >
                {inviteError}
              </p>
            )}
          </form>
        )}

        {customAgentsNotice && (
          <div
            role="status"
            className="flex items-center justify-between gap-2 border-b border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-5 py-2.5 text-[12.5px] text-[var(--host-mint)]"
          >
            <span>{customAgentsNotice}</span>
            <button
              type="button"
              onClick={() => setCustomAgentsNotice(null)}
              aria-label="Dismiss invite confirmation"
              className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--host-mint)] hover:bg-[var(--host-bg-card)]/10"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        {filteredPromoters.length === 0 ? (
          <div className="p-5">
            <HostEmptyState
              icon={<Users size={18} />}
              title="No promoters match this filter"
              description="Switch back to All promoters or invite a new campus agent."
              action={
                filter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className="h-9 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)]"
                  >
                    Show all promoters
                  </button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[11px] font-medium text-[var(--host-text-dim)]">
                  <th className="py-3 pl-5 pr-3">Promoter</th>
                  <th className="py-3 px-3">Code</th>
                  <th className="py-3 px-3 text-right">Passes Sold</th>
                  <th className="py-3 px-3 text-right">Cash Sales</th>
                  <th className="py-3 px-3 text-right">Commission</th>
                  <th className="py-3 px-3">Cash Held vs Cap</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--host-border-subtle)]">
                {filteredPromoters.map((p) => {
                  const pct =
                    p.maxDailyFloatInr > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (p.currentFloatInr / p.maxDailyFloatInr) * 100,
                          ),
                        )
                      : 0;
                  const nearCap = pct >= 80;
                  const isPending = p.currentFloatInr > 0;
                  const isPaused = Boolean(pausedPromoterIds[p.id]);

                  return (
                    <tr
                      key={p.id}
                      className="transition-colors hover:bg-[var(--host-bg-raised)]"
                    >
                      <td className="py-3.5 pl-5 pr-3 max-w-[220px]">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-semibold text-[var(--host-text-primary)]">
                            {p.name}
                          </span>
                          {isPaused && (
                            <HostStatusBadge tone="crimson">Paused</HostStatusBadge>
                          )}
                        </div>
                        <div className="font-mono text-[11.5px] text-[var(--host-text-dim)] truncate">
                          {p.email || p.phone}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 font-mono font-semibold text-[var(--host-mint)] whitespace-nowrap">
                        {p.referralCode}
                      </td>

                      <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-primary)] host-tabular whitespace-nowrap">
                        {p.ticketsSold.toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-secondary)] host-tabular whitespace-nowrap">
                        {formatInr(p.cashCollectedInr)}
                      </td>

                      <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-muted)] host-tabular whitespace-nowrap">
                        {formatInr(p.commissionEarnedInr)}{" "}
                        <span className="text-[11px] text-[var(--host-text-dim)]">
                          ({p.commissionRatePercent}%)
                        </span>
                      </td>

                      <td className="py-3.5 px-3 min-w-[180px]">
                        <div className="space-y-1">
                          <div className="flex justify-between font-mono text-[11.5px] host-tabular">
                            <span
                              className={
                                nearCap
                                  ? "font-semibold text-[var(--host-amber)]"
                                  : "text-[var(--host-text-primary)]"
                              }
                            >
                              {formatInr(p.currentFloatInr)}
                            </span>
                            <span className="text-[var(--host-text-dim)]">
                              / {formatInr(p.maxDailyFloatInr)}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--host-bg-raised)]">
                            <div
                              className="h-full rounded-full transition-[width] duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: nearCap
                                  ? "var(--host-amber)"
                                  : "var(--host-mint)",
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => togglePause(p.id)}
                            className={cn(
                              "inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-[11px] font-medium transition-colors",
                              isPaused
                                ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                                : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-muted)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]",
                            )}
                            title={
                              isPaused
                                ? "Resume promoter cash quota"
                                : "Pause promoter cash sales"
                            }
                          >
                            <Ban size={11} aria-hidden="true" />
                            <span>{isPaused ? "Resume" : "Pause"}</span>
                          </button>

                          {isPending ? (
                            <button
                              type="button"
                              onClick={() => setOtpModalPromoter(p)}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] px-2.5 font-mono text-[11px] font-semibold text-[var(--host-amber)] transition-opacity hover:opacity-85"
                            >
                              <LockKeyhole size={11} aria-hidden="true" />
                              <span>Collect</span>
                            </button>
                          ) : (
                            <HostStatusBadge tone="mint">
                              <CheckCircle2 size={11} aria-hidden="true" />
                              <span>Settled</span>
                            </HostStatusBadge>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditPromoter(p)}
                            aria-label={`Edit cap and commission for ${p.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                          >
                            <Pencil size={12} aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void removePromoter(p.id)}
                            aria-label={`Remove ${p.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                          >
                            <Trash2 size={12} aria-hidden="true" />
                          </button>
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

      <HostDialog
        open={Boolean(editingPromoter)}
        onClose={() => {
          setEditingPromoter(null);
          setEditError(null);
        }}
        title={editingPromoter ? `Edit ${editingPromoter.name}` : "Edit Promoter"}
        subtitle="Adjust daily cash float cap and commission percentage"
      >
        <form onSubmit={(e) => void handleSavePromoter(e)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-promoter-cap"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Daily cash cap (INR)
              </label>
              <input
                id="edit-promoter-cap"
                type="number"
                min={0}
                value={editCap}
                onChange={(e) => setEditCap(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="edit-promoter-comm"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Commission (%)
              </label>
              <input
                id="edit-promoter-comm"
                type="number"
                min={0}
                max={50}
                value={editCommission}
                onChange={(e) => setEditCommission(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>
          {editError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {editError}
            </p>
          )}
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingPromoter(null)}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold"
            >
              Save Changes
            </button>
          </div>
        </form>
      </HostDialog>
    </motion.div>
  );
}
