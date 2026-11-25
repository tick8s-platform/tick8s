"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Check,
  CheckCircle,
  Clock,
  Copy,
  DeviceMobile,
  Lightning,
  Plus,
  Trash,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { ChamferedButton, TabularPrice } from "@tick8s/ui";
import type { SplitStatusDto } from "@tick8s/types";
import { getEventTiers, type DiscoveryEvent } from "../lib/demo-data";
import {
  fetchDigitalPass,
  fetchSplitStatus,
  initiateSplitOrder,
  paySplitShare,
} from "../lib/api";
import { useClerkSession } from "../lib/clerk-session-context";
import { saveOfflinePass } from "../lib/offline-db";
import { loadLocalProfile } from "../lib/profile-store";
import {
  UPI_APP_TARGETS,
  buildUpiIntentUri,
  computeClientOrderBreakdown,
  formatInrFromPaise,
  getRazorpayPublicKey,
  openRazorpayCheckout,
} from "../lib/razorpay";

interface DraftMember {
  id: string;
  name: string;
  customAmountInr: number;
}

function distributeEqualPaise(totalPaise: number, count: number): number[] {
  const safeCount = Math.max(1, count);
  const base = Math.floor(totalPaise / safeCount);
  const remainder = totalPaise - base * safeCount;
  return Array.from({ length: safeCount }, (_, idx) =>
    idx < remainder ? base + 1 : base,
  );
}

