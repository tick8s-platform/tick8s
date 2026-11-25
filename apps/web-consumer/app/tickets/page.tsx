"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, QrCode, Ticket } from "@phosphor-icons/react";
import { ChamferedButton } from "@tick8s/ui";
import { fetchProfileAndOrders } from "../../lib/api";
import { useClerkSession } from "../../lib/clerk-session-context";
import { listOfflinePasses, type OfflinePassRecord } from "../../lib/offline-db";

export default function TicketsIndexPage() {
  const session = useClerkSession();
  const [passes, setPasses] = useState<OfflinePassRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const local = await listOfflinePasses();
      if (active && local.length > 0) {
        setPasses(local);
        setLoading(false);
      }

      if (!session.isLoaded) return;
      if (session.isSignedIn) {
        const token = await session.getToken().catch(() => null);
        if (token) {
          const res = await fetchProfileAndOrders(token);
          const mergedIds = new Set(local.map((p) => p.ticketId));
          const apiOnly = res.orders
            .filter((o) => o.status === "Paid" && Boolean(o.ticketId) && !mergedIds.has(o.ticketId))
            .map((o) => ({
              ticketId: o.ticketId,
              eventId: o.eventId,
              serial: o.serial,
              eventTitle: o.title,
              venue: o.venueName,
              district: o.district,
              tierName: o.tierName,
              startsAt: o.eventDate,
              attendeeName: res.profile.fullName || "Attendee",
              attendeePhone: res.profile.phone || "",
              totpSecret: "",
              savedAt: Date.now(),
            }));
          if (active) setPasses([...local, ...apiOnly]);
        }
      }
      if (active) setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [session]);

  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 820 }}>
        <h1 className="display" style={{ fontSize: "clamp(1.9rem, 4vw, 2.8rem)", fontWeight: 800, marginBottom: 8 }}>
          Your pass vault
        </h1>
        <p className="muted" style={{ fontSize: 14, marginBottom: 24 }}>
          Passes opened once stay cached offline for 0 kbps stadium gate scanning.
        </p>

        {loading ? (
          <div style={{ height: 180, borderRadius: 12, background: "rgba(18,26,43,0.7)", border: "1px solid rgba(255,255,255,0.08)" }} />
        ) : passes.length === 0 ? (
          <div
            style={{
              padding: "44px 24px",
              borderRadius: 12,
              background: "rgba(14, 22, 36, 0.85)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              textAlign: "center",
            }}
          >
            <Ticket size={32} weight="fill" style={{ color: "var(--mint)", margin: "0 auto 12px" }} />
            <h2 className="display" style={{ fontSize: 20, marginBottom: 8 }}>
              No passes in your vault yet
            </h2>
            <p className="muted" style={{ fontSize: 13.5, maxWidth: 420, margin: "0 auto 20px", lineHeight: 1.6 }}>
              Book an upcoming event or sign in with your phone to sync your passes.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              {session.clerkEnabled && !session.isSignedIn && (
                <ChamferedButton onClick={session.openSignIn}>
                  Sign in
                </ChamferedButton>
              )}
              <Link
                href="/search"
                className={
                  session.clerkEnabled && !session.isSignedIn
                    ? "ghost-button chamfer-button"
                    : "mint-button chamfer-button"
                }
              >
                Explore events
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {passes.map((pass) => (
              <Link
                key={pass.ticketId}
                href={`/tickets/${pass.ticketId}`}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                  padding: "18px 20px",
                  borderRadius: 12,
                  background: "rgba(14, 22, 36, 0.88)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                }}
              >
                <div>
                  <div className="tabular" style={{ fontSize: 11, color: "var(--mint)", fontWeight: 700, marginBottom: 4 }}>
                    PASS #{pass.serial} {pass.totpSecret ? "· OFFLINE READY" : ""}
                  </div>
                  <div className="display" style={{ fontSize: 18, fontWeight: 700 }}>
                    {pass.eventTitle}
                  </div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 3 }}>
                    {pass.venue} · {new Date(pass.startsAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                  </div>
                </div>
                <span className="mint-button chamfer-button" style={{ minHeight: 44, padding: "0 16px" }}>
                  <QrCode size={16} weight="bold" />
                  <span>Open</span>
                  <ArrowRight size={14} weight="bold" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
