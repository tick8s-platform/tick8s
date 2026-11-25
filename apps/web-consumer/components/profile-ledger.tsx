"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  DownloadSimple,
  GraduationCap,
  LockKey,
  PencilSimple,
  QrCode,
  Receipt,
  SignIn,
  SignOut,
  Ticket,
  Trash,
  Vault,
  X,
} from "@phosphor-icons/react";
import { ChamferedButton } from "@tick8s/ui";
import { useDistrict } from "../lib/district-context";
import { useClerkSession } from "../lib/clerk-session-context";
import {
  executeDpdpErasure,
  fetchProfileAndOrders,
  persistUserProfile,
} from "../lib/api";
import type { OfflinePassRecord } from "../lib/offline-db";
import {
  DEFAULT_USER_PROFILE,
  clearAllOfflinePasses,
  computeSha256Hex,
  derivePassesFromOrders,
  markInvoiceCached,
  readAllOfflinePasses,
} from "../lib/profile-store";
import { GstInvoiceModal } from "./profile/gst-invoice-modal";
import {
  DpdpErasureModal,
  EditProfileModal,
  StudentVerifyModal,
} from "./profile/profile-modals";
import {
  computeGstBreakdown,
  type OrderStatus,
  type ProfileOrder,
  type UserProfile,
} from "./profile/profile-types";

type ProfileTab = "passes" | "orders";

