"use client";

import { useEffect, useState } from "react";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  IndianRupee,
  Link2,
  QrCode,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { ResolvedPortalAssignment } from "@tick8s/types";
import {
  HostButton,
  HostErrorBanner,
  HostFloatingDock,
  HostMetricCard,
  HostPortalShell,
  HostStatusBadge,
  HostThemeSwitch,
  HostViewHead,
  formatInr,
} from "@tick8s/ui";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

const QUICK_AMOUNTS = ["299", "499", "999", "1499"] as const;
type PromoterTab = "overview" | "qr" | "referral";

export default function PromoterPortalPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [tab, setTab] = useState<PromoterTab>("overview");
  const [status, setStatus] = useState<"loading" | "ready" | "not_invited" | "error">("loading");
  const [assignment, setAssignment] = useState<ResolvedPortalAssignment | null>(null);
  const [copied, setCopied] = useState(false);
  const [upiAmount, setUpiAmount] = useState("499");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // Sample double-entry ledger summary (hydrated from /api/v1/promoters/dashboard in live mode)
  const [commissionInr] = useState(3450);
  const [cashCollectedInr] = useState(12500);
  const [floatCapInr] = useState(15000);

  const loadPromoter = async () => {
    setStatus("loading");
    try {
      const token = await getToken();
      if (!token) {
        setStatus("error");
        return;
      }
      const res = await fetch(`${API_URL}/api/v1/auth/resolve-portal`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json().catch(() => null)) as {
        data?: { assignments: ResolvedPortalAssignment[] };
        error?: { code?: string };
      } | null;

      if (!res.ok) {
        setStatus(json?.error?.code === "NOT_INVITED" ? "not_invited" : "error");
        return;
      }
      const match =
        json?.data?.assignments.find((a) => a.portalType === "promoter") ??
        json?.data?.assignments[0] ??
        null;
      if (!match) {
        setStatus("not_invited");
        return;
      }
      setAssignment(match);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    void loadPromoter();
  }, [isLoaded, isSignedIn]);

  const generateUpiQr = async (overrideAmount?: string) => {
    const raw = overrideAmount ?? upiAmount;
    const amt = Number(raw);
    if (!Number.isFinite(amt) || amt <= 0) return;
    if (overrideAmount) setUpiAmount(overrideAmount);
    const upiUri = `upi://pay?pa=tick8s@razorpay&pn=Tick8s%20Event&am=${amt.toFixed(2)}&cu=INR`;
    const url = await QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      color: { dark: "#090D16", light: "#FFFFFF" },
    });
    setQrDataUrl(url);
  };

  if (!isLoaded) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-3.5" aria-busy="true" aria-label="Loading promoter portal">
          <div className="h-8 w-40 rounded-lg bg-[var(--host-bg-card)] tick8s-sk-bar" />
          <div className="h-48 w-full rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
        </div>
      </HostPortalShell>
    );
  }

  if (!isSignedIn) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <section className="host-card w-full max-w-md p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <HostStatusBadge tone="mint" dot pulse className="mb-1">
                  PROMOTER OS
                </HostStatusBadge>
                <h1 className="font-display text-xl font-bold tracking-tight text-[var(--host-text-primary)]">
                  Promoter &amp; Sales Hub
                </h1>
              </div>
            </div>
            <HostThemeSwitch />
          </div>

          <p className="text-[13.5px] leading-relaxed text-[var(--host-text-muted)]">
            Sign in with your organizer-invited Google email to track referral commissions, monitor your cash float cap, and generate instant UPI QRs.
          </p>

          <SignInButton mode="modal">
            <HostButton variant="primary" size="lg" className="w-full">
              Continue with Google
            </HostButton>
          </SignInButton>
        </section>
      </HostPortalShell>
    );
  }

  if (status === "loading") {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-3xl space-y-4" aria-busy="true">
          <div className="h-16 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="h-32 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
            <div className="h-32 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
            <div className="h-32 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
          </div>
        </div>
      </HostPortalShell>
    );
  }

  if (status === "not_invited" || status === "error") {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="host-card w-full max-w-md p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--host-crimson-text)]">
              <ShieldAlert className="h-5 w-5" />
              <h1 className="font-display font-bold text-lg text-[var(--host-text-primary)]">
                {status === "not_invited" ? "Promoter Invite Required" : "Connection Error"}
              </h1>
            </div>
            <HostThemeSwitch />
          </div>
          <HostErrorBanner
            title={status === "not_invited" ? "Access not assigned" : "Could not load promoter dashboard"}
            message={
              status === "not_invited"
                ? "Your Google email is not registered as a promoter for an active event. Ask your organizer to invite you from the Host Dashboard."
                : "Please check your connection and try again."
            }
            onRetry={loadPromoter}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <UserButton />
            <div className="flex items-center gap-2">
              <HostButton variant="secondary" size="sm" onClick={() => void loadPromoter()}>
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </HostButton>
              <HostButton
                variant="primary"
                size="sm"
                onClick={() => {
                  setAssignment({
                    eventId: "demo-genesis",
                    eventSlug: "genesis-fest",
                    eventTitle: "Genesis Fest (Demo)",
                    portalType: "promoter",
                    workstreamId: null,
                    deptSlug: null,
                    deptName: null,
                    role: "promoter",
                    enabledModules: { chat: true, tasks: true },
                    shiftLabel: "",
                  });
                  setStatus("ready");
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Open Demo Preview</span>
              </HostButton>
            </div>
          </div>
        </div>
      </HostPortalShell>
    );
  }

  const floatPct = Math.min(100, Math.round((cashCollectedInr / floatCapInr) * 100));
  const remainingFloatInr = Math.max(0, floatCapInr - cashCollectedInr);
  const floatTone = floatPct >= 90 ? "crimson" : floatPct >= 75 ? "amber" : "mint";
  const referralUrl = `https://tick8s.in/e/${assignment?.eventSlug ?? "event"}?ref=PRM`;

  return (
    <HostPortalShell>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-3 p-2.5 pb-24 sm:gap-[14px] sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden lg:pb-[14px]">
        {/* Desktop Floating Host OS Sidebar */}
        <aside
          aria-label="Promoter navigation"
          className="hidden lg:flex w-[252px] shrink-0 flex-col justify-between rounded-[24px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-3.5 shadow-[var(--fy-shadow)]"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 px-2 pt-1">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Wallet className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--host-mint)]">
                  PROMOTER OS
                </p>
                <p className="font-display text-[13.5px] font-bold text-[var(--host-text-primary)] truncate">
                  {assignment?.eventTitle ?? "Event Sales"}
                </p>
              </div>
            </div>

            <div className="host-card-raised rounded-2xl p-3 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-text-dim)]">
                COMMISSION TIER
              </p>
              <p className="font-display text-[14px] font-bold text-[var(--host-text-primary)]">
                3% Instant Split
              </p>
              <HostStatusBadge tone="mint" dot pulse>
                ESCROW ACTIVE
              </HostStatusBadge>
            </div>

            <nav className="space-y-1" aria-label="Promoter sections">
              <p className="px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--host-text-dim)]">
                Sales Desk
              </p>
              {(
                [
                  { id: "overview", label: "Overview", icon: Sparkles },
                  { id: "qr", label: "UPI QR Collector", icon: QrCode },
                  { id: "referral", label: "Referral & Float", icon: Link2 },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-display cursor-pointer transition-colors ${
                      active
                        ? "bg-[var(--fy-soft)] font-semibold text-[var(--host-text-primary)] shadow-[inset_2px_0_0_var(--fy-mark)]"
                        : "font-medium text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? "text-[var(--fy-mark)]" : "text-[var(--host-text-muted)]"}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="host-card-raised rounded-2xl p-3 space-y-1">
            <p className="font-mono text-[10px] uppercase text-[var(--host-text-dim)]">FLOAT STATUS</p>
            <p className="font-mono text-[13px] font-bold text-[var(--host-text-primary)] host-tabular">
              {floatPct}% of {formatInr(floatCapInr)}
            </p>
          </div>
        </aside>

        {/* Right Column: Floating Header + Rounded Canvas */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
          <header className="flex h-[58px] sm:h-[64px] shrink-0 items-center justify-between gap-3 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 sm:px-5 shadow-[var(--fy-shadow)]">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="lg:hidden grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Wallet className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-mint)] lg:hidden">
                  PROMOTER OS
                </p>
                <h1 className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight text-[var(--host-text-primary)] truncate">
                  {assignment?.eventTitle ?? "Event Sales"}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <HostThemeSwitch />
              <UserButton />
            </div>
          </header>

          {/* Rounded Host OS Canvas */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] lg:min-h-0">
            <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-5 sm:px-6 sm:py-6 space-y-5">
              <HostViewHead
                title={
                  tab === "qr"
                    ? "Dynamic UPI QR Collector"
                    : tab === "referral"
                      ? "Referral Link & Cash Float"
                      : "Promoter & Sales Hub"
                }
                sub={
                  tab === "qr"
                    ? "Collect payments directly into event escrow with zero cash float impact"
                    : "Track referral attribution, cash float cap, and instant UPI QR collection"
                }
                right={
                  <HostStatusBadge tone="mint" dot className="hidden sm:inline-flex">
                    ESCROW ACTIVE
                  </HostStatusBadge>
                }
              />

              {/* Mobile-First Bento KPI Row (Hero full-width + 2 side-by-side on mobile) */}
              {tab !== "qr" && (
                <section
                  aria-label="Promoter earnings and float"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5"
                >
                  <HostMetricCard
                    hero
                    className="col-span-2 sm:col-span-1"
                    label="Total Commission (3%)"
                    value={formatInr(commissionInr)}
                    subtext="Auto-settled via Razorpay Route"
                    icon={<IndianRupee className="h-4 w-4" />}
                    badge={
                      <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                        EARNED
                      </span>
                    }
                  />

                  <div className="host-card rounded-[18px] sm:rounded-[20px] p-4 sm:p-5 flex flex-col justify-between gap-2.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] sm:text-[13px] font-semibold tracking-[-0.005em] text-[var(--host-text-secondary)] truncate">
                        Cash Float
                      </span>
                      <span className="grid h-8 w-8 sm:h-[34px] sm:w-[34px] shrink-0 place-items-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-amber)]">
                        <Wallet className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="font-display text-[24px] sm:text-[34px] font-bold leading-none tracking-[-0.03em] text-[var(--host-text-primary)] host-tabular truncate">
                      {formatInr(cashCollectedInr)}
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-1.5 sm:h-2 w-full rounded-full bg-[var(--host-bg-raised)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${floatPct}%`,
                            backgroundColor:
                              floatTone === "crimson"
                                ? "var(--host-crimson)"
                                : floatTone === "amber"
                                  ? "var(--host-amber)"
                                  : "var(--host-mint)",
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10.5px] text-[var(--host-text-muted)] host-tabular truncate">
                          Cap {formatInr(floatCapInr)}
                        </span>
                        <HostStatusBadge tone={floatTone}>{floatPct}%</HostStatusBadge>
                      </div>
                    </div>
                  </div>

                  <HostMetricCard
                    label="Available Float"
                    value={formatInr(remainingFloatInr)}
                    subtext="Before OTP handover"
                    icon={<Sparkles className="h-4 w-4 text-[var(--host-blue)]" />}
                    badge={
                      <HostStatusBadge tone={remainingFloatInr > 0 ? "blue" : "crimson"}>
                        {remainingFloatInr > 0 ? "ACTIVE" : "CAPPED"}
                      </HostStatusBadge>
                    }
                  />
                </section>
              )}

              {/* Referral Link Card */}
              {(tab === "overview" || tab === "referral") && (
                <section className="host-card p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-mark)]">
                        <Link2 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)] truncate">
                          Your Referral Link
                        </h2>
                        <p className="text-[12px] text-[var(--host-text-muted)] truncate">
                          Share to attribute online ticket sales automatically
                        </p>
                      </div>
                    </div>
                    <HostStatusBadge tone="neutral">REF: PRM</HostStatusBadge>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      readOnly
                      aria-label="Promoter referral URL"
                      value={referralUrl}
                      className="flex-1 h-12 sm:h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 font-mono text-[14px] sm:text-[12.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                    />
                    <HostButton
                      variant={copied ? "primary" : "secondary"}
                      size="md"
                      className="h-12 sm:h-11"
                      onClick={() => {
                        void navigator.clipboard.writeText(referralUrl);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1800);
                      }}
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? "Copied Link" : "Copy Link"}</span>
                    </HostButton>
                  </div>
                </section>
              )}

              {/* Dynamic UPI QR Collection */}
              {(tab === "overview" || tab === "qr") && (
                <section className="host-card p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-mark)]">
                        <QrCode className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)] truncate">
                          Dynamic UPI QR Collection
                        </h2>
                        <p className="text-[12px] text-[var(--host-text-muted)] truncate">
                          Zero cash float impact — settles directly to event escrow
                        </p>
                      </div>
                    </div>
                    <HostStatusBadge tone="mint" dot>
                      DIRECT UPI
                    </HostStatusBadge>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {QUICK_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        aria-pressed={upiAmount === amt}
                        onClick={() => void generateUpiQr(amt)}
                        className="host-fy-chip rounded-full px-3.5 py-2 sm:py-1.5 font-mono text-[12.5px] font-semibold cursor-pointer"
                      >
                        ₹{Number(amt).toLocaleString("en-IN")}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      value={upiAmount}
                      onChange={(e) => setUpiAmount(e.target.value)}
                      placeholder="Amount in INR"
                      aria-label="UPI amount in INR"
                      className="flex-1 h-12 sm:h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 font-mono text-[16px] sm:text-[14px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                    />
                    <HostButton
                      variant="primary"
                      size="md"
                      className="h-12 sm:h-11"
                      onClick={() => void generateUpiQr()}
                    >
                      <QrCode className="h-4 w-4" />
                      <span>Generate UPI QR</span>
                    </HostButton>
                  </div>

                  {qrDataUrl && (
                    <div className="host-card-raised rounded-2xl p-5 flex flex-col items-center gap-3">
                      <div className="rounded-2xl bg-white p-3 shadow-sm">
                        <img src={qrDataUrl} alt="Dynamic UPI Payment QR" className="w-48 h-48" />
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <HostStatusBadge tone="mint" dot pulse>
                          SCAN TO PAY {formatInr(Number(upiAmount))}
                        </HostStatusBadge>
                        <span className="font-mono text-[11px] text-[var(--host-text-muted)]">
                          DIRECT SETTLEMENT
                        </span>
                      </div>
                    </div>
                  )}
                </section>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Mobile-First Floating Pill Dock */}
      <HostFloatingDock
        ariaLabel="Promoter navigation"
        activeId={tab}
        onSelect={setTab}
        items={[
          { id: "overview", label: "Overview", icon: <Sparkles className="h-[18px] w-[18px]" /> },
          { id: "qr", label: "UPI QR", icon: <QrCode className="h-[18px] w-[18px]" /> },
          { id: "referral", label: "Share", icon: <Link2 className="h-[18px] w-[18px]" /> },
        ]}
      />
    </HostPortalShell>
  );
}
