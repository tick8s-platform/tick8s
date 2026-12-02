"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HostButton, HostSelect, HostStatusBadge } from "@tick8s/ui";
import type { DepartmentRole } from "@tick8s/types";
import {
  Camera,
  CheckCircle2,
  Flashlight,
  Lock,
  Plus,
  QrCode,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { usePortalStore } from "../../lib/portal-store";
import { generateQrDataUrl, generateRotatingTotp } from "../../lib/qr-totp";
import { CrossDeptPingButton } from "../core/CrossDeptPingDrawer";
import { TeamTabView } from "../core/TeamTabView";
import {
  BentoModal,
  CardHeaderRow,
  FieldGroup,
  KpiStrip,
  SectionCard,
} from "../ui/Primitives";

export function GateScannersPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    recordGateScan,
    resolveGateException,
    enrollGateDevice,
  } = usePortalStore();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState(
    "Standby: tap Activate Camera or enter pass code below.",
  );
  const [torchOn, setTorchOn] = useState(false);

  const [selectedGate, setSelectedGate] = useState("East Lane A");
  const [manualCode, setManualCode] = useState("");
  const [lastResult, setLastResult] = useState<{
    code: string;
    outcome: "admitted" | "duplicate" | "revoked";
  } | null>(null);

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [deviceLabel, setDeviceLabel] = useState("");
  const [deviceGate, setDeviceGate] = useState("East Lane A");
  const [deviceOperator, setDeviceOperator] = useState("");
  const [pairQrUrl, setPairQrUrl] = useState<string>("");
  const [pairTotpCode, setPairTotpCode] = useState("------");
  const formId = useId();

  useEffect(() => {
    let active = true;
    async function refreshPairQr() {
      const firstDevice = state.gateDevices[0];
      if (!firstDevice) return;
      const totp = generateRotatingTotp(
        `SCANNER:${firstDevice.gateLabel}`,
        firstDevice.totpSeedPreview,
        15,
      );
      if (!active) return;
      setPairTotpCode(totp.code);
      const url = await generateQrDataUrl(totp.uri).catch(() => "");
      if (active && url) setPairQrUrl(url);
    }
    void refreshPairQr();
    const id = window.setInterval(() => void refreshPairQr(), 5000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [state.gateDevices]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) track.stop();
      }
    };
  }, []);

  async function toggleCamera() {
    if (cameraActive) {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) track.stop();
      }
      streamRef.current = null;
      setCameraActive(false);
      setTorchOn(false);
      setCameraStatus("Camera paused cleanly.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraActive(true);
      setCameraStatus("Camera ready. Works offline and syncs with nearby gate phones.");
    } catch {
      setCameraStatus(
        "Camera permission blocked or unavailable on this browser. Manual pass entry below stays active.",
      );
    }
  }

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) {
      setCameraStatus("Activate rear camera first to toggle LED torch.");
      return;
    }
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as unknown as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setCameraStatus("Device camera does not expose hardware torch control.");
    }
  }

  function handleVerifyPass(codeToScan: string) {
    if (!codeToScan.trim()) return;
    const scan = recordGateScan(codeToScan, selectedGate, "BLE_MESH");
    setLastResult({ code: scan.ticketCode, outcome: scan.outcome });
    setManualCode("");
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(scan.outcome === "admitted" ? 60 : [80, 50, 80]);
    }
  }

  if (activeTab === "team") {
    return <TeamTabView deptSlug="gate-scanners" role={role} />;
  }

  const canOverride = role === "leader" || role === "co_leader";
  const pendingExceptions = state.gateExceptions.filter(
    (e) => e.status === "pending",
  );

  return (
    <div className="space-y-4">
      <KpiStrip
        items={[
          {
            label: "Admitted Total",
            value: state.gateScans.filter((s) => s.outcome === "admitted").length,
            caption: "Verified entry passes",
            tone: "mint",
          },
          {
            label: "Duplicates Blocked",
            value: state.gateScans.filter((s) => s.outcome === "duplicate").length,
            caption: "Anti-screenshot lock",
            tone: "amber",
          },
          {
            label: "Blocked Passes",
            value: state.gateRevokedCodes.length,
            caption: "From Security list",
            tone: "crimson",
          },
          {
            label: "Gate Phones",
            value: state.gateDevices.length,
            caption: "Connected nearby",
            tone: "mint",
          },
        ]}
      />

      {activeTab === "gates" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard className="lg:col-span-6">
            <CardHeaderRow
              title="Gate Ticket Scanner"
              subtitle="Works offline and syncs with nearby gate phones."
              action={<CrossDeptPingButton fromDeptSlug="gate-scanners" label="Ask Security" />}
            />

            <div className="space-y-3">
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-[var(--host-border-card)] bg-[#090d16]">
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className={cameraActive ? "h-full w-full object-cover" : "hidden"}
                />
                {!cameraActive ? (
                  <div className="px-4 text-center">
                    <QrCode className="mx-auto h-8 w-8 text-[#00ffa3]" aria-hidden="true" />
                    <p className="mt-2 text-xs text-[#cbd5e1]">{cameraStatus}</p>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <HostButton
                  variant="primary"
                  className="min-h-[48px] flex-1"
                  onClick={() => void toggleCamera()}
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>{cameraActive ? "Stop Camera" : "Activate Camera"}</span>
                </HostButton>
                <HostButton
                  variant="secondary"
                  className="min-h-[48px]"
                  onClick={() => void toggleTorch()}
                >
                  <Flashlight className="h-4 w-4" aria-hidden="true" />
                  <span>{torchOn ? "Torch On" : "Torch"}</span>
                </HostButton>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleVerifyPass(manualCode);
                }}
                className="space-y-2.5 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <FieldGroup htmlFor={`${formId}-gate-sel`} label="Active Gate Lane">
                    <HostSelect
                      id={`${formId}-gate-sel`}
                      value={selectedGate}
                      onChange={setSelectedGate}
                      options={[
                        { value: "East Lane A", label: "East Lane A" },
                        { value: "West Lane B", label: "West Lane B" },
                        { value: "VIP Arch 1", label: "VIP Arch 1" },
                      ]}
                    />
                  </FieldGroup>
                  <FieldGroup
                    htmlFor={`${formId}-pass-code`}
                    label="Pass Code / QR Payload"
                  >
                    <input
                      id={`${formId}-pass-code`}
                      type="text"
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value)}
                      placeholder="Try T8-5501 or banned T8-9941"
                      className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
                    />
                  </FieldGroup>
                </div>

                <HostButton type="submit" variant="primary" className="min-h-[48px] w-full">
                  Verify Pass Now
                </HostButton>
              </form>

              {lastResult ? (
                <div
                  className={`rounded-xl border p-3.5 text-sm font-bold ${
                    lastResult.outcome === "admitted"
                      ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                      : lastResult.outcome === "duplicate"
                        ? "border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] text-[var(--host-amber)]"
                        : "border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)]"
                  }`}
                >
                  <code>{lastResult.code}</code> -&gt;{" "}
                  {lastResult.outcome === "admitted"
                    ? "VALID ENTRY ADMITTED"
                    : lastResult.outcome === "duplicate"
                      ? "REJECTED: DUPLICATE SCAN DETECTED"
                      : "REJECTED: REVOKED BY SECURITY"}
                </div>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard className="lg:col-span-6">
            <CardHeaderRow
              title="Recent Ticket Scans"
              subtitle="Live pass history shared between nearby gate phones."
            />
            <div className="space-y-2.5">
              {state.gateScans.slice(0, 8).map((scan) => (
                <div
                  key={scan.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 py-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-bold">{scan.ticketCode}</code>
                      <HostStatusBadge
                        tone={
                          scan.outcome === "admitted"
                            ? "mint"
                            : scan.outcome === "duplicate"
                              ? "amber"
                              : "crimson"
                        }
                      >
                        {scan.outcome.toUpperCase()}
                      </HostStatusBadge>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                      {scan.tierLabel} · {scan.gateLabel} · {scan.mode}
                    </p>
                  </div>
                  <code className="text-[11px] text-[var(--host-text-muted)]">
                    {scan.scannedAt}
                  </code>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {activeTab === "exceptions" && (
        <SectionCard>
          <CardHeaderRow
            title="Duplicate & Revoked Pass Exceptions Queue"
            subtitle="Only Leader or Co-Leader accounts may authorize audited Manual Overrides."
            badge={
              <HostStatusBadge tone={pendingExceptions.length > 0 ? "crimson" : "mint"}>
                {pendingExceptions.length} pending
              </HostStatusBadge>
            }
          />
          <div className="space-y-2.5">
            {state.gateExceptions.map((exc) => (
              <div
                key={exc.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-xs font-bold text-[var(--host-crimson-text)]">
                      {exc.ticketCode}
                    </code>
                    <HostStatusBadge
                      tone={
                        exc.status === "pending"
                          ? "amber"
                          : exc.status === "overridden_admit"
                            ? "mint"
                            : "crimson"
                      }
                    >
                      {exc.status.replace("_", " ")}
                    </HostStatusBadge>
                    <span className="text-xs text-[var(--host-text-muted)]">
                      {exc.gateLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium">{exc.reason}</p>
                  {exc.resolvedBy ? (
                    <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                      Audited by: {exc.resolvedBy}
                    </p>
                  ) : null}
                </div>

                {exc.status === "pending" ? (
                  canOverride ? (
                    <div className="flex flex-wrap gap-2">
                      <HostButton
                        variant="secondary"
                        className="min-h-[44px]"
                        onClick={() => resolveGateException(exc.id, "denied")}
                      >
                        <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                        <span>Deny Entry</span>
                      </HostButton>
                      <HostButton
                        variant="primary"
                        className="min-h-[44px]"
                        onClick={() => resolveGateException(exc.id, "overridden_admit")}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Leader Manual Override</span>
                      </HostButton>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--host-amber)]">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Escalate to Lead</span>
                    </div>
                  )
                ) : null}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "devices" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard className="lg:col-span-7">
            <CardHeaderRow
              title="Enrolled Handheld Gate Scanners"
              subtitle="Track battery reserves, Nearby mesh peer connections, and operator shifts."
              action={
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => setEnrollOpen(true)}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Enroll Handheld Scanner</span>
                </HostButton>
              }
            />
            <div className="space-y-2.5">
              {state.gateDevices.map((dev) => (
                <div
                  key={dev.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-[var(--host-mint)]" aria-hidden="true" />
                      <span className="text-sm font-semibold">{dev.deviceLabel}</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--host-text-muted)]">
                      {dev.gateLabel} · {dev.operatorName} · Mesh Peers:{" "}
                      <code>{dev.meshPeers}</code>
                    </p>
                  </div>
                  <div className="text-right">
                    <HostStatusBadge tone={dev.batteryPct >= 40 ? "mint" : "amber"}>
                      <code>{dev.batteryPct}%</code> battery
                    </HostStatusBadge>
                    <code className="mt-1 block text-[11px] text-[var(--host-text-muted)]">
                      Seen {dev.lastHeartbeat}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard className="lg:col-span-5">
            <CardHeaderRow
              title="Add a Gate Phone"
              subtitle="Scan with the Tick8's Gate app on another phone to link it to this event."
            />
            <div className="flex flex-col items-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 text-center">
              {pairQrUrl ? (
                <img
                  src={pairQrUrl}
                  alt="Gate phone connection QR code"
                  width={170}
                  height={170}
                  className="h-44 w-44 rounded-xl border border-[var(--host-border-card)] bg-white p-2"
                />
              ) : null}
              <code className="mt-2.5 text-xl font-bold tracking-widest">
                {pairTotpCode}
              </code>
              <p className="mt-1 text-xs text-[var(--host-text-muted)]">
                Refreshes every 15 seconds automatically
              </p>
            </div>
          </SectionCard>
        </div>
      )}

      <BentoModal
        open={enrollOpen}
        title="Enroll New Handheld Scanner"
        onClose={() => setEnrollOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!deviceLabel.trim() || !deviceOperator.trim()) return;
            enrollGateDevice(deviceLabel.trim(), deviceGate, deviceOperator.trim());
            setDeviceLabel("");
            setDeviceOperator("");
            setEnrollOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-dev-lbl`} label="Phone Model / Tag">
            <input
              id={`${formId}-dev-lbl`}
              type="text"
              value={deviceLabel}
              onChange={(e) => setDeviceLabel(e.target.value)}
              placeholder="e.g. Samsung M14 VIP Arch #3"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-dev-gate`} label="Assigned Gate">
              <HostSelect
                id={`${formId}-dev-gate`}
                value={deviceGate}
                onChange={setDeviceGate}
                options={[
                  { value: "East Lane A", label: "East Lane A" },
                  { value: "West Lane B", label: "West Lane B" },
                  { value: "VIP Arch 1", label: "VIP Arch 1" },
                ]}
              />
            </FieldGroup>
            <FieldGroup htmlFor={`${formId}-dev-op`} label="Bouncer / Operator">
              <input
                id={`${formId}-dev-op`}
                type="text"
                value={deviceOperator}
                onChange={(e) => setDeviceOperator(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
              />
            </FieldGroup>
          </div>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setEnrollOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Add Gate Phone
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}
