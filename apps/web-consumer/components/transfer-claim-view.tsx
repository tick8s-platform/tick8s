"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle,
  LockKey,
  QrCode,
  ShieldCheck,
  Ticket,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { TransferClaimPreviewDto } from "@tick8s/types";
import {
  claimTicketTransfer,
  fetchDigitalPass,
  fetchTransferPreview,
} from "../lib/api";
import { useClerkSession } from "../lib/clerk-session-context";
import {
  mapDigitalPassToOfflineRecord,
  saveOfflinePass,
} from "../lib/offline-db";

export function TransferClaimView({ token }: { token: string }) {
  const router = useRouter();
  const session = useClerkSession();
  const [preview, setPreview] = useState<TransferClaimPreviewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const authToken =
          session.isLoaded && session.isSignedIn
            ? await session.getToken().catch(() => null)
            : null;
        const data = await fetchTransferPreview(token, authToken);
        if (active) {
          setPreview(data);
          setErrorMsg(null);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Transfer link is invalid or expired.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (session.isLoaded) {
      void load();
    }
    return () => {
      active = false;
    };
  }, [token, session]);

  const handleClaim = useCallback(async () => {
    if (!preview) return;
    setErrorMsg(null);

    if (session.clerkEnabled && !session.isSignedIn) {
      session.openSignIn();
      return;
    }

    const authToken = await session.getToken();
    if (!authToken) {
      setErrorMsg("Sign in to claim this M-ticket into your vault.");
      if (session.clerkEnabled) session.openSignIn();
      return;
    }

    setClaiming(true);
    try {
      const claimed = await claimTicketTransfer(token, authToken);
      try {
        const freshPass = await fetchDigitalPass(claimed.ticketId, authToken);
        await saveOfflinePass(mapDigitalPassToOfflineRecord(freshPass));
      } catch {
        // Vault view will re-fetch if needed
      }
      router.push(`/tickets/${claimed.ticketId}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not claim this M-ticket.",
      );
    } finally {
      setClaiming(false);
    }
  }, [preview, session, token, router]);

  if (loading) {
    return (
      <div className="tc-shell">
        <div className="tc-card" role="status">
          <div className="tabular muted" style={{ fontSize: 13 }}>
            Verifying M-ticket transfer link...
          </div>
        </div>
        <style>{claimStyles}</style>
      </div>
    );
  }

  if (!preview) {
    return (
      <div className="tc-shell">
        <div className="tc-card">
          <WarningCircle size={28} weight="fill" style={{ color: "#FF6B8F" }} />
          <h1 className="display" style={{ fontSize: 26, margin: "12px 0 8px" }}>
            Transfer link unavailable
          </h1>
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
            {errorMsg ?? "This transfer link may have been cancelled or already claimed."}
          </p>
          <Button variant="default" size="lg" render={<Link href="/search" />}>
            Explore live events
          </Button>
        </div>
        <style>{claimStyles}</style>
      </div>
    );
  }

  const isPending = preview.status === "pending";

  return (
    <div className="tc-shell">
      <div className="tc-card">
        <div className="tc-badge tabular">
          <Ticket size={14} weight="bold" />
          <span>M-Ticket transfer · #{preview.serial}</span>
        </div>

        <h1 className="display tc-title">{preview.eventTitle}</h1>
        <p className="muted tc-meta">
          <span className="tabular">
            {new Date(preview.startsAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>{" "}
          · {preview.venueName}, {preview.district}
        </p>

        <div className="tc-details">
          <div className="tc-detail-row">
            <span className="muted">Sent by</span>
            <strong>{preview.senderName}</strong>
          </div>
          <div className="tc-detail-row">
            <span className="muted">Pass tier</span>
            <strong>{preview.tierName}</strong>
          </div>
          <div className="tc-detail-row">
            <span className="muted">Intended recipient</span>
            <strong className="tabular">
              {preview.recipientName} ({preview.recipientPhoneMasked})
            </strong>
          </div>
          <div className="tc-detail-row">
            <span className="muted">Status</span>
            <strong
              className="tabular"
              style={{
                color: isPending ? "var(--mint)" : "var(--amber)",
                textTransform: "uppercase",
              }}
            >
              {preview.status}
            </strong>
          </div>
        </div>

        {errorMsg && (
          <p style={{ color: "#FF6B8F", fontSize: 13.5, margin: "14px 0 0" }}>
            {errorMsg}
          </p>
        )}

        <div className="tc-actions">
          {!isPending ? (
            <Button
              variant="secondary"
              size="lg"
              render={<Link href="/profile?tab=orders" />}
            >
              Go to my passes
            </Button>
          ) : preview.isSelf ? (
            <div style={{ display: "grid", gap: 10 }}>
              <div className="tc-note">
                <LockKey size={16} weight="fill" style={{ color: "var(--amber)", flexShrink: 0 }} />
                <span>
                  You created this transfer link. Share it with {preview.recipientName} so they can claim it on their own account.
                </span>
              </div>
              <Button
                variant="secondary"
                size="lg"
                render={<Link href={`/tickets/${preview.ticketId}`} />}
              >
                Back to pass
              </Button>
            </div>
          ) : session.clerkEnabled && !session.isSignedIn ? (
            <div style={{ display: "grid", gap: 12 }}>
              <div className="tc-note">
                <ShieldCheck size={16} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
                <span>
                  Sign in to bind this M-ticket to your account and rotate its 15-second QR key.
                </span>
              </div>
              <Button variant="default" size="lg" onClick={session.openSignIn}>
                Sign in to claim pass
              </Button>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              <div className="tc-note">
                <QrCode size={16} weight="bold" style={{ color: "var(--mint)", flexShrink: 0 }} />
                <span>
                  Claiming transfers ownership to your phone and invalidates the sender&apos;s old QR code immediately.
                </span>
              </div>
              <Button
                variant="default"
                size="lg"
                loading={claiming}
                onClick={() => void handleClaim()}
              >
                <CheckCircle size={17} weight="fill" />
                <span>
                  {claiming ? "Rotating key & claiming..." : "Claim M-Ticket to My Vault"}
                </span>
              </Button>
            </div>
          )}
        </div>
      </div>

      <style>{claimStyles}</style>
    </div>
  );
}

const claimStyles = `
  .tc-shell { max-width: 620px; margin: 0 auto; padding-bottom: 80px; }
  .tc-card {
    padding: 28px; border-radius: 12px;
    background: rgba(14, 22, 36, 0.92);
    border: 1px solid rgba(0, 255, 163, 0.3);
  }
  .tc-badge {
    display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 6px;
    font-size: 12px; font-weight: 600;
    background: rgba(0, 255, 163, 0.12); border: 1px solid rgba(0, 255, 163, 0.3); color: var(--mint);
  }
  .tc-title { font-size: clamp(1.6rem, 3.5vw, 2.2rem); font-weight: 700; margin: 14px 0 6px; }
  .tc-meta { font-size: 14px; margin: 0 0 20px; }
  .tc-details {
    display: grid; gap: 10px; padding: 16px; border-radius: 10px;
    background: rgba(9, 13, 22, 0.72); border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .tc-detail-row { display: flex; justify-content: space-between; gap: 12px; font-size: 13.5px; flex-wrap: wrap; }
  .tc-actions { margin-top: 20px; }
  .tc-note {
    display: flex; align-items: flex-start; gap: 8px; padding: 12px; border-radius: 8px;
    background: rgba(18, 26, 43, 0.75); border: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 13px; line-height: 1.5; color: var(--ink);
  }
`;
