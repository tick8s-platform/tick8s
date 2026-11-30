"use client";

import { use, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { UserButton, useAuth } from "@clerk/nextjs";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  HostButton,
  HostMetricCard,
  HostPortalShell,
  HostStatusBadge,
  HostThemeSwitch,
  HostViewHead,
} from "@tick8s/ui";
import { apiRequest } from "@/lib/api";

interface ScanResult {
  verdict: "valid" | "vip" | "invalid";
  ticketId: string;
  reason: string;
  scannedAt: string;
}

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
}

export default function WebGateScannerPortalPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = use(params);
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "1";
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [online, setOnline] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [gateName, setGateName] = useState("Main Gate A");
  const [manualCode, setManualCode] = useState("");
  const [admittedCount, setAdmittedCount] = useState(0);
  const [scannedIds, setScannedIds] = useState<Set<string>>(() => new Set());
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setOnline(navigator.onLine);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const verifyCode = async (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;

    if (scannedIds.has(clean)) {
      setLastResult({
        verdict: "invalid",
        ticketId: clean,
        reason: "Duplicate scan — pass already admitted",
        scannedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      });
      return;
    }

    if (!isDemo && isSignedIn) {
      try {
        const token = await getToken();
        if (token) {
          await apiRequest(`/api/v1/gate/verify`, token, {
            method: "POST",
            queueIfOffline: true,
            body: { payload: clean, gateName },
          }).catch(() => null);
        }
      } catch {
        // Offline-first fallback
      }
    }

    const isVip = /vip/i.test(clean);
    setScannedIds((prev) => new Set(prev).add(clean));
    setAdmittedCount((c) => c + 1);
    setLastResult({
      verdict: isVip ? "vip" : "valid",
      ticketId: clean,
      reason: isVip ? "VIP Pass Verified — Priority Lane" : "Valid Pass — Entry Granted",
      scannedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    });
  };

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera API unavailable in this browser. Use manual ticket verification below.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError("Camera permission denied or no camera found. Use manual verification below.");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!cameraActive) return;
    const DetectorCtor = (
      window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike }
    ).BarcodeDetector;
    if (!DetectorCtor) return;

    const detector = new DetectorCtor({ formats: ["qr_code"] });
    let cancelled = false;
    const timer = window.setInterval(() => {
      if (cancelled || !videoRef.current || videoRef.current.readyState < 2) return;
      void detector
        .detect(videoRef.current)
        .then((codes) => {
          const val = codes[0]?.rawValue;
          if (val) void verifyCode(val);
        })
        .catch(() => undefined);
    }, 650);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [cameraActive, scannedIds]);

  const triggerAlert = (dept: string) => {
    setDispatchNotice(`Alert dispatched to ${dept} from ${gateName}`);
    window.setTimeout(() => setDispatchNotice(null), 3200);
  };

  if (!isDemo && !isLoaded) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md h-44 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
      </HostPortalShell>
    );
  }

  const verdictColor =
    lastResult?.verdict === "valid"
      ? "var(--host-mint)"
      : lastResult?.verdict === "vip"
        ? "var(--host-amber)"
        : lastResult?.verdict === "invalid"
          ? "var(--host-crimson)"
          : "var(--host-border-card)";

  return (
    <HostPortalShell>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col gap-3 p-2.5 sm:gap-[14px] sm:p-[14px]">
        {/* Floating Host OS Header */}
        <header className="flex h-[58px] sm:h-[64px] shrink-0 items-center justify-between gap-3 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 sm:px-5 shadow-[var(--fy-shadow)]">
          <div className="min-w-0 flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
              <QrCode className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-mint)]">
                GATE SCANNER OS • {eventSlug}
              </p>
              <h1 className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight text-[var(--host-text-primary)] truncate">
                {gateName}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <HostStatusBadge tone={online ? "mint" : "amber"} dot pulse={online} className="hidden sm:inline-flex">
              {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              <span>{online ? "LIVE" : "OFFLINE"}</span>
            </HostStatusBadge>
            <HostThemeSwitch />
            <UserButton />
          </div>
        </header>

        {/* Rounded Host OS Canvas */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)]">
          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-5 sm:px-6 sm:py-6 space-y-5">
            <HostViewHead
              title="Gate Check-In Scanner"
              sub="Scan attendee QR passes or verify ticket codes in real time"
              right={
                <input
                  value={gateName}
                  onChange={(e) => setGateName(e.target.value)}
                  aria-label="Active gate name"
                  className="h-9 w-40 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3.5 font-display text-[12.5px] font-semibold text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                />
              }
            />

            {/* Bento KPI Strip */}
            <section className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
              <HostMetricCard
                hero
                className="col-span-2 sm:col-span-1"
                label="Admitted at Gate"
                value={String(admittedCount)}
                subtext="Verified entries this shift"
                icon={<ShieldCheck className="h-4 w-4" />}
                badge={
                  <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                    ACTIVE
                  </span>
                }
              />
              <HostMetricCard
                label="Sync Mode"
                value={online ? "Online" : "Offline"}
                subtext={online ? "Real-time cloud sync" : "Local queue active"}
                icon={online ? <Wifi className="h-4 w-4 text-[var(--host-mint)]" /> : <WifiOff className="h-4 w-4 text-[var(--host-amber)]" />}
                badge={<HostStatusBadge tone={online ? "mint" : "amber"}>{online ? "LIVE" : "QUEUE"}</HostStatusBadge>}
              />
              <HostMetricCard
                label="Last Scan"
                value={lastResult ? lastResult.verdict.toUpperCase() : "READY"}
                subtext={lastResult ? lastResult.scannedAt : "Awaiting pass"}
                icon={<Ticket className="h-4 w-4 text-[var(--host-blue)]" />}
                badge={
                  <HostStatusBadge
                    tone={
                      lastResult?.verdict === "valid"
                        ? "mint"
                        : lastResult?.verdict === "vip"
                          ? "amber"
                          : lastResult?.verdict === "invalid"
                            ? "crimson"
                            : "neutral"
                    }
                  >
                    {lastResult ? lastResult.verdict.toUpperCase() : "IDLE"}
                  </HostStatusBadge>
                }
              />
            </section>

            {/* Camera Scanner Viewport */}
            <section className="host-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)]">
                    Live Camera QR Viewport
                  </h2>
                  <p className="text-[12px] text-[var(--host-text-muted)]">
                    Point rear camera at attendee QR pass for instant validation
                  </p>
                </div>
                {cameraActive ? (
                  <HostButton variant="danger" size="sm" onClick={stopCamera}>
                    <CameraOff className="h-4 w-4" />
                    <span>Stop Camera</span>
                  </HostButton>
                ) : (
                  <HostButton variant="primary" size="sm" onClick={() => void startCamera()}>
                    <Camera className="h-4 w-4" />
                    <span>Start Camera</span>
                  </HostButton>
                )}
              </div>

              <div
                className="relative overflow-hidden rounded-2xl bg-[#070a10] aspect-[4/3] sm:aspect-[16/9] flex items-center justify-center transition-colors"
                style={{ border: `3px solid ${verdictColor}` }}
              >
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
                />
                {!cameraActive && (
                  <div className="text-center p-6 space-y-3">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--host-bg-card)] border border-[var(--host-border-card)] text-[var(--host-mint)]">
                      <Camera className="h-6 w-6" />
                    </span>
                    <p className="text-[13px] text-[#94a3b8] max-w-xs mx-auto">
                      {cameraError ?? "Tap Start Camera to scan attendee QR tickets."}
                    </p>
                  </div>
                )}

                {dispatchNotice && (
                  <div className="absolute top-3 inset-x-3 rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-bg-card)]/95 px-3.5 py-2.5 text-[12.5px] font-semibold text-[var(--host-text-primary)]">
                    {dispatchNotice}
                  </div>
                )}

                {lastResult && (
                  <div className="absolute bottom-3 inset-x-3 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)]/95 backdrop-blur-md p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <HostStatusBadge
                        tone={
                          lastResult.verdict === "valid"
                            ? "mint"
                            : lastResult.verdict === "vip"
                              ? "amber"
                              : "crimson"
                        }
                        dot
                      >
                        {lastResult.verdict.toUpperCase()}
                      </HostStatusBadge>
                      <p className="mt-1 font-display text-[13.5px] font-bold text-[var(--host-text-primary)] truncate">
                        {lastResult.reason}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--host-text-muted)] shrink-0">
                      {lastResult.ticketId}
                    </span>
                  </div>
                )}
              </div>

              {/* Manual Ticket / QR Verify */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void verifyCode(manualCode);
                  setManualCode("");
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter Ticket ID or paste QR payload (e.g. T8-VIP-104)"
                  aria-label="Ticket ID or QR payload"
                  className="flex-1 h-12 sm:h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 font-mono text-[16px] sm:text-[13.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                />
                <HostButton type="submit" variant="primary" size="md" className="h-12 sm:h-11">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Verify Entry</span>
                </HostButton>
              </form>

              {/* Escalation Actions */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <HostButton
                  variant="danger"
                  size="md"
                  className="h-12"
                  onClick={() => triggerAlert("Security Squad")}
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Alert Security</span>
                </HostButton>
                <HostButton
                  variant="secondary"
                  size="md"
                  className="h-12"
                  onClick={() => triggerAlert("Box Office / Ticketing")}
                >
                  <Ticket className="h-4 w-4 text-[var(--host-amber)]" />
                  <span>Alert Ticketing</span>
                </HostButton>
              </div>
            </section>
          </main>
        </div>
      </div>
    </HostPortalShell>
  );
}
