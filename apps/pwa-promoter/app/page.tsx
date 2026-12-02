"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import QRCode from "qrcode";
import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Download,
  IndianRupee,
  Link2,
  QrCode,
  Receipt,
  RefreshCw,
  Share2,
  ShieldAlert,
  Sparkles,
  Ticket,
  Wallet,
} from "lucide-react";
import type { PromoterDashboardAssignmentDto } from "@tick8s/types";
import {
  HostButton,
  HostEmptyState,
  HostErrorBanner,
  HostFloatingDock,
  HostMetricCard,
  HostPortalShell,
  HostStatusBadge,
  HostThemeSwitch,
  HostViewHead,
  formatInr,
} from "@tick8s/ui";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8000"
).replace(/\/$/, "");

const QUICK_AMOUNTS = ["299", "499", "999", "1499"] as const;
type PromoterTab = "overview" | "pos" | "qr" | "ledger";

const SAMPLE_ASSIGNMENT: PromoterDashboardAssignmentDto = {
  promoterId: "sample-promoter-1",
  eventId: "00000000-0000-4000-8000-000000000100",
  eventSlug: "sasaram-utsav-2026",
  eventTitle: "Sasaram Utsav 2026 (Sample)",
  venueName: "Collectorate Maidan, Sasaram",
  startsAt: "2026-12-20T16:00:00+05:30",
  referralCode: "ROHIT26",
  upiVpa: "sasaram.utsav@okicici",
  targetQuota: 50,
  commissionRatePercent: 5,
  maxDailyFloatInr: 10000,
  todayCashCollectedInr: 2495,
  totalCashCollectedInr: 4990,
  totalCommissionInr: 249.5,
  ticketsSoldCount: 7,
  tiers: [
    { id: "tier-gen", name: "General Entry", priceInr: 499, pricePaise: 49900, remaining: 310 },
    { id: "tier-fan", name: "Stage Front", priceInr: 999, pricePaise: 99900, remaining: 84 },
    { id: "tier-vip", name: "VIP Enclosure", priceInr: 1999, pricePaise: 199900, remaining: 25 },
  ],
  recentSales: [
    {
      id: "sale-1",
      orderId: "ORD-8821",
      attendeeName: "Priya Kumari",
      tierName: "General Entry",
      paymentMode: "cash",
      amountInr: 499,
      commissionInr: 24.95,
      createdAt: "2026-12-20T12:15:00+05:30",
    },
    {
      id: "sale-2",
      orderId: "ORD-8819",
      attendeeName: "Aman Verma",
      tierName: "Stage Front",
      paymentMode: "upi",
      amountInr: 999,
      commissionInr: 49.95,
      createdAt: "2026-12-20T11:40:00+05:30",
    },
  ],
};

function normalizeIndianPhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  return null;
}