export function ProfileLedger({ clerkEnabled = false }: { clerkEnabled?: boolean }) {
  const { district, setDistrict } = useDistrict();
  const session = useClerkSession();

  const [tab, setTab] = useState<ProfileTab>("passes");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [orders, setOrders] = useState<ProfileOrder[]>([]);
  const [offlinePasses, setOfflinePasses] = useState<OfflinePassRecord[]>([]);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<"All" | OrderStatus>("All");

  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [erasureModalOpen, setErasureModalOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<ProfileOrder | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const hydrate = useCallback(async () => {
    if (clerkEnabled && !session.isLoaded) return;
    setLoading(true);
    try {
      const token = session.isSignedIn ? await session.getToken() : null;
      const result = await fetchProfileAndOrders(token);
      setProfile({
        ...result.profile,
        ...(session.fullName && !result.profile.fullName
          ? { fullName: session.fullName }
          : {}),
        ...(session.email && !result.profile.email ? { email: session.email } : {}),
        ...(session.phone && !result.profile.phone ? { phone: session.phone } : {}),
      });
      setOrders(result.orders);
      setOfflinePasses(await readAllOfflinePasses());
    } finally {
      setLoading(false);
    }
  }, [clerkEnabled, session]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const { activePasses, pastPasses } = useMemo(
    () => derivePassesFromOrders(orders),
    [orders],
  );

  const offlineIds = useMemo(
    () => new Set(offlinePasses.map((p) => p.ticketId)),
    [offlinePasses],
  );

  // Merge offline Dexie passes even when signed out or before API orders hydrate
  const deviceOnlyPasses = useMemo(() => {
    const knownIds = new Set([
      ...activePasses.map((p) => p.ticketId),
      ...pastPasses.map((p) => p.ticketId),
    ]);
    return offlinePasses.filter((p) => Boolean(p.ticketId) && !knownIds.has(p.ticketId));
  }, [activePasses, pastPasses, offlinePasses]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderFilter !== "All" && order.status !== orderFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.title.toLowerCase().includes(q) ||
        order.venueName.toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  async function handleSaveProfile(next: UserProfile) {
    const token = session.isSignedIn ? await session.getToken() : null;
    const saved = await persistUserProfile(next, token);
    setProfile(saved.profile);
    if (saved.profile.homeDistrict !== district) {
      setDistrict(saved.profile.homeDistrict);
    }
    showToast(saved.syncedToApi ? "Profile synced." : "Saved locally.");
  }

  async function handleVerifyStudent(institutionName: string, rollNo: string) {
    await handleSaveProfile({
      ...profile,
      institutionName,
      studentRollNo: rollNo,
      studentVerificationStatus: "verified",
    });
    showToast("Student verification updated.");
  }

  async function handleDownloadDataArchive() {
    const payloadObject = {
      exportedAt: new Date().toISOString(),
      complianceStandard: "Digital Personal Data Protection Act, 2023 (India)",
      profile,
      orders: orders.map((order) => ({
        ...order,
        gstBreakdown: computeGstBreakdown(order),
      })),
      offlineVaultTicketIds: offlinePasses.map((p) => p.ticketId),
    };
    const serialized = JSON.stringify(payloadObject, null, 2);
    const sha256Checksum = await computeSha256Hex(serialized);
    const blob = new Blob(
      [JSON.stringify({ ...payloadObject, sha256Checksum }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tick8s-dpdp-archive-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Signed DPDP archive downloaded.");
  }

  async function handleConfirmErasure() {
    const token = session.isSignedIn ? await session.getToken() : null;
    const cert = await executeDpdpErasure(orders, token);
    await hydrate();
    return cert;
  }

  const displayName =
    profile.fullName || session.fullName || (session.isSignedIn ? "Tick8s Member" : "Guest");

  return (
    <div className="pf-root">
      {toast && (
        <div className="pf-toast" role="status">
          <CheckCircle size={15} weight="fill" style={{ color: "var(--mint)" }} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Card */}
      <div className="pf-hero">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            {profile.homeDistrict} ·{" "}
            {profile.studentVerificationStatus === "verified"
              ? "Student Verified"
              : "Attendee Vault"}
          </div>
          <h2 className="display" style={{ fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>
            {displayName}
          </h2>
          <p className="muted tabular" style={{ fontSize: 13, margin: 0 }}>
            {profile.phone || profile.email || "Sign in to sync passes across devices"}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {clerkEnabled && !session.isSignedIn && (
            <ChamferedButton size="sm" onClick={session.openSignIn}>
              <SignIn size={15} weight="bold" />
              <span>Sign in</span>
            </ChamferedButton>
          )}
          <button
            type="button"
            className="ghost-button"
            onClick={() => setAccountDrawerOpen(true)}
          >
            <LockKey size={15} weight="bold" style={{ marginRight: 6 }} />
            <span>Account &amp; DPDP</span>
          </button>
          {clerkEnabled && session.isSignedIn && (
            <button
              type="button"
              className="ghost-button"
              onClick={() => void session.signOut()}
              aria-label="Sign out"
            >
              <SignOut size={15} weight="bold" />
            </button>
          )}
        </div>
      </div>

      {/* 2 Primary Tabs */}
      <div className="pf-tabs" role="tablist" aria-label="Profile sections">
        <button
          id="tab-passes"
          type="button"
          role="tab"
          aria-selected={tab === "passes"}
          aria-controls="panel-passes"
          onClick={() => setTab("passes")}
          className={`pf-tab ${tab === "passes" ? "pf-tab-active" : ""}`}
        >
          <Ticket size={16} weight="bold" />
          <span>Passes ({activePasses.length + pastPasses.length + deviceOnlyPasses.length})</span>
        </button>
        <button
          id="tab-orders"
          type="button"
          role="tab"
          aria-selected={tab === "orders"}
          aria-controls="panel-orders"
          onClick={() => setTab("orders")}
          className={`pf-tab ${tab === "orders" ? "pf-tab-active" : ""}`}
        >
          <Receipt size={16} weight="bold" />
          <span>Orders &amp; GST ({orders.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="pf-skeleton" role="status" aria-label="Loading profile vault" />
      ) : (
        <div
          role="tabpanel"
          id={tab === "passes" ? "panel-passes" : "panel-orders"}
          aria-labelledby={tab === "passes" ? "tab-passes" : "tab-orders"}
        >
          {tab === "passes" ? (
        activePasses.length === 0 && pastPasses.length === 0 && deviceOnlyPasses.length === 0 ? (
          <div className="pf-empty">
            <QrCode size={28} weight="fill" style={{ color: "var(--mint)" }} />
            <h3 className="display" style={{ fontSize: 19, margin: "10px 0 6px" }}>
              No passes yet
            </h3>
            <p className="muted" style={{ fontSize: 13.5, maxWidth: 400, margin: "0 auto 18px" }}>
              Your active 15s rotating QR passes and offline stadium vault tickets appear here after checkout.
            </p>
            <Link href="/search" className="mint-button chamfer-button">
              Explore events
            </Link>
          </div>
        ) : (
          <div className="pf-list">
            {deviceOnlyPasses.map((pass) => (
              <div key={pass.ticketId} className="pf-item">
                <div>
                  <div className="tabular" style={{ fontSize: 11, color: "var(--mint)", fontWeight: 700 }}>
                    #{pass.serial} · OFFLINE VAULT
                  </div>
                  <div className="display" style={{ fontSize: 17, fontWeight: 700, margin: "4px 0" }}>
                    {pass.eventTitle}
                  </div>
                  <div className="muted" style={{ fontSize: 13 }}>
                    {pass.venue} ·{" "}
                    {new Date(pass.startsAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    })}{" "}
                    · {pass.tierName}
                  </div>
                </div>
                <Link href={`/tickets/${pass.ticketId}`} className="mint-button chamfer-button" style={{ minHeight: 44 }}>
                  Open pass
                </Link>
              </div>
            ))}

            {activePasses.map((pass) => (
              <div key={pass.ticketId} className="pf-item">
                <div>
                  <div className="tabular" style={{ fontSize: 11, color: "var(--mint)", fontWeight: 700 }}>
                    #{pass.serial} · {offlineIds.has(pass.ticketId) ? "OFFLINE CACHED" : "ONLINE"}
                  </div>
                  <div className="display" style={{ fontSize: 17, fontWeight: 700, margin: "4px 0" }}>
                    {pass.eventTitle}
                  </div>
                  <div className="muted" style={{ fontSize: 13 }}>
                    {pass.venueName} · {pass.dateLabel} · {pass.tierName}
                  </div>
                </div>
                <Link href={`/tickets/${pass.ticketId}`} className="mint-button chamfer-button" style={{ minHeight: 44 }}>
                  Open pass
                </Link>
              </div>
            ))}

            {pastPasses.map((pass) => (
              <div key={pass.ticketId} className="pf-item" style={{ opacity: 0.72 }}>
                <div>
                  <div className="tabular muted" style={{ fontSize: 11 }}>
                    #{pass.serial} · ATTENDED
                  </div>
                  <div className="display" style={{ fontSize: 16, fontWeight: 700, margin: "4px 0" }}>
                    {pass.eventTitle}
                  </div>
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    {pass.venueName} · {pass.dateLabel}
                  </div>
                </div>
                <Link href={`/tickets/${pass.ticketId}`} className="ghost-button">
                  View
                </Link>
              </div>
            ))}
          </div>
        )
      ) : (
        <div>
          <div className="pf-order-controls">
            <input
              type="search"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search order ID or event..."
              className="pf-search"
            />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["All", "Paid", "Pending", "Refunded"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOrderFilter(status)}
                  className={`pf-filter-pill ${orderFilter === status ? "pf-filter-active" : ""}`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="pf-empty">
              <p className="muted" style={{ fontSize: 14, marginBottom: 14 }}>
                No orders match this filter.
              </p>
              <Link href="/search" className="ghost-button">
                Browse events
              </Link>
            </div>
          ) : (
            <div className="pf-list">
              {filteredOrders.map((order) => (
                <div key={order.id} className="pf-item">
                  <div>
                    <div className="tabular muted" style={{ fontSize: 11.5 }}>
                      {order.id} · {order.status.toUpperCase()} · {order.paymentMode}
                    </div>
                    <div className="display" style={{ fontSize: 16.5, fontWeight: 700, margin: "4px 0" }}>
                      {order.title}
                    </div>
                    <div className="muted tabular" style={{ fontSize: 13 }}>
                      {order.quantity}× {order.tierName} · Total ₹{order.amountInr.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => setInvoiceOrder(order)}
                  >
                    <Receipt size={15} style={{ marginRight: 6 }} />
                    <span>GST Invoice</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
        </div>
      )}

      {/* Account & DPDP Privacy Drawer */}
      {accountDrawerOpen && (
        <div
          className="pf-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAccountDrawerOpen(false);
          }}
        >
          <aside className="pf-drawer" role="dialog" aria-modal="true" aria-label="Account and DPDP settings">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 className="display" style={{ fontSize: 20, fontWeight: 800 }}>
                Account &amp; DPDP Vault
              </h2>
              <button
                type="button"
                onClick={() => setAccountDrawerOpen(false)}
                aria-label="Close drawer"
                style={{ width: 44, height: 44, display: "grid", placeItems: "center" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="pf-drawer-actions">
              <button
                type="button"
                className="pf-drawer-row"
                onClick={() => {
                  setAccountDrawerOpen(false);
                  setEditModalOpen(true);
                }}
              >
                <PencilSimple size={18} style={{ color: "var(--mint)" }} />
                <div>
                  <div className="display" style={{ fontWeight: 700 }}>Edit profile &amp; district</div>
                  <div className="muted" style={{ fontSize: 12 }}>Name, email, and default district</div>
                </div>
              </button>

              <button
                type="button"
                className="pf-drawer-row"
                onClick={() => {
                  setAccountDrawerOpen(false);
                  setStudentModalOpen(true);
                }}
              >
                <GraduationCap size={18} style={{ color: "var(--mint)" }} />
                <div>
                  <div className="display" style={{ fontWeight: 700 }}>Student ID verification</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {profile.studentVerificationStatus === "verified"
                      ? `Verified · ${profile.institutionName}`
                      : "Verify college or coaching roll number"}
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="pf-drawer-row"
                onClick={() => {
                  void clearAllOfflinePasses().then(async () => {
                    setOfflinePasses(await readAllOfflinePasses());
                    showToast("Offline Dexie.js pass cache cleared.");
                  });
                }}
              >
                <Vault size={18} style={{ color: "var(--amber)" }} />
                <div>
                  <div className="display" style={{ fontWeight: 700 }}>
                    Clear offline vault ({offlinePasses.length} cached)
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    Remove local IndexedDB TOTP keys from this browser
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="pf-drawer-row"
                onClick={() => void handleDownloadDataArchive()}
              >
                <DownloadSimple size={18} style={{ color: "var(--mint)" }} />
                <div>
                  <div className="display" style={{ fontWeight: 700 }}>Download DPDP data archive</div>
                  <div className="muted" style={{ fontSize: 12 }}>Signed JSON export (DPDP Act 2023)</div>
                </div>
              </button>

              <button
                type="button"
                className="pf-drawer-row pf-drawer-danger"
                onClick={() => {
                  setAccountDrawerOpen(false);
                  setErasureModalOpen(true);
                }}
              >
                <Trash size={18} style={{ color: "var(--crimson)" }} />
                <div>
                  <div className="display" style={{ fontWeight: 700, color: "var(--crimson)" }}>
                    Erase personal data
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    Anonymize PII while retaining statutory GST ledger
                  </div>
                </div>
              </button>
            </div>
          </aside>
        </div>
      )}

      {editModalOpen && (
        <EditProfileModal
          profile={profile}
          clerkEnabled={clerkEnabled && session.isSignedIn}
          onSave={handleSaveProfile}
          onOpenSecurity={session.openAccountSecurity}
          onClose={() => setEditModalOpen(false)}
        />
      )}

      {studentModalOpen && (
        <StudentVerifyModal
          profile={profile}
          onVerify={handleVerifyStudent}
          onClose={() => setStudentModalOpen(false)}
        />
      )}

      {erasureModalOpen && (
        <DpdpErasureModal
          orders={orders}
          onConfirmErase={handleConfirmErasure}
          onClose={() => setErasureModalOpen(false)}
        />
      )}

      {invoiceOrder && (
        <GstInvoiceModal
          order={invoiceOrder}
          profile={profile}
          onCached={(id) => {
            markInvoiceCached(id);
          }}
          onClose={() => setInvoiceOrder(null)}
        />
      )}

      <style>{`
        .pf-root { display: grid; gap: 18px; }
        .pf-toast {
          position: fixed; bottom: 24px; right: 24px; z-index: 250;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 600;
          background: rgba(14, 22, 36, 0.96); border: 1px solid rgba(0, 255, 163, 0.4);
        }
        .pf-hero {
          display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
          padding: 22px; border-radius: 12px; background: rgba(14, 22, 36, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .pf-tabs { display: flex; gap: 8px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); padding-bottom: 12px; }
        .pf-tab {
          min-height: 44px; padding: 0 16px; border-radius: 8px; display: inline-flex; align-items: center; gap: 8px;
          font-size: 13.5px; font-weight: 600; color: var(--muted);
          background: rgba(14, 22, 36, 0.5); border: 1px solid transparent;
        }
        .pf-tab-active { color: var(--mint); border-color: rgba(0, 255, 163, 0.35); background: rgba(0, 255, 163, 0.08); }
        .pf-skeleton {
          height: 220px; border-radius: 12px;
          background: linear-gradient(90deg, rgba(18, 26, 43, 0.72) 25%, rgba(28, 39, 64, 0.85) 50%, rgba(18, 26, 43, 0.72) 75%);
          background-size: 200% 100%;
          border: 1px solid rgba(255, 255, 255, 0.06);
          animation: pfShimmer 1.4s ease-in-out infinite;
        }
        @keyframes pfShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .pf-empty {
          text-align: center; padding: 44px 20px; border-radius: 12px;
          background: rgba(14, 22, 36, 0.85); border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .pf-list { display: grid; gap: 12px; }
        .pf-item {
          display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
          padding: 18px 20px; border-radius: 12px; background: rgba(14, 22, 36, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .pf-order-controls { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
        .pf-search {
          flex: 1 1 240px; min-height: 44px; padding: 0 14px; border-radius: 8px;
          background: rgba(9, 13, 22, 0.8); border: 1px solid rgba(255, 255, 255, 0.12); font-size: 13.5px;
        }
        .pf-filter-pill {
          min-height: 38px; padding: 0 12px; border-radius: 6px; font-size: 12.5px; font-weight: 600;
          border: 1px solid rgba(255, 255, 255, 0.1); color: var(--muted);
        }
        .pf-filter-active { border-color: var(--mint); color: var(--mint); background: rgba(0, 255, 163, 0.08); }
        .pf-drawer-backdrop {
          position: fixed; inset: 0; z-index: 300; background: rgba(4, 7, 13, 0.72);
          backdrop-filter: blur(8px); display: flex; justify-content: flex-end;
        }
        .pf-drawer {
          width: min(420px, 100%); height: 100dvh; overflow-y: auto; padding: 24px;
          background: var(--surface-l2); border-left: 1px solid rgba(255, 255, 255, 0.12);
        }
        .pf-drawer-actions { display: grid; gap: 10px; }
        .pf-drawer-row {
          width: 100%; text-align: left; display: flex; align-items: center; gap: 14px;
          padding: 14px; border-radius: 10px; background: rgba(9, 13, 22, 0.65);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .pf-drawer-row:hover { border-color: rgba(0, 255, 163, 0.35); }
        .pf-drawer-danger:hover { border-color: rgba(255, 51, 102, 0.45); }
      `}</style>
    </div>
  );
}
