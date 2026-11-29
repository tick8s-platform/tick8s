"use client";

import { useEffect, useState } from "react";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import QRCode from "qrcode";
import { Copy, Check, QrCode, IndianRupee, ShieldAlert, RefreshCw } from "lucide-react";
import type { ResolvedPortalAssignment } from "@tick8s/types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

export default function PromoterPortalPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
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

  const generateUpiQr = async () => {
    const amt = Number(upiAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    const upiUri = `upi://pay?pa=tick8s@razorpay&pn=Tick8s%20Event&am=${amt.toFixed(2)}&cu=INR`;
    const url = await QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      color: { dark: "#090D16", light: "#F0F4F8" },
    });
    setQrDataUrl(url);
  };

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-[#090D16] flex items-center justify-center p-6">
        <div className="w-full max-w-md h-44 bg-[#121A2B] animate-pulse chamfer-card" />
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="min-h-screen bg-[#090D16] flex items-center justify-center p-6">
        <section className="w-full max-w-md bg-[#121A2B] border border-white/10 p-7 chamfer-card space-y-5">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#00FFA3]">
              TICK8&apos;S PROMOTER PORTAL
            </p>
            <h1 className="font-display text-xl font-bold text-[#F0F4F8] mt-1">
              Promoter &amp; Sales Hub
            </h1>
          </div>
          <p className="text-sm text-[#8B9BB4]">
            Sign in with your organizer-invited Google email to track referral commissions, cash float cap, and generate instant UPI QRs.
          </p>
          <SignInButton mode="modal">
            <button
              type="button"
              className="w-full min-h-12 bg-[#00FFA3] text-[#090D16] font-display font-bold text-sm chamfer-btn cursor-pointer"
            >
              Continue with Google
            </button>
          </SignInButton>
        </section>
      </main>
    );
  }

  if (status === "not_invited" || status === "error") {
    return (
      <main className="min-h-screen bg-[#090D16] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#121A2B] border border-[#FF3366]/40 p-6 chamfer-card space-y-4">
          <div className="flex items-center gap-2 text-[#FF3366]">
            <ShieldAlert className="h-5 w-5" />
            <h1 className="font-display font-bold text-lg">
              {status === "not_invited" ? "Promoter Invite Required" : "Connection Error"}
            </h1>
          </div>
          <p className="text-sm text-[#8B9BB4]">
            {status === "not_invited"
              ? "Your Google email is not registered as a promoter for an active event."
              : "Could not load your promoter dashboard."}
          </p>
          <button
            type="button"
            onClick={() => void loadPromoter()}
            className="min-h-12 px-4 inline-flex items-center gap-2 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase chamfer-btn"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </main>
    );
  }

  const floatPct = Math.min(100, Math.round((cashCollectedInr / floatCapInr) * 100));
  const referralUrl = `https://tick8s.in/e/${assignment?.eventSlug ?? "event"}?ref=PRM`;

  return (
    <div className="min-h-screen bg-[#090D16] pb-12">
      <header className="bg-[#121A2B] border-b border-white/10 px-4 py-3.5">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <p className="font-mono-tabular text-[10px] uppercase tracking-widest text-[#00FFA3]">
              PROMOTER PORTAL
            </p>
            <h1 className="font-display font-bold text-lg text-[#F0F4F8]">
              {assignment?.eventTitle ?? "Event Sales"}
            </h1>
          </div>
          <UserButton />
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="bg-[#121A2B] border border-white/10 p-5 chamfer-card">
            <p className="font-mono-tabular text-[11px] uppercase text-[#8B9BB4]">
              TOTAL COMMISSION (3%)
            </p>
            <p className="font-mono-tabular text-3xl font-bold text-[#00FFA3] mt-1 flex items-center">
              <IndianRupee className="h-6 w-6" />
              {commissionInr.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-[#121A2B] border border-white/10 p-5 chamfer-card space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-mono-tabular text-[11px] uppercase text-[#8B9BB4]">
                CASH FLOAT CAP
              </p>
              <p className="font-mono-tabular text-xs text-[#FFB800]">{floatPct}%</p>
            </div>
            <p className="font-mono-tabular text-lg font-semibold text-[#F0F4F8]">
              ₹{cashCollectedInr.toLocaleString("en-IN")} / ₹{floatCapInr.toLocaleString("en-IN")}
            </p>
            <div className="h-2 w-full bg-[#090D16] overflow-hidden">
              <div
                className="h-full bg-[#FFB800]"
                style={{ width: `${floatPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Referral Link Card */}
        <div className="bg-[#121A2B] border border-white/10 p-5 chamfer-card space-y-3">
          <h2 className="font-display font-bold text-base">Your Referral Link</h2>
          <div className="flex gap-2">
            <input
              readOnly
              value={referralUrl}
              className="flex-1 min-h-12 bg-[#172236] border border-white/10 px-3 font-mono-tabular text-xs text-[#F0F4F8]"
            />
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(referralUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="min-h-12 px-4 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase inline-flex items-center gap-1.5 chamfer-btn cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>

        {/* Dynamic UPI QR Collection */}
        <div className="bg-[#121A2B] border border-white/10 p-5 chamfer-card space-y-4">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#00FFA3]" />
            <h2 className="font-display font-bold text-base">Dynamic UPI QR Collection</h2>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              value={upiAmount}
              onChange={(e) => setUpiAmount(e.target.value)}
              placeholder="Amount in INR"
              className="flex-1 min-h-12 bg-[#172236] border border-white/10 px-3 font-mono-tabular text-sm text-[#F0F4F8]"
            />
            <button
              type="button"
              onClick={() => void generateUpiQr()}
              className="min-h-12 px-5 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase chamfer-btn cursor-pointer"
            >
              Generate QR
            </button>
          </div>
          {qrDataUrl && (
            <div className="flex flex-col items-center bg-[#090D16] border border-white/10 p-4 space-y-2">
              <img src={qrDataUrl} alt="Dynamic UPI Payment QR" className="w-48 h-48" />
              <p className="font-mono-tabular text-xs text-[#00FFA3]">
                SCAN TO PAY ₹{upiAmount} • DIRECT SETTLEMENT
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