export function SplitPayment({
  event,
  initialTierIndex = 0,
  initialQuantity = 4,
  organizerName = "",
}: {
  event: DiscoveryEvent;
  initialTierIndex?: number;
  initialQuantity?: number;
  organizerName?: string;
}) {
  const router = useRouter();
  const session = useClerkSession();
  const tiers = useMemo(() => getEventTiers(event), [event]);

  const [tierIndex, setTierIndex] = useState(
    Math.max(0, Math.min(tiers.length - 1, initialTierIndex)),
  );
  const [passCount, setPassCount] = useState(
    Math.max(2, Math.min(10, initialQuantity)),
  );
  const [splitMode, setSplitMode] = useState<"equal" | "custom">("equal");
  const [leaderName, setLeaderName] = useState(organizerName);
  const [leaderPhone, setLeaderPhone] = useState("");
  const [draftMembers, setDraftMembers] = useState<DraftMember[]>(() =>
    Array.from({ length: Math.max(2, Math.min(10, initialQuantity)) }, (_, idx) => ({
      id: idx === 0 ? "leader" : `m-${idx}`,
      name: idx === 0 ? organizerName || "You (Leader)" : `Friend ${idx}`,
      customAmountInr: 0,
    })),
  );
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeSplit, setActiveSplit] = useState<SplitStatusDto | null>(null);

  useEffect(() => {
    const local = loadLocalProfile();
    const resolvedName = organizerName || session.fullName || local.fullName || "";
    const resolvedPhone = session.phone || local.phone || "";
    setLeaderName((prev) => prev || resolvedName);
    setLeaderPhone((prev) => prev || resolvedPhone);
    if (resolvedName) {
      setDraftMembers((prev) =>
        prev.map((m, idx) => (idx === 0 ? { ...m, name: resolvedName } : m)),
      );
    }
  }, [organizerName, session.fullName, session.phone]);

  const tier = tiers[tierIndex] ?? tiers[0]!;
  const squadMinQty = tier.squadMinQty ?? 4;
  const squadDiscountPct = tier.squadDiscountPct ?? 15;
  const breakdown = computeClientOrderBreakdown({
    unitPriceInr: tier.price,
    quantity: passCount,
    squadMinQty,
    squadDiscountPct,
  });
  const discountPaise = breakdown.discountPaise;
  const grandTotalPaise = breakdown.totalPaise;

  const equalSharesPaise = useMemo(
    () => distributeEqualPaise(grandTotalPaise, draftMembers.length),
    [grandTotalPaise, draftMembers.length],
  );

  // Keep custom amounts initialized cleanly when switching mode or pass count
  function syncDraftCount(nextPassCount: number) {
    const safe = Math.max(2, Math.min(10, nextPassCount));
    setPassCount(safe);
    setDraftMembers((prev) => {
      if (prev.length === safe) return prev;
      if (prev.length < safe) {
        const extra = Array.from({ length: safe - prev.length }, (_, i) => ({
          id: `m-${Date.now()}-${i}`,
          name: `Friend ${prev.length + i}`,
          customAmountInr: 0,
        }));
        return [...prev, ...extra];
      }
      return prev.slice(0, safe);
    });
  }

  function removeDraftMember(memberId: string) {
    setDraftMembers((prev) => {
      if (prev.length <= 2) return prev;
      const next = prev.filter((item) => item.id !== memberId);
      setPassCount(next.length);
      return next;
    });
  }

  async function handleCreatePool() {
    setErrorMsg(null);
    const cleanName = leaderName.trim();
    const digits = leaderPhone.replace(/\D/g, "");
    const e164 =
      digits.length === 10 && /^[6-9]/.test(digits)
        ? `+91${digits}`
        : leaderPhone.trim().startsWith("+")
          ? `+${digits}`
          : "";

    if (cleanName.length < 2) {
      setErrorMsg("Enter your full name to lead the squad.");
      return;
    }
    if (!/^\+[1-9]\d{7,14}$/.test(e164)) {
      setErrorMsg("Enter a valid 10-digit WhatsApp mobile number.");
      return;
    }

    if (session.clerkEnabled && !session.isSignedIn) {
      session.openSignIn();
      return;
    }

    const token = await session.getToken();
    if (!token) {
      setErrorMsg("Sign in to lock squad seats.");
      if (session.clerkEnabled) session.openSignIn();
      return;
    }

    const membersPayload = draftMembers.map((m, idx) => ({
      name: idx === 0 ? cleanName : m.name.trim() || `Friend ${idx}`,
      ...(idx === 0 ? { phone: e164 } : {}),
      amountPaise:
        splitMode === "equal"
          ? (equalSharesPaise[idx] ?? 0)
          : Math.round(m.customAmountInr * 100),
    }));

    const allocated = membersPayload.reduce((sum, m) => sum + m.amountPaise, 0);
    if (Math.abs(allocated - grandTotalPaise) > 100) {
      setErrorMsg(
        `Custom shares must total ${formatInrFromPaise(grandTotalPaise)}.`,
      );
      return;
    }

    setCreating(true);
    try {
      const split = await initiateSplitOrder(
        {
          eventId: event.id,
          tierId: tier.id,
          quantity: passCount,
          attendeeName: cleanName,
          attendeePhone: e164,
          members: membersPayload,
        },
        token,
      );
      setActiveSplit(split);
      router.replace(`/split/${split.splitToken}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create squad split.",
      );
    } finally {
      setCreating(false);
    }
  }

  if (activeSplit) {
    return <SplitRoomTracker initialSplit={activeSplit} />;
  }

  return (
    <div className="sp-root">
      <div className="sp-top">
        <Link
          href={`/checkout/${event.id}?tier=${tierIndex}&qty=${passCount}`}
          className="sp-back"
        >
          <ArrowLeft size={16} weight="bold" />
          <span>Back to checkout</span>
        </Link>
      </div>

      <h1 className="sp-title display">Split with your squad</h1>
      <p className="sp-sub">
        {event.title} · <span className="tabular">{event.dateLabel}</span> ·{" "}
        {event.venue}
      </p>

      <div className="sp-grid">
        <div className="sp-col">
          <div className="sp-card">
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              1 · Tier &amp; pass count
            </div>
            <div className="sp-tier-pills">
              {tiers.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTierIndex(idx)}
                  className={`sp-pill ${idx === tierIndex ? "sp-pill-active" : ""}`}
                >
                  <span>{t.name}</span>
                  <span className="tabular">₹{t.price}</span>
                </button>
              ))}
            </div>

            <div className="sp-count-row">
              <div>
                <div className="display" style={{ fontWeight: 700 }}>
                  Squad size ({passCount} passes)
                </div>
                <div className="muted" style={{ fontSize: 12.5 }}>
                  {passCount >= squadMinQty
                    ? `${squadDiscountPct}% squad savings active`
                    : `Add ${squadMinQty - passCount} more for ${squadDiscountPct}% off`}
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button
                  type="button"
                  className="sp-step-btn"
                  onClick={() => syncDraftCount(passCount - 1)}
                  disabled={passCount <= 2}
                  aria-label="Remove pass"
                >
                  −
                </button>
                <span className="tabular" style={{ minWidth: 24, textAlign: "center", fontWeight: 700 }}>
                  {passCount}
                </span>
                <button
                  type="button"
                  className="sp-step-btn"
                  onClick={() => syncDraftCount(passCount + 1)}
                  disabled={passCount >= 10}
                  aria-label="Add pass"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="sp-card">
            <div className="sp-card-head">
              <span className="eyebrow">2 · Squad roster</span>
              <div className="sp-mode-tabs">
                <button
                  type="button"
                  onClick={() => setSplitMode("equal")}
                  className={`sp-mode-btn ${splitMode === "equal" ? "sp-mode-active" : ""}`}
                >
                  Equal split
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftMembers((prev) =>
                      prev.map((m, i) => ({
                        ...m,
                        customAmountInr: Math.round((equalSharesPaise[i] ?? 0) / 100),
                      })),
                    );
                    setSplitMode("custom");
                  }}
                  className={`sp-mode-btn ${splitMode === "custom" ? "sp-mode-active" : ""}`}
                >
                  Custom
                </button>
              </div>
            </div>

            <div className="sp-leader-fields">
              <input
                type="text"
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                placeholder="Your full name (Squad leader)"
                className="sp-input"
              />
              <input
                type="tel"
                value={leaderPhone}
                onChange={(e) => setLeaderPhone(e.target.value)}
                placeholder="Your WhatsApp (+91...)"
                className="sp-input tabular"
              />
            </div>

            <div className="sp-member-list">
              {draftMembers.map((member, idx) => (
                <div key={member.id} className="sp-member-row">
                  <input
                    type="text"
                    value={idx === 0 ? leaderName || "You (Leader)" : member.name}
                    disabled={idx === 0}
                    onChange={(e) =>
                      setDraftMembers((prev) =>
                        prev.map((m) =>
                          m.id === member.id ? { ...m, name: e.target.value } : m,
                        ),
                      )
                    }
                    className="sp-input"
                    aria-label={`Member ${idx + 1} name`}
                  />
                  {splitMode === "equal" ? (
                    <span className="tabular sp-share-chip">
                      {formatInrFromPaise(equalSharesPaise[idx] ?? 0)}
                    </span>
                  ) : (
                    <input
                      type="number"
                      min={1}
                      value={member.customAmountInr}
                      onChange={(e) => {
                        const val = Number.parseFloat(e.target.value) || 0;
                        setDraftMembers((prev) =>
                          prev.map((m) =>
                            m.id === member.id ? { ...m, customAmountInr: val } : m,
                          ),
                        );
                      }}
                      className="sp-input tabular"
                      style={{ width: 110 }}
                    />
                  )}
                  {idx > 1 && (
                    <button
                      type="button"
                      className="sp-remove-btn"
                      onClick={() => removeDraftMember(member.id)}
                      aria-label={`Remove ${member.name || "member"}`}
                    >
                      <Trash size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {passCount < 10 && (
              <button
                type="button"
                className="ghost-button"
                style={{ marginTop: 12 }}
                onClick={() => syncDraftCount(passCount + 1)}
              >
                <Plus size={14} style={{ marginRight: 6 }} />
                <span>Add friend</span>
              </button>
            )}
          </div>
        </div>

        <aside className="sp-summary">
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            30-minute squad hold
          </div>
          <div className="sp-total-line">
            <span>Total pool</span>
            <TabularPrice amountInr={grandTotalPaise / 100} size={24} />
          </div>
          <p className="muted" style={{ fontSize: 12.5, margin: "8px 0 18px", lineHeight: 1.55 }}>
            Includes {passCount}× {tier.name}, 2.5% fee + GST
            {discountPaise > 0 ? `, minus ${squadDiscountPct}% squad savings` : ""}.
            Passes mint automatically as soon as all shares settle.
          </p>

          {errorMsg && (
            <p style={{ color: "var(--crimson)", fontSize: 12.5, marginBottom: 12 }}>
              {errorMsg}
            </p>
          )}

          <ChamferedButton
            size="lg"
            loading={creating}
            onClick={() => void handleCreatePool()}
            style={{ width: "100%" }}
          >
            Create split &amp; share link
          </ChamferedButton>
        </aside>
      </div>

      <style>{splitStyles}</style>
    </div>
  );
}

export function SplitRoomTracker({
  initialSplit,
}: {
  initialSplit: SplitStatusDto;
}) {
  const session = useClerkSession();
  const [split, setSplit] = useState<SplitStatusDto>(initialSplit);
  const [copied, setCopied] = useState(false);
  const [payingOrder, setPayingOrder] = useState<{
    gatewayOrderId: string;
    amountPaise: number;
    label: string;
    eventTitle: string;
  } | null>(null);
  const [sharePromptTarget, setSharePromptTarget] = useState<{
    shareId: string;
    memberName: string;
    amountPaise: number;
    coverRemaining: boolean;
  } | null>(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [payError, setPayError] = useState<string | null>(null);

  // Sync hold countdown
  useEffect(() => {
    const targetMs = Date.parse(split.expiresAt);
    const update = () => {
      setRemainingSec(Math.max(0, Math.floor((targetMs - Date.now()) / 1000)));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [split.expiresAt]);

  // Poll live split status every 3s while pending
  useEffect(() => {
    if (split.status !== "pending") return;
    let cancelled = false;
    const interval = window.setInterval(() => {
      void fetchSplitStatus(split.splitToken)
        .then((next) => {
          if (!cancelled) {
            setSplit(next);
            if (next.status === "settled") {
              setPayingOrder(null);
            }
          }
        })
        .catch(() => {});
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [split.splitToken, split.status]);

  // Cache issued pass in Dexie once settled and signed in
  useEffect(() => {
    if (split.status !== "settled" || split.ticketIds.length === 0) return;
    void session.getToken().then((token) => {
      if (!token) return;
      return fetchDigitalPass(split.ticketIds[0]!, token).then((pass) =>
        saveOfflinePass({
          ticketId: pass.ticketId,
          eventId: pass.eventId,
          serial: pass.serial,
          eventTitle: pass.eventTitle,
          venue: pass.venueName,
          district: pass.district,
          tierName: pass.tierName,
          startsAt: pass.startsAt,
          attendeeName: pass.attendeeName,
          attendeePhone: pass.attendeePhone,
          totpSecret: pass.totpSecret,
          scanStatus: pass.scanStatus,
          serverTimeOffsetMs: pass.serverTimeMs - Date.now(),
          savedAt: Date.now(),
        }),
      );
    }).catch(() => {});
  }, [split.status, split.ticketIds, session]);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/split/${split.splitToken}`
      : `/split/${split.splitToken}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Join our tick8's squad for ${split.eventTitle} (${split.roomCode}). Pay your share here: ${shareUrl}`,
  )}`;

  const paidCount = split.shares.filter((s) => s.status === "paid").length;
  const pct =
    split.totalAmountPaise > 0
      ? Math.min(100, Math.round((split.settledAmountPaise / split.totalAmountPaise) * 100))
      : 0;

  async function startSharePayment(
    shareId: string,
    label: string,
    coverRemaining = false,
    payerName?: string,
  ) {
    setPayError(null);
    try {
      const cleanPayer = payerName?.trim();
      const res = await paySplitShare(split.splitToken, shareId, {
        coverRemaining,
        ...(cleanPayer ? { payerName: cleanPayer } : {}),
      });
      setSharePromptTarget(null);
      setPayingOrder({
        gatewayOrderId: res.gatewayOrderId,
        amountPaise: res.amountPaise,
        label,
        eventTitle: split.eventTitle,
      });
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Could not start UPI payment");
    }
  }

  const mins = Math.floor(remainingSec / 60).toString().padStart(2, "0");
  const secs = (remainingSec % 60).toString().padStart(2, "0");
  const firstPending = split.shares.find((s) => s.status === "pending");

  return (
    <div className="sp-root">
      <div className="sp-top">
        <Link href={`/events/${split.eventSlug}`} className="sp-back">
          <ArrowLeft size={16} weight="bold" />
          <span>{split.eventTitle}</span>
        </Link>
        <span className="tabular sp-hold-badge">
          <Clock size={13} />
          <span>{split.status === "settled" ? "SETTLED" : `${mins}:${secs}`}</span>
        </span>
      </div>

      <h1 className="sp-title display">
        {split.status === "settled"
          ? "Squad passes unlocked"
          : "Pay your squad share"}
      </h1>
      <p className="sp-sub">
        Room <span className="tabular">{split.roomCode}</span> · {split.quantity}×{" "}
        {split.tierName} · {split.venueName}
      </p>

      <div className="sp-card" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <span className="tabular" style={{ fontWeight: 700, color: "var(--mint)" }}>
            {formatInrFromPaise(split.settledAmountPaise)} /{" "}
            {formatInrFromPaise(split.totalAmountPaise)}
          </span>
          <span className="muted tabular" style={{ fontSize: 12.5 }}>
            {paidCount}/{split.shares.length} paid ({pct}%)
          </span>
        </div>
        <div className="sp-progress-track">
          <div className="sp-progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="ghost-button"
          >
            <WhatsappLogo size={16} weight="fill" style={{ color: "var(--mint)", marginRight: 6 }} />
            <span>Share on WhatsApp</span>
          </a>
          <button
            type="button"
            className="ghost-button"
            onClick={() => {
              void navigator.clipboard.writeText(shareUrl);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check size={15} style={{ color: "var(--mint)", marginRight: 6 }} /> : <Copy size={15} style={{ marginRight: 6 }} />}
            <span>{copied ? "Link copied" : "Copy split link"}</span>
          </button>
          {split.status === "settled" && split.ticketIds[0] && (
            <Link
              href={`/tickets/${split.ticketIds[0]}`}
              className="mint-button chamfer-button"
            >
              Open gate pass
            </Link>
          )}
        </div>
      </div>

      {payError && (
        <p style={{ color: "var(--crimson)", fontSize: 13, marginBottom: 12 }}>
          {payError}
        </p>
      )}

      <div className="sp-shares-grid">
        {split.shares.map((share) => (
          <div key={share.id} className="sp-share-card">
            <div>
              <div className="display" style={{ fontWeight: 700, fontSize: 15 }}>
                {share.memberName}
              </div>
              <div className="muted tabular" style={{ fontSize: 12.5, marginTop: 3 }}>
                {formatInrFromPaise(share.amountPaise)}
                {share.memberPhoneMasked ? ` · ${share.memberPhoneMasked}` : ""}
              </div>
            </div>

            {share.status === "paid" ? (
              <span className="tabular sp-paid-pill">
                <CheckCircle size={14} weight="fill" />
                <span>PAID</span>
              </span>
            ) : split.status === "expired" || remainingSec <= 0 ? (
              <span className="muted tabular" style={{ fontSize: 12 }}>EXPIRED</span>
            ) : (
              <ChamferedButton
                size="sm"
                onClick={() => {
                  if (/^Friend \d+$/i.test(share.memberName)) {
                    setSharePromptTarget({
                      shareId: share.id,
                      memberName: share.memberName,
                      amountPaise: share.amountPaise,
                      coverRemaining: false,
                    });
                    return;
                  }
                  void startSharePayment(
                    share.id,
                    `${share.memberName} · ${formatInrFromPaise(share.amountPaise)}`,
                  );
                }}
              >
                Pay {formatInrFromPaise(share.amountPaise)}
              </ChamferedButton>
            )}
          </div>
        ))}
      </div>

      {split.status === "expired" || remainingSec <= 0 ? (
        <div className="sp-card" style={{ marginTop: 18, borderColor: "rgba(255, 51, 102, 0.35)" }}>
          <div className="display" style={{ fontWeight: 700, marginBottom: 6 }}>
            This squad hold expired
          </div>
          <p className="muted" style={{ fontSize: 13, marginBottom: 14 }}>
            Unsettled seats returned to public inventory. Create a fresh squad room if you still need passes.
          </p>
          <Link href={`/checkout/${split.eventId}/split`} className="mint-button chamfer-button">
            Start a new squad split
          </Link>
        </div>
      ) : null}

      {split.status === "pending" && remainingSec > 0 && firstPending && paidCount < split.shares.length && (
        <div style={{ marginTop: 20 }}>
          <button
            type="button"
            className="ghost-button"
            onClick={() =>
              void startSharePayment(
                firstPending.id,
                `Remaining balance · ${formatInrFromPaise(split.totalAmountPaise - split.settledAmountPaise)}`,
                true,
              )
            }
          >
            Pay remaining {formatInrFromPaise(split.totalAmountPaise - split.settledAmountPaise)} now
          </button>
        </div>
      )}

      {sharePromptTarget && (
        <GuestNameModal
          target={sharePromptTarget}
          onConfirm={(chosenName) =>
            void startSharePayment(
              sharePromptTarget.shareId,
              `${chosenName} · ${formatInrFromPaise(sharePromptTarget.amountPaise)}`,
              false,
              chosenName,
            )
          }
          onClose={() => setSharePromptTarget(null)}
        />
      )}

      {payingOrder && (
        <ShareUpiModal
          roomCode={split.roomCode}
          order={payingOrder}
          onClose={() => setPayingOrder(null)}
        />
      )}

      <style>{splitStyles}</style>
    </div>
  );
}

function GuestNameModal({
  target,
  onConfirm,
  onClose,
}: {
  target: { memberName: string; amountPaise: number };
  onConfirm: (payerName: string) => void;
  onClose: () => void;
}) {
  const [guestName, setGuestName] = useState("");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 300, background: "rgba(4,7,13,0.78)",
        backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Claim squad share"
        style={{
          position: "relative", width: "100%", maxWidth: 380, padding: 24,
          background: "var(--surface-l2)", border: "1px solid rgba(255,255,255,0.14)",
          clipPath: "var(--chamfer)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{ position: "absolute", top: 12, right: 12, width: 44, height: 44, display: "grid", placeItems: "center" }}
        >
          <X size={16} />
        </button>
        <div className="eyebrow">Claim squad slot</div>
        <h3 className="display" style={{ fontSize: 20, fontWeight: 700, margin: "6px 0 8px" }}>
          Who is paying {formatInrFromPaise(target.amountPaise)}?
        </h3>
        <p className="muted" style={{ fontSize: 13, marginBottom: 14, lineHeight: 1.5 }}>
          Your squad leader will see your name marked PAID as soon as UPI settles.
        </p>
        <input
          type="text"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Your name (e.g., Priya Verma)"
          className="sp-input"
          autoFocus
        />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
          <button type="button" className="ghost-button" onClick={onClose}>
            Cancel
          </button>
          <ChamferedButton
            size="md"
            onClick={() => onConfirm(guestName.trim() || target.memberName)}
          >
            Continue to UPI
          </ChamferedButton>
        </div>
      </div>
    </div>
  );
}

function ShareUpiModal({
  roomCode,
  order,
  onClose,
}: {
  roomCode: string;
  order: { gatewayOrderId: string; amountPaise: number; label: string; eventTitle: string };
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gatewayBusy, setGatewayBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const hasRazorpayKey = Boolean(getRazorpayPublicKey());

  const upiIntent = useMemo(
    () =>
      buildUpiIntentUri({
        amountPaise: order.amountPaise,
        gatewayOrderId: order.gatewayOrderId,
        note: `${order.eventTitle} · ${roomCode}`,
      }),
    [order.amountPaise, order.gatewayOrderId, order.eventTitle, roomCode],
  );

  useEffect(() => {
    void QRCode.toCanvas(canvasRef.current, upiIntent, {
      width: 200,
      margin: 1,
      color: { dark: "#00FFA3", light: "#090D16" },
    }).catch(() => {});
  }, [upiIntent]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function launchRazorpay() {
    setGatewayBusy(true);
    setNotice(null);
    try {
      const opened = await openRazorpayCheckout({
        amount: order.amountPaise,
        name: "tick8's Squad",
        description: `${order.eventTitle} · ${order.label}`,
        order_id: order.gatewayOrderId,
        theme: { color: "#00FFA3" },
        handler: () => {
          setNotice("Share authorized. Syncing live room...");
        },
      });
      if (!opened) setNotice("Scan the QR code or tap any UPI app below.");
    } catch {
      setNotice("Scan the QR code or tap any UPI app below.");
    } finally {
      setGatewayBusy(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 300, background: "rgba(4,7,13,0.78)",
        backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Squad UPI payment"
        style={{
          position: "relative", width: "100%", maxWidth: 390, maxHeight: "90dvh", overflowY: "auto", padding: 24,
          background: "var(--surface-l2)", border: "1px solid rgba(255,255,255,0.14)",
          clipPath: "var(--chamfer)", textAlign: "center",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{ position: "absolute", top: 12, right: 12, width: 44, height: 44, display: "grid", placeItems: "center" }}
        >
          <X size={16} />
        </button>
        <div className="eyebrow">Squad UPI Share</div>
        <div className="tabular" style={{ fontSize: 28, fontWeight: 800, color: "var(--mint)", margin: "6px 0" }}>
          {formatInrFromPaise(order.amountPaise)}
        </div>
        <p className="muted" style={{ fontSize: 12.5, marginBottom: 14 }}>{order.label}</p>

        {hasRazorpayKey && (
          <div style={{ marginBottom: 12 }}>
            <ChamferedButton
              size="md"
              loading={gatewayBusy}
              onClick={() => void launchRazorpay()}
              style={{ width: "100%" }}
            >
              <Lightning size={15} weight="fill" />
              <span>Open Razorpay UPI</span>
            </ChamferedButton>
          </div>
        )}

        <div style={{ display: "grid", placeItems: "center", padding: 10, background: "#090D16", borderRadius: 10, marginBottom: 14 }}>
          <canvas ref={canvasRef} width={200} height={200} aria-label="Squad UPI QR code" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          {UPI_APP_TARGETS.map((app) => (
            <a
              key={app.name}
              href={`${app.scheme}?${upiIntent.split("?")[1] ?? ""}`}
              style={{
                minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                borderRadius: 8, background: "rgba(9, 13, 22, 0.72)", border: "1px solid rgba(255,255,255,0.1)",
                fontSize: 12.5, fontWeight: 600,
              }}
            >
              <DeviceMobile size={16} weight="fill" style={{ color: "var(--mint)" }} />
              <span>{app.name}</span>
            </a>
          ))}
        </div>

        <p className="muted" style={{ fontSize: 11.5 }}>
          {notice ?? "Updates automatically once Razorpay confirms your UPI transfer."}
        </p>
      </div>
    </div>
  );
}

const splitStyles = `
  .sp-root { max-width: 980px; margin: 0 auto; padding-bottom: 64px; }
  .sp-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .sp-back { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 13px; font-weight: 600; }
  .sp-back:hover { color: var(--mint); }
  .sp-title { font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 800; letter-spacing: -0.03em; margin: 0 0 6px; }
  .sp-sub { color: var(--muted); font-size: 13.5px; margin: 0 0 24px; }
  .sp-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(290px, 0.9fr); gap: 22px; align-items: start; }
  .sp-col { display: grid; gap: 16px; }
  .sp-card, .sp-summary {
    background: rgba(14, 22, 36, 0.85); border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px; padding: 20px;
  }
  .sp-summary { clip-path: var(--chamfer); position: sticky; top: 84px; }
  .sp-tier-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
  .sp-pill {
    min-height: 42px; padding: 0 14px; border-radius: 8px; display: inline-flex; gap: 8px; align-items: center;
    background: rgba(9, 13, 22, 0.7); border: 1px solid rgba(255, 255, 255, 0.1); font-size: 13px; font-weight: 600;
  }
  .sp-pill-active { border-color: var(--mint); color: var(--mint); background: rgba(0, 255, 163, 0.08); }
  .sp-count-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .sp-step-btn {
    width: 44px; height: 44px; border-radius: 8px; background: rgba(9, 13, 22, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.14); font-size: 18px; font-weight: 700;
  }
  .sp-card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
  .sp-mode-tabs { display: inline-flex; gap: 6px; }
  .sp-mode-btn {
    min-height: 32px; padding: 0 10px; border-radius: 6px; font-size: 12px; font-weight: 600;
    border: 1px solid rgba(255, 255, 255, 0.1); color: var(--muted);
  }
  .sp-mode-active { border-color: var(--mint); color: var(--mint); background: rgba(0, 255, 163, 0.08); }
  .sp-leader-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
  .sp-member-list { display: grid; gap: 10px; }
  .sp-member-row { display: flex; gap: 10px; align-items: center; }
  .sp-input {
    width: 100%; min-height: 46px; padding: 0 12px; border-radius: 8px;
    background: rgba(9, 13, 22, 0.8); border: 1px solid rgba(255, 255, 255, 0.12); font-size: 14px;
  }
  .sp-share-chip {
    min-width: 86px; text-align: right; font-weight: 700; color: var(--mint); font-size: 14px;
  }
  .sp-remove-btn {
    width: 44px; height: 44px; display: grid; place-items: center; border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1); color: var(--muted); flex-shrink: 0;
  }
  .sp-total-line { display: flex; justify-content: space-between; align-items: baseline; font-weight: 700; }
  .sp-hold-badge {
    display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700;
    padding: 5px 10px; border-radius: 6px; background: rgba(255, 184, 0, 0.12); color: var(--amber);
  }
  .sp-progress-track { height: 8px; border-radius: 999px; background: rgba(255, 255, 255, 0.08); overflow: hidden; }
  .sp-progress-fill { height: 100%; background: var(--mint); transition: width 300ms ease; }
  .sp-shares-grid { display: grid; gap: 10px; }
  .sp-share-card {
    display: flex; justify-content: space-between; align-items: center; gap: 12px;
    padding: 16px; border-radius: 10px; background: rgba(14, 22, 36, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .sp-paid-pill {
    display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700;
    color: var(--mint); background: rgba(0, 255, 163, 0.1); padding: 6px 10px; border-radius: 6px;
  }
  @media (max-width: 820px) {
    .sp-grid, .sp-leader-fields { grid-template-columns: 1fr; }
  }
`;