export default function PromoterPortalPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [tab, setTab] = useState<PromoterTab>("overview");
  const [status, setStatus] = useState<"loading" | "ready" | "not_invited" | "error">("loading");
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [assignments, setAssignments] = useState<PromoterDashboardAssignmentDto[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [apiErrorMsg, setApiErrorMsg] = useState<string | null>(null);

  // Referral share/copy
  const [copied, setCopied] = useState(false);

  // UPI QR state
  const [upiAmount, setUpiAmount] = useState("499");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrError, setQrError] = useState<string | null>(null);

  // Cash ticket POS form
  const [selectedTierId, setSelectedTierId] = useState<string>("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestRollNo, setGuestRollNo] = useState("");
  const [submittingSale, setSubmittingSale] = useState(false);
  const [posNotice, setPosNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [authReadyTimeout, setAuthReadyTimeout] = useState(false);

  useEffect(() => {
    if (isLoaded) return;
    const t = window.setTimeout(() => setAuthReadyTimeout(true), 1200);
    return () => window.clearTimeout(t);
  }, [isLoaded]);

  const active = useMemo(() => {
    if (isDemoMode) {
      return assignments[0] ?? SAMPLE_ASSIGNMENT;
    }
    return (
      assignments.find((a) => a.eventId === selectedEventId) ??
      assignments[0] ??
      null
    );
  }, [assignments, isDemoMode, selectedEventId]);

  useEffect(() => {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const loadPromoter = useCallback(async () => {
    setStatus("loading");
    setApiErrorMsg(null);
    setIsDemoMode(false);
    try {
      const token = await getToken();
      if (!token) {
        setStatus("error");
        setApiErrorMsg("Could not read your login session. Please sign in again.");
        return;
      }
      const res = await fetch(`${API_URL}/api/v1/promoters/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const json = (await res.json().catch(() => null)) as {
        data?: { assignments: PromoterDashboardAssignmentDto[] };
        error?: { code?: string; message?: string };
      } | null;

      if (!res.ok) {
        setStatus(res.status === 403 ? "not_invited" : "error");
        setApiErrorMsg(json?.error?.message ?? null);
        return;
      }
      const list = json?.data?.assignments ?? [];
      if (list.length === 0) {
        setStatus("not_invited");
        return;
      }
      setAssignments(list);
      setSelectedEventId((prev) =>
        list.some((item) => item.eventId === prev) ? prev : (list[0]?.eventId ?? ""),
      );
      setStatus("ready");
    } catch {
      setStatus("error");
      setApiErrorMsg("Could not reach the Tick8's server.");
    }
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setStatus("not_invited");
      return;
    }
    void loadPromoter();
  }, [isLoaded, isSignedIn, loadPromoter]);

  useEffect(() => {
    if (active?.tiers[0] && !active.tiers.some((t) => t.id === selectedTierId)) {
      setSelectedTierId(active.tiers[0].id);
    }
  }, [active, selectedTierId]);

  const enterSamplePreview = () => {
    setIsDemoMode(true);
    setAssignments([SAMPLE_ASSIGNMENT]);
    setSelectedEventId(SAMPLE_ASSIGNMENT.eventId);
    setSelectedTierId(SAMPLE_ASSIGNMENT.tiers[0]?.id ?? "");
    setStatus("ready");
  };

  const generateUpiQr = async (overrideAmount?: string) => {
    setQrError(null);
    const raw = overrideAmount ?? upiAmount;
    const amt = Number(raw);
    if (!Number.isFinite(amt) || amt <= 0) {
      setQrError("Enter a valid amount in rupees.");
      return;
    }
    if (!active?.upiVpa) {
      setQrError("Ask your event organizer to add a UPI ID in Settings before taking UPI payments.");
      setQrDataUrl("");
      return;
    }
    if (overrideAmount) setUpiAmount(overrideAmount);
    const upiUri = `upi://pay?pa=${encodeURIComponent(active.upiVpa)}&pn=${encodeURIComponent(active.eventTitle)}&am=${amt.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Ref ${active.referralCode}`)}`;
    const url = await QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      color: { dark: "#090D16", light: "#FFFFFF" },
    });
    setQrDataUrl(url);
  };

  const handleCashTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosNotice(null);
    if (!active) return;

    const tier = active.tiers.find((t) => t.id === selectedTierId);
    if (!tier) {
      setPosNotice({ ok: false, text: "Pick a ticket type first." });
      return;
    }
    const cleanPhone = normalizeIndianPhone(guestPhone);
    if (!cleanPhone) {
      setPosNotice({ ok: false, text: "Enter a valid 10-digit mobile number." });
      return;
    }
    if (guestName.trim().length < 2) {
      setPosNotice({ ok: false, text: "Enter the guest's full name." });
      return;
    }
    if (active.todayCashCollectedInr + tier.priceInr > active.maxDailyFloatInr) {
      setPosNotice({
        ok: false,
        text: `Daily cash limit (${formatInr(active.maxDailyFloatInr)}) reached. Hand over cash to your organizer or use the UPI QR tab.`,
      });
      return;
    }

    if (isDemoMode) {
      const commissionEarned =
        Math.round(tier.priceInr * active.commissionRatePercent) / 100;
      const newOrderId = `ORD-${Math.floor(8900 + Math.random() * 900)}`;
      setAssignments((prev) =>
        prev.map((a) =>
          a.eventId !== active.eventId
            ? a
            : {
                ...a,
                todayCashCollectedInr: a.todayCashCollectedInr + tier.priceInr,
                totalCashCollectedInr: a.totalCashCollectedInr + tier.priceInr,
                totalCommissionInr: Number((a.totalCommissionInr + commissionEarned).toFixed(2)),
                ticketsSoldCount: a.ticketsSoldCount + 1,
                tiers: a.tiers.map((t) =>
                  t.id === tier.id ? { ...t, remaining: Math.max(0, t.remaining - 1) } : t,
                ),
                recentSales: [
                  {
                    id: `sample-${Date.now()}`,
                    orderId: newOrderId,
                    attendeeName: guestName.trim(),
                    tierName: tier.name,
                    paymentMode: "cash",
                    amountInr: tier.priceInr,
                    commissionInr: commissionEarned,
                    createdAt: new Date().toISOString(),
                  },
                  ...a.recentSales,
                ],
              },
        ),
      );
      setGuestName("");
      setGuestPhone("");
      setGuestRollNo("");
      setPosNotice({
        ok: true,
        text: `Sample pass ${newOrderId} issued for ${tier.name} (${formatInr(tier.priceInr)}).`,
      });
      return;
    }

    setSubmittingSale(true);
    try {
      const token = await getToken();
      if (!token) {
        setPosNotice({ ok: false, text: "Sign in again to issue a live ticket." });
        return;
      }
      const idempotencyKey =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID().replace(/-/g, "")
          : `prm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const res = await fetch(`${API_URL}/api/v1/promoters/pos/issue-cash-ticket`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          eventId: active.eventId,
          tierId: tier.id,
          attendeeName: guestName.trim(),
          attendeePhone: cleanPhone,
          ...(guestRollNo.trim() ? { attendeeRollNo: guestRollNo.trim() } : {}),
          cashCollectedPaise: tier.pricePaise,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        data?: { orderId: string; ticketId: string };
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        setPosNotice({
          ok: false,
          text: json?.error?.message ?? "Could not issue cash ticket.",
        });
        return;
      }

      setGuestName("");
      setGuestPhone("");
      setGuestRollNo("");
      setPosNotice({
        ok: true,
        text: `Ticket issued! Ref: ${json?.data?.orderId?.slice(0, 8).toUpperCase() ?? "CONFIRMED"}`,
      });
      await loadPromoter();
    } catch {
      setPosNotice({
        ok: false,
        text: "Connection lost. Check your signal and retry.",
      });
    } finally {
      setSubmittingSale(false);
    }
  };

  const exportSalesCsv = () => {
    if (!active) return;
    const header = ["Order Ref", "Guest Name", "Ticket Type", "Method", "Amount INR", "Your Share INR", "Time"];
    const rows = active.recentSales.map((s) => [
      s.orderId,
      s.attendeeName,
      s.tierName,
      s.paymentMode.toUpperCase(),
      s.amountInr,
      s.commissionInr,
      s.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${active.eventSlug}-promoter-sales.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isLoaded && !authReadyTimeout) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-3.5" aria-busy="true" aria-label="Loading promoter hub">
          <div className="h-8 w-40 rounded-lg bg-[var(--host-bg-card)] tick8s-sk-bar" />
          <div className="h-48 w-full rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
        </div>
      </HostPortalShell>
    );
  }

  if (!isSignedIn && !isDemoMode) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <section className="host-card w-full max-w-md p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <HostStatusBadge tone="mint" dot className="mb-1">
                  SALES DESK
                </HostStatusBadge>
                <h1 className="font-display text-xl font-bold tracking-tight text-[var(--host-text-primary)]">
                  Promoter &amp; Sales Hub
                </h1>
              </div>
            </div>
            <HostThemeSwitch />
          </div>

          <p className="text-[13.5px] leading-relaxed text-[var(--host-text-muted)]">
            Sign in with your Google email to view your referral link, sell cash tickets within your daily limit, and take direct UPI payments.
          </p>

          <div className="flex flex-col gap-2.5">
            {isLoaded ? (
              <SignInButton mode="modal">
                <HostButton variant="primary" size="lg" className="w-full">
                  Sign in with Google
                </HostButton>
              </SignInButton>
            ) : (
              <HostButton variant="secondary" size="lg" className="w-full" disabled>
                Connecting Sign-In...
              </HostButton>
            )}
            <HostButton variant="secondary" size="md" className="w-full" onClick={enterSamplePreview}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Try Sample Mode</span>
            </HostButton>
          </div>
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

  if ((status === "not_invited" || status === "error") && !isDemoMode) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="host-card w-full max-w-md p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--host-crimson-text)]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              <h1 className="font-display font-bold text-lg text-[var(--host-text-primary)]">
                {status === "not_invited" ? "Promoter Invite Needed" : "Connection Problem"}
              </h1>
            </div>
            <HostThemeSwitch />
          </div>
          <HostErrorBanner
            title={status === "not_invited" ? "No active event invite found" : "Could not load your sales desk"}
            message={
              status === "not_invited"
                ? "This account is not listed as an active promoter yet. Ask the event organizer to add your phone/email from the Host Dashboard."
                : (apiErrorMsg ?? "Please check your internet connection and try again.")
            }
            onRetry={loadPromoter}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <UserButton />
            <div className="flex items-center gap-2">
              <HostButton variant="secondary" size="sm" onClick={() => void loadPromoter()}>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </HostButton>
              <HostButton variant="primary" size="sm" onClick={enterSamplePreview}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Sample Mode</span>
              </HostButton>
            </div>
          </div>
        </div>
      </HostPortalShell>
    );
  }

  if (!active) return null;

  const floatPct =
    active.maxDailyFloatInr > 0
      ? Math.min(100, Math.round((active.todayCashCollectedInr / active.maxDailyFloatInr) * 100))
      : 0;
  const remainingFloatInr = Math.max(0, active.maxDailyFloatInr - active.todayCashCollectedInr);
  const floatTone = floatPct >= 90 ? "crimson" : floatPct >= 75 ? "amber" : "mint";
  const quotaPct =
    active.targetQuota > 0
      ? Math.min(100, Math.round((active.ticketsSoldCount / active.targetQuota) * 100))
      : 0;

  const publicConsumerUrl =
    process.env.NEXT_PUBLIC_CONSUMER_URL?.replace(/\/$/, "") ||
    "https://web-consumer-phi.vercel.app";
  const referralUrl = `${publicConsumerUrl}/events/${active.eventSlug}?ref=${encodeURIComponent(active.referralCode)}`;

  const handleShareLink = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: active.eventTitle,
          text: `Book passes for ${active.eventTitle} on Tick8's`,
          url: referralUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back cleanly to clipboard copy
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <HostPortalShell>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-3 p-2.5 pb-24 sm:gap-[14px] sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden lg:pb-[14px]">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Promoter navigation"
          className="hidden lg:flex w-[252px] shrink-0 flex-col justify-between rounded-[24px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-3.5 shadow-[var(--fy-shadow)]"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 px-2 pt-1">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--host-mint)]">
                  SALES DESK
                </p>
                <p className="font-display text-[13.5px] font-bold text-[var(--host-text-primary)] truncate">
                  {active.eventTitle}
                </p>
              </div>
            </div>

            {assignments.length > 1 ? (
              <label className="block px-1">
                <span className="sr-only">Switch event</span>
                <select
                  value={active.eventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-2.5 text-xs font-medium text-[var(--host-text-primary)]"
                >
                  {assignments.map((a) => (
                    <option key={a.eventId} value={a.eventId}>
                      {a.eventTitle}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <div className="host-card-raised rounded-2xl p-3 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-text-dim)]">
                YOUR RATE
              </p>
              <p className="font-display text-[14px] font-bold text-[var(--host-text-primary)]">
                {active.commissionRatePercent}% Per Sale
              </p>
              <HostStatusBadge tone={isDemoMode ? "amber" : "mint"} dot>
                {isDemoMode ? "SAMPLE MODE" : `CODE ${active.referralCode}`}
              </HostStatusBadge>
            </div>

            <nav className="space-y-1" aria-label="Promoter sections">
              {(
                [
                  { id: "overview", label: "Overview", icon: Sparkles },
                  { id: "pos", label: "Cash Desk", icon: Banknote },
                  { id: "qr", label: "UPI Payment QR", icon: QrCode },
                  { id: "ledger", label: "Sales History", icon: Receipt },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isSelected = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`w-full min-h-[44px] flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-display cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[var(--fy-soft)] font-semibold text-[var(--host-text-primary)] shadow-[inset_2px_0_0_var(--fy-mark)]"
                        : "font-medium text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${isSelected ? "text-[var(--fy-mark)]" : "text-[var(--host-text-muted)]"}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="host-card-raised rounded-2xl p-3 space-y-1">
            <p className="font-mono text-[10px] uppercase text-[var(--host-text-dim)]">DAILY CASH LIMIT</p>
            <p className="font-mono text-[13px] font-bold text-[var(--host-text-primary)] host-tabular">
              {floatPct}% of {formatInr(active.maxDailyFloatInr)}
            </p>
          </div>
        </aside>

        {/* Right Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
          <header className="flex h-[58px] sm:h-[64px] shrink-0 items-center justify-between gap-3 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 sm:px-5 shadow-[var(--fy-shadow)]">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="lg:hidden grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-mint)] lg:hidden">
                  {isDemoMode ? "SAMPLE MODE" : `CODE ${active.referralCode}`}
                </p>
                <h1 className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight text-[var(--host-text-primary)] truncate">
                  {active.eventTitle}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <HostThemeSwitch />
              {isSignedIn ? <UserButton /> : (
                <SignInButton mode="modal">
                  <HostButton variant="primary" size="sm">Sign In</HostButton>
                </SignInButton>
              )}
            </div>
          </header>

          {/* Main Canvas */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] lg:min-h-0">
            <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-5 sm:px-6 sm:py-6 space-y-5">
              <HostViewHead
                title={
                  tab === "pos"
                    ? "Sell a Cash Ticket"
                    : tab === "qr"
                      ? "Take a UPI Payment"
                      : tab === "ledger"
                        ? "Your Sales History"
                        : "Promoter & Sales Hub"
                }
                sub={
                  tab === "pos"
                    ? "Collect cash from a guest and issue an instant pass"
                    : tab === "qr"
                      ? "UPI payments go directly to the organizer — they never count against your cash limit"
                      : tab === "ledger"
                        ? "Every cash and online referral sale recorded for your account"
                        : "Share your ticket link, issue cash passes, and watch your daily cash limit"
                }
                right={
                  <HostStatusBadge tone={isDemoMode ? "amber" : "mint"} dot className="hidden sm:inline-flex">
                    {isDemoMode ? "SAMPLE MODE" : `LIVE · ${active.referralCode}`}
                  </HostStatusBadge>
                }
              />

              {/* KPI Row */}
              {tab === "overview" && (
                <section
                  aria-label="Your earnings and cash limit"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5"
                >
                  <HostMetricCard
                    hero
                    className="col-span-2 sm:col-span-1"
                    label={`Commission (${active.commissionRatePercent}%)`}
                    value={formatInr(active.totalCommissionInr)}
                    subtext="Your total earned share"
                    icon={<IndianRupee className="h-4 w-4" aria-hidden="true" />}
                    badge={
                      <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                        EARNED
                      </span>
                    }
                  />

                  <div className="host-card rounded-[18px] sm:rounded-[20px] p-4 sm:p-5 flex flex-col justify-between gap-2.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] sm:text-[13px] font-semibold text-[var(--host-text-secondary)] truncate">
                        Today&apos;s Cash
                      </span>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-amber)]">
                        <Wallet className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="font-display text-[22px] sm:text-[30px] font-bold leading-none tracking-[-0.03em] text-[var(--host-text-primary)] host-tabular truncate">
                      {formatInr(active.todayCashCollectedInr)}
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
                          Limit {formatInr(active.maxDailyFloatInr)}
                        </span>
                        <HostStatusBadge tone={floatTone}>{floatPct}%</HostStatusBadge>
                      </div>
                    </div>
                  </div>

                  <HostMetricCard
                    label="Cash Room Left"
                    value={formatInr(remainingFloatInr)}
                    subtext="Before handing cash over"
                    icon={<Banknote className="h-4 w-4 text-[var(--host-blue)]" aria-hidden="true" />}
                    badge={
                      <HostStatusBadge tone={remainingFloatInr > 0 ? "blue" : "crimson"}>
                        {remainingFloatInr > 0 ? "OPEN" : "FULL"}
                      </HostStatusBadge>
                    }
                  />

                  <HostMetricCard
                    label="Tickets Sold"
                    value={`${active.ticketsSoldCount}`}
                    subtext={`Goal: ${active.targetQuota} (${quotaPct}%)`}
                    icon={<Ticket className="h-4 w-4 text-[var(--host-mint)]" aria-hidden="true" />}
                    badge={<HostStatusBadge tone="mint">{quotaPct}%</HostStatusBadge>}
                  />
                </section>
              )}

              {/* Share Referral Link */}
              {tab === "overview" && (
                <section className="host-card p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-mark)]">
                        <Link2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)] truncate">
                          Your Booking Link
                        </h2>
                        <p className="text-[12px] text-[var(--host-text-muted)] truncate">
                          Send this link to buyers so online orders credit your account automatically
                        </p>
                      </div>
                    </div>
                    <HostStatusBadge tone="neutral">{active.referralCode}</HostStatusBadge>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      readOnly
                      aria-label="Promoter referral URL"
                      value={referralUrl}
                      className="flex-1 min-h-[44px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 font-mono text-[14px] sm:text-[12.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                    />
                    <div className="flex gap-2">
                      <HostButton
                        variant={copied ? "primary" : "secondary"}
                        size="md"
                        className="min-h-[44px] flex-1 sm:flex-initial"
                        onClick={() => {
                          void navigator.clipboard?.writeText(referralUrl);
                          setCopied(true);
                          window.setTimeout(() => setCopied(false), 1800);
                        }}
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        <span>{copied ? "Copied" : "Copy Link"}</span>
                      </HostButton>
                      <HostButton
                        variant="primary"
                        size="md"
                        className="min-h-[44px] flex-1 sm:flex-initial"
                        onClick={() => void handleShareLink()}
                      >
                        <Share2 className="h-4 w-4" aria-hidden="true" />
                        <span>Share</span>
                      </HostButton>
                    </div>
                  </div>
                </section>
              )}

              {/* Cash Ticket POS */}
              {(tab === "overview" || tab === "pos") && (
                <section className="host-card p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-mark)]">
                        <Banknote className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)]">
                          Sell a Cash Ticket
                        </h2>
                        <p className="text-[12px] text-[var(--host-text-muted)]">
                          Take cash in person and send the ticket straight to the guest
                        </p>
                      </div>
                    </div>
                    <HostStatusBadge tone={remainingFloatInr > 0 ? "mint" : "crimson"}>
                      Room left: {formatInr(remainingFloatInr)}
                    </HostStatusBadge>
                  </div>

                  {active.tiers.length === 0 ? (
                    <HostEmptyState
                      icon={<Ticket className="h-5 w-5" />}
                      title="No ticket types available"
                      description="Ask your organizer to open at least one ticket tier for this event."
                    />
                  ) : (
                    <form onSubmit={(e) => void handleCashTicketSubmit(e)} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-[var(--host-text-secondary)]">
                            Ticket Type
                          </span>
                          <select
                            value={selectedTierId}
                            onChange={(e) => setSelectedTierId(e.target.value)}
                            className="w-full min-h-[44px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-[15px] sm:text-sm text-[var(--host-text-primary)]"
                          >
                            {active.tiers.map((tier) => (
                              <option key={tier.id} value={tier.id} disabled={tier.remaining === 0}>
                                {tier.name} · {formatInr(tier.priceInr)} ({tier.remaining} left)
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-[var(--host-text-secondary)]">
                            Guest Name
                          </span>
                          <input
                            type="text"
                            required
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            placeholder="e.g. Ankit Sharma"
                            className="w-full min-h-[44px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-[16px] sm:text-sm text-[var(--host-text-primary)]"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-[var(--host-text-secondary)]">
                            Mobile Number (10 digits)
                          </span>
                          <input
                            type="tel"
                            required
                            inputMode="tel"
                            value={guestPhone}
                            onChange={(e) => setGuestPhone(e.target.value)}
                            placeholder="9876543210"
                            className="w-full min-h-[44px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 font-mono text-[16px] sm:text-sm text-[var(--host-text-primary)]"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-[var(--host-text-secondary)]">
                            College Roll / ID (Optional)
                          </span>
                          <input
                            type="text"
                            value={guestRollNo}
                            onChange={(e) => setGuestRollNo(e.target.value)}
                            placeholder="Optional"
                            className="w-full min-h-[44px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-[16px] sm:text-sm text-[var(--host-text-primary)]"
                          />
                        </label>
                      </div>

                      {posNotice ? (
                        <div
                          role="status"
                          className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium flex items-center gap-2 ${
                            posNotice.ok
                              ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                              : "border-[var(--host-crimson)] bg-[var(--host-crimson-bg)] text-[var(--host-crimson-text)]"
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{posNotice.text}</span>
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-xs text-[var(--host-text-muted)]">
                          Collect exact cash amount before pressing Issue Ticket.
                        </span>
                        <HostButton
                          type="submit"
                          variant="primary"
                          size="md"
                          disabled={submittingSale}
                          className="min-h-[44px]"
                        >
                          <Ticket className="h-4 w-4" aria-hidden="true" />
                          <span>{submittingSale ? "Issuing Pass..." : "Issue Cash Ticket"}</span>
                        </HostButton>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* Dynamic UPI QR Collection */}
              {(tab === "overview" || tab === "qr") && (
                <section className="host-card p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-mark)]">
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)] truncate">
                          UPI Payment QR
                        </h2>
                        <p className="text-[12px] text-[var(--host-text-muted)] truncate">
                          {active.upiVpa
                            ? `Pays straight into organizer UPI (${active.upiVpa})`
                            : "Organizer needs to set a UPI ID in Bank Settings"}
                        </p>
                      </div>
                    </div>
                    <HostStatusBadge tone="mint" dot>
                      DIRECT UPI
                    </HostStatusBadge>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {active.tiers.map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => void generateUpiQr(String(tier.priceInr))}
                        className="host-fy-chip min-h-[44px] rounded-full px-3.5 py-2 font-mono text-[12.5px] font-semibold cursor-pointer"
                      >
                        {tier.name} · {formatInr(tier.priceInr)}
                      </button>
                    ))}
                    {QUICK_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        aria-pressed={upiAmount === amt}
                        onClick={() => void generateUpiQr(amt)}
                        className="host-fy-chip min-h-[44px] rounded-full px-3.5 py-2 font-mono text-[12.5px] font-semibold cursor-pointer"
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
                      className="flex-1 min-h-[44px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 font-mono text-[16px] sm:text-[14px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                    />
                    <HostButton
                      variant="primary"
                      size="md"
                      className="min-h-[44px]"
                      onClick={() => void generateUpiQr()}
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>Show UPI QR</span>
                    </HostButton>
                  </div>

                  {qrError ? (
                    <p className="text-sm font-medium text-[var(--host-crimson-text)]">
                      {qrError}
                    </p>
                  ) : null}

                  {qrDataUrl ? (
                    <div className="host-card-raised rounded-2xl p-5 flex flex-col items-center gap-3">
                      <div className="rounded-2xl bg-white p-3 shadow-sm">
                        <img src={qrDataUrl} alt="UPI Payment QR Code" className="w-48 h-48" />
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <HostStatusBadge tone="mint" dot>
                          PAY {formatInr(Number(upiAmount))}
                        </HostStatusBadge>
                        <span className="font-mono text-[11px] text-[var(--host-text-muted)]">
                          REF: {active.referralCode}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </section>
              )}

              {/* Sales History / Ledger */}
              {(tab === "overview" || tab === "ledger") && (
                <section className="host-card p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)]">
                        Recent Ticket Sales
                      </h2>
                      <p className="text-[12px] text-[var(--host-text-muted)]">
                        Total cash collected all time: {formatInr(active.totalCashCollectedInr)}
                      </p>
                    </div>
                    {active.recentSales.length > 0 ? (
                      <HostButton variant="secondary" size="sm" onClick={exportSalesCsv}>
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download CSV</span>
                      </HostButton>
                    ) : null}
                  </div>

                  {active.recentSales.length === 0 ? (
                    <HostEmptyState
                      icon={<Receipt className="h-5 w-5" />}
                      title="No sales recorded yet"
                      description="Share your booking link or sell your first cash ticket to see sales here."
                    />
                  ) : (
                    <div className="space-y-2">
                      {active.recentSales.map((sale) => (
                        <div
                          key={sale.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="font-display text-sm font-semibold text-[var(--host-text-primary)] truncate">
                              {sale.attendeeName}
                            </p>
                            <p className="text-xs text-[var(--host-text-muted)]">
                              {sale.tierName} · {sale.paymentMode.toUpperCase()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-sm font-bold text-[var(--host-text-primary)] host-tabular">
                              {formatInr(sale.amountInr)}
                            </p>
                            <p className="font-mono text-[11px] text-[var(--host-mint)] host-tabular">
                              +{formatInr(sale.commissionInr)} share
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </main>
          </div>
        </div>
      </div>

      <HostFloatingDock
        ariaLabel="Promoter navigation"
        activeId={tab}
        onSelect={setTab}
        items={[
          { id: "overview", label: "Overview", icon: <Sparkles className="h-[18px] w-[18px]" /> },
          { id: "pos", label: "Cash", icon: <Banknote className="h-[18px] w-[18px]" /> },
          { id: "qr", label: "UPI QR", icon: <QrCode className="h-[18px] w-[18px]" /> },
          { id: "ledger", label: "Sales", icon: <Receipt className="h-[18px] w-[18px]" /> },
        ]}
      />
    </HostPortalShell>
  );
}
