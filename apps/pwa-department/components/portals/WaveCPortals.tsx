"use client";

import { useEffect, useId, useState } from "react";
import { HostButton, HostSelect, HostStatusBadge, formatInr } from "@tick8s/ui";
import type { CanonicalDepartmentSlug, DepartmentRole } from "@tick8s/types";
import {
  AlertTriangle,
  BadgeCheck,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  Lock,
  Megaphone,
  Plus,
  QrCode,
  Search,
  Shield,
  Ticket,
  Upload,
} from "lucide-react";
import { verifyGstin } from "../../lib/gstin";
import { compressImageClientSide } from "../../lib/media-tools";
import { buildOramaIndex, queryOramaIndex } from "../../lib/orama-search";
import { exportStructuredPdf } from "../../lib/pdf-export";
import { usePortalStore } from "../../lib/portal-store";
import type { VideographyMediaAsset } from "../../lib/portal-types";
import {
  buildUpiUri,
  generateQrDataUrl,
  generateRotatingTotp,
} from "../../lib/qr-totp";
import { CrossDeptPingButton } from "../core/CrossDeptPingDrawer";
import { TeamTabView } from "../core/TeamTabView";
import {
  BentoModal,
  CardHeaderRow,
  FieldGroup,
  KpiStrip,
  PortalStateView,
  SectionCard,
} from "../ui/Primitives";

export function SponsorsPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const { state, captureSponsorProof, markSponsorSettled, sendCrossDeptPing } =
    usePortalStore();

  const [proofSponsorId, setProofSponsorId] = useState<string | null>(null);
  const [proofPhoto, setProofPhoto] = useState<string>("");
  const [qrModalSponsorId, setQrModalSponsorId] = useState<string | null>(null);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>("");
  const [pingFeedback, setPingFeedback] = useState<string | null>(null);
  const formId = useId();

  useEffect(() => {
    let active = true;
    async function makeQr() {
      const sponsor = state.sponsorDeliverables.find(
        (s) => s.id === qrModalSponsorId,
      );
      if (!sponsor) return;
      const uri = buildUpiUri({
        pa: sponsor.upiHandle,
        pn: state.eventTitle,
        am: sponsor.tierAmountInr,
        tn: `${sponsor.sponsorName} Sponsorship Settlement`,
        tr: `SP-${sponsor.id.toUpperCase()}`,
      });
      const url = await generateQrDataUrl(uri);
      if (active) setUpiQrDataUrl(url);
    }
    if (qrModalSponsorId) void makeQr();
    return () => {
      active = false;
    };
  }, [qrModalSponsorId, state.eventTitle, state.sponsorDeliverables]);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="sponsors" role={role} />;
  }

  const canSeeDeals = role === "leader" || role === "co_leader";

  return (
    <div className="space-y-4">
      {pingFeedback ? (
        <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--host-mint)]">
          {pingFeedback}
        </p>
      ) : null}

      {activeTab === "booths" && (
        <SectionCard>
          <CardHeaderRow
            title="Sponsor Booth & Branding Activations"
            subtitle="Track on-ground deliverable execution and request photo shots."
            action={<CrossDeptPingButton fromDeptSlug="sponsors" label="Ping Video" />}
          />
          <div className="space-y-3">
            {state.sponsorDeliverables.map((sp) => (
              <div
                key={sp.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold">
                      {sp.sponsorName}
                    </span>
                    <HostStatusBadge
                      tone={sp.status === "verified" ? "mint" : "amber"}
                    >
                      {sp.status}
                    </HostStatusBadge>
                    <code className="text-xs text-[var(--host-text-muted)]">
                      {sp.proofCount} proof(s)
                    </code>
                  </div>
                  <p className="mt-1 text-xs text-[var(--host-text-secondary)]">
                    {sp.itemName}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() => {
                      sendCrossDeptPing({
                        fromDeptSlug: "sponsors",
                        toDeptSlug: "videography-photography",
                        category: "Support Request",
                        priority: "normal",
                        zoneLabel: "Sponsor Booth",
                        title: `Capture ${sp.sponsorName} arch photo`,
                        summary: `Required for SLA fulfilment proof: ${sp.itemName}`,
                      });
                      setPingFeedback(`Shot request pinged to Videography for ${sp.sponsorName}.`);
                    }}
                  >
                    Ping Shot List
                  </HostButton>
                  <HostButton
                    variant="primary"
                    className="min-h-[44px]"
                    onClick={() => {
                      setProofSponsorId(sp.id);
                      setProofPhoto("");
                    }}
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Capture Proof</span>
                  </HostButton>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "evidence" && (
        <SectionCard>
          <CardHeaderRow
            title="Captured Fulfilment Proof Gallery"
            subtitle="Compressed WebP proof snapshots synced with Videography shot completion."
          />
          <div className="space-y-3">
            {state.sponsorDeliverables.map((sp) => (
              <div
                key={sp.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold">{sp.sponsorName}</p>
                  <p className="text-xs text-[var(--host-text-muted)]">
                    Deliverable: {sp.itemName}
                  </p>
                  {sp.proofPreviewUrl ? (
                    <img
                      src={sp.proofPreviewUrl}
                      alt={`${sp.sponsorName} proof photo`}
                      width={180}
                      height={100}
                      className="mt-2 h-24 w-40 rounded-lg border border-[var(--host-border-card)] object-cover"
                    />
                  ) : null}
                </div>
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => {
                    setProofSponsorId(sp.id);
                    setProofPhoto("");
                  }}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Upload WebP Proof</span>
                </HostButton>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "deals" && (
        <SectionCard>
          <CardHeaderRow
            title="Commercial Settlements, GSTIN Verification & UPI QR"
            subtitle="Commercial fees and GST records are hidden from Crew roles."
            badge={
              <HostStatusBadge tone={canSeeDeals ? "mint" : "crimson"}>
                {canSeeDeals ? "Leader Access" : "Restricted"}
              </HostStatusBadge>
            }
          />
          {!canSeeDeals ? (
            <div className="flex items-center gap-3 rounded-xl border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] p-4 text-xs font-medium text-[var(--host-amber)]">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Commercial fee schedules and GST invoices are accessible only to Leader &amp; Co-Leader accounts.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {state.sponsorDeliverables.map((sp) => {
                const gst = verifyGstin(sp.gstin, "998397");
                return (
                  <div
                    key={sp.id}
                    className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold">
                          {sp.sponsorName} · <code>{formatInr(sp.tierAmountInr)}</code>
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                          GSTIN <code>{sp.gstin}</code> · {gst.reason}
                        </p>
                      </div>
                      <HostStatusBadge tone={sp.invoiceSettled ? "mint" : "amber"}>
                        {sp.invoiceSettled ? "Settled" : "Invoice Pending"}
                      </HostStatusBadge>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <HostButton
                        variant="secondary"
                        className="min-h-[44px]"
                        onClick={() => setQrModalSponsorId(sp.id)}
                      >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        <span>Generate UPI QR</span>
                      </HostButton>
                      <HostButton
                        variant="secondary"
                        className="min-h-[44px]"
                        onClick={() =>
                          void exportStructuredPdf({
                            fileName: `sponsor-fulfilment-${sp.sponsorName.toLowerCase().replace(/\s+/g, "-")}`,
                            title: `Sponsor Fulfilment Certificate · ${sp.sponsorName}`,
                            subtitle: `GSTIN ${sp.gstin}`,
                            eventTitle: state.eventTitle,
                            generatedBy: "Sponsors Desk",
                            sections: [
                              {
                                heading: "Settlement & SLA Summary",
                                rows: [
                                  { label: "Sponsor", value: sp.sponsorName },
                                  { label: "GSTIN Status", value: gst.reason },
                                  { label: "Contract Value", value: formatInr(sp.tierAmountInr) },
                                  { label: "Deliverable", value: sp.itemName },
                                  { label: "Proof Count", value: String(sp.proofCount) },
                                ],
                              },
                            ],
                          })
                        }
                      >
                        <FileDown className="h-4 w-4" aria-hidden="true" />
                        <span>Fulfilment PDF</span>
                      </HostButton>
                      {!sp.invoiceSettled ? (
                        <HostButton
                          variant="primary"
                          className="min-h-[44px]"
                          onClick={() => markSponsorSettled(sp.id)}
                        >
                          Mark Settled
                        </HostButton>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      )}

      <BentoModal
        open={Boolean(proofSponsorId)}
        title="Capture Sponsor Deliverable Proof"
        onClose={() => setProofSponsorId(null)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!proofSponsorId) return;
            captureSponsorProof(
              proofSponsorId,
              proofPhoto ||
                "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='180'><rect width='320' height='180' fill='%231d7347'/><text x='20' y='96' fill='white' font-size='16'>Verified Booth Proof</text></svg>",
            );
            setProofSponsorId(null);
          }}
          className="space-y-3"
        >
          <FieldGroup
            htmlFor={`${formId}-sp-file`}
            label="Booth / Stage Photo (Compressed <= 200KB WebP)"
          >
            <input
              id={`${formId}-sp-file`}
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const compressed = await compressImageClientSide(file, { maxSizeMb: 0.2 });
                setProofPhoto(compressed.previewDataUrl);
              }}
              className="block w-full text-xs text-[var(--host-text-secondary)]"
            />
          </FieldGroup>
          {proofPhoto ? (
            <img
              src={proofPhoto}
              alt="Compressed WebP proof preview"
              width={200}
              height={110}
              className="h-24 w-40 rounded-lg border border-[var(--host-border-card)] object-cover"
            />
          ) : null}
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setProofSponsorId(null)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Save Verification Proof
            </HostButton>
          </div>
        </form>
      </BentoModal>

      <BentoModal
        open={Boolean(qrModalSponsorId)}
        title="Dynamic UPI Settlement QR"
        onClose={() => setQrModalSponsorId(null)}
      >
        <div className="flex flex-col items-center space-y-3 text-center">
          {upiQrDataUrl ? (
            <img
              src={upiQrDataUrl}
              alt="UPI sponsor payment QR"
              width={210}
              height={210}
              className="h-52 w-52 rounded-xl border border-[var(--host-border-card)] bg-white p-2"
            />
          ) : null}
          <p className="text-xs text-[var(--host-text-muted)]">
            Scan with any BHIM / PhonePe / GPay app to complete settlement directly to organizer VPA.
          </p>
        </div>
      </BentoModal>
    </div>
  );
}

export function VideographyPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const { state, addMediaAsset, toggleMediaConsent, updateShotStatus } =
    usePortalStore();

  const [tagFilter, setTagFilter] = useState<VideographyMediaAsset["tag"]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedIds, setMatchedIds] = useState<string[] | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadTag, setUploadTag] =
    useState<VideographyMediaAsset["tag"]>("Press-Cleared");
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [shotFilter, setShotFilter] = useState<"all" | "pending" | "captured" | "uploaded">("all");
  const formId = useId();

  useEffect(() => {
    let active = true;
    async function searchMedia() {
      if (!searchQuery.trim()) {
        setMatchedIds(null);
        return;
      }
      const db = await buildOramaIndex(
        state.mediaAssets.map((a) => ({
          id: a.id,
          title: a.title,
          photographer: a.photographer,
        })),
        { id: "string", title: "string", photographer: "string" },
      );
      const hits = await queryOramaIndex<{ id: string }>(db, searchQuery, 20);
      if (active) setMatchedIds(hits.map((h) => h.id));
    }
    void searchMedia();
    return () => {
      active = false;
    };
  }, [searchQuery, state.mediaAssets]);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="videography-photography" role={role} />;
  }

  const visibleGallery = state.mediaAssets.filter((asset) => {
    const matchesTag = tagFilter === "All" || asset.tag === tagFilter;
    const matchesQuery = matchedIds === null || matchedIds.includes(asset.id);
    return matchesTag && matchesQuery;
  });

  const visibleShots = state.mediaShots.filter((sh) =>
    shotFilter === "all" ? true : sh.status === shotFilter,
  );

  return (
    <div className="space-y-4">
      {activeTab === "gallery" && (
        <SectionCard>
          <CardHeaderRow
            title="Event Photos for Press &amp; Sponsors"
            subtitle="Confirm photo permission before sharing crowd or kids pictures."
          />

          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="scrollbar-none flex gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  "All",
                  "Shortlisted",
                  "Press-Cleared",
                  "Sponsor-Cleared",
                  "Needs Consent",
                ] as const
              ).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(tag)}
                  className={`min-h-[44px] shrink-0 cursor-pointer rounded-xl border px-3 text-xs font-semibold ${
                    tagFilter === tag
                      ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                      : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <label htmlFor={`${formId}-vid-q`} className="sr-only">
                Search gallery captions
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--host-text-muted)]"
                aria-hidden="true"
              />
              <input
                id={`${formId}-vid-q`}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search captions..."
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {visibleGallery.length === 0 ? (
            <PortalStateView
              state="empty"
              emptyTitle="No matching media frames"
              emptyDescription="Adjust filter tags or search keywords."
              emptyActionLabel="Show All"
              onEmptyAction={() => {
                setTagFilter("All");
                setSearchQuery("");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {visibleGallery.map((asset) => (
                <div
                  key={asset.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <HostStatusBadge
                        tone={asset.consentObtained ? "mint" : "amber"}
                      >
                        {asset.tag}
                      </HostStatusBadge>
                      <code className="text-[11px] text-[var(--host-text-muted)]">
                        {asset.capturedAt}
                      </code>
                    </div>
                    <p className="mt-2 text-sm font-semibold">{asset.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                      Shot by {asset.photographer}
                    </p>
                    {asset.previewDataUrl ? (
                      <img
                        src={asset.previewDataUrl}
                        alt={asset.title}
                        width={220}
                        height={120}
                        className="mt-2 h-24 w-full rounded-lg border border-[var(--host-border-card)] object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="mt-3">
                    <HostButton
                      variant="secondary"
                      className="min-h-[44px] w-full"
                      onClick={() => toggleMediaConsent(asset.id)}
                    >
                      {asset.consentObtained
                        ? "Flag Permission Needed"
                        : "Confirm Photo Permission"}
                    </HostButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {activeTab === "uploads" && (
        <SectionCard>
          <CardHeaderRow
            title="Quick Photo Upload (Shrinks Automatically)"
            subtitle="Photos are automatically shrunk right in your browser to save data before upload."
          />
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FieldGroup htmlFor={`${formId}-up-title`} label="Frame Caption">
                <input
                  id={`${formId}-up-title`}
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Crowd Cheer at Headliner Entrance"
                  className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
                />
              </FieldGroup>
              <FieldGroup htmlFor={`${formId}-up-tag`} label="Clearance Channel">
                <HostSelect
                  id={`${formId}-up-tag`}
                  value={uploadTag}
                  onChange={(v) =>
                    setUploadTag(v as VideographyMediaAsset["tag"])
                  }
                  options={[
                    { value: "Press-Cleared", label: "Press-Cleared" },
                    { value: "Sponsor-Cleared", label: "Sponsor-Cleared" },
                    { value: "Shortlisted", label: "Shortlisted" },
                    { value: "Needs Consent", label: "Needs Consent" },
                  ]}
                />
              </FieldGroup>
            </div>

            <FieldGroup
              htmlFor={`${formId}-up-file`}
              label="Select Photo Files (Auto-Compressed WebP)"
            >
              <input
                id={`${formId}-up-file`}
                type="file"
                accept="image/*"
                multiple
                onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (files.length === 0) return;
                  for (const file of files) {
                    const out = await compressImageClientSide(file, {
                      maxSizeMb: 0.9,
                      maxWidthOrHeight: 1920,
                    });
                    addMediaAsset(
                      uploadTitle.trim() || file.name,
                      uploadTag,
                      out.previewDataUrl,
                    );
                    setUploadStatus(
                      `Added ${file.name} (${out.originalKb}KB -> ${out.compressedKb}KB WebP) to gallery.`,
                    );
                  }
                }}
                className="block w-full text-xs text-[var(--host-text-secondary)]"
              />
            </FieldGroup>

            {uploadStatus ? (
              <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 py-2 text-xs font-semibold text-[var(--host-mint)]">
                {uploadStatus}
              </p>
            ) : null}
          </div>
        </SectionCard>
      )}

      {activeTab === "shots" && (
        <SectionCard>
          <CardHeaderRow
            title="Live Sponsor & Press Shot List"
            subtitle="Synced automatically when Sponsors capture booth verification proofs."
            action={
              <div className="flex gap-1.5">
                {(["all", "pending", "captured", "uploaded"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setShotFilter(f)}
                    className={`min-h-[44px] cursor-pointer rounded-xl border px-3 text-xs font-semibold capitalize ${
                      shotFilter === f
                        ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                        : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            }
          />
          <div className="space-y-2.5">
            {visibleShots.map((shot) => (
              <div
                key={shot.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <HostStatusBadge
                      tone={shot.status === "uploaded" ? "mint" : "amber"}
                    >
                      {shot.status}
                    </HostStatusBadge>
                    <span className="text-xs text-[var(--host-text-muted)]">
                      {shot.zone} · Linked: {shot.linkedTo}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">{shot.title}</p>
                </div>
                {shot.status !== "uploaded" ? (
                  <HostButton
                    variant="primary"
                    className="min-h-[44px]"
                    onClick={() =>
                      updateShotStatus(
                        shot.id,
                        shot.status === "pending" ? "captured" : "uploaded",
                      )
                    }
                  >
                    {shot.status === "pending" ? "Mark Captured" : "Mark Uploaded"}
                  </HostButton>
                ) : (
                  <HostStatusBadge tone="mint">Uploaded</HostStatusBadge>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

export function MediaPrPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    checkInPressMember,
    addPressAccreditation,
    advancePressPostStatus,
    togglePrCrisisHold,
    sendCrossDeptPing,
  } = usePortalStore();

  const [addPressOpen, setAddPressOpen] = useState(false);
  const [pressName, setPressName] = useState("");
  const [pressOutlet, setPressOutlet] = useState("");
  const [pressZone, setPressZone] = useState("Media Pit");
  const [crisisReason, setCrisisReason] = useState(
    "Holding external press statements pending SDO weather advisory",
  );
  const formId = useId();

  const crisisHoldPanel = (
    <SectionCard>
      <CardHeaderRow
        title="Crisis Communications Hold (Leader Only)"
        subtitle="Halts outbound Press / Social publishing across the PR desk immediately."
        badge={
          <HostStatusBadge tone={state.prCrisisHold ? "crimson" : "mint"}>
            {state.prCrisisHold ? "HOLD ACTIVE" : "Normal Publishing"}
          </HostStatusBadge>
        }
      />
      {role !== "leader" ? (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] p-3 text-xs text-[var(--host-amber)]">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Only the Media &amp; PR Department Leader can activate or lift a Crisis Hold.</span>
        </div>
      ) : (
        <div className="space-y-3">
          <FieldGroup htmlFor={`${formId}-pr-crisis`} label="Hold Reason / Guidance">
            <input
              id={`${formId}-pr-crisis`}
              type="text"
              value={crisisReason}
              onChange={(e) => setCrisisReason(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <HostButton
            variant="primary"
            className="min-h-[44px]"
            onClick={() => togglePrCrisisHold(!state.prCrisisHold, crisisReason)}
          >
            {state.prCrisisHold ? "Lift Crisis Hold" : "Activate Crisis Hold"}
          </HostButton>
        </div>
      )}
    </SectionCard>
  );

  if (activeTab === "team") {
    return (
      <TeamTabView
        deptSlug="media-pr"
        role={role}
        domainSubTab={{ label: "Crisis Hold", node: crisisHoldPanel }}
      />
    );
  }

  const pressClearedMedia = state.mediaAssets.filter(
    (m) => m.consentObtained && m.tag !== "Needs Consent",
  );

  return (
    <div className="space-y-4">
      {state.prCrisisHold ? (
        <SectionCard className="border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)]">
          <p className="text-sm font-bold text-[var(--host-crimson-text)]">
            CRISIS COMMUNICATIONS HOLD ACTIVE: {state.prCrisisReason}
          </p>
        </SectionCard>
      ) : null}

      {activeTab === "press-desk" && (
        <SectionCard>
          <CardHeaderRow
            title="Accredited Press Check-In & Escort Desk"
            subtitle="Verify reporter badges and ping Gate Scanners or Security for pit escorts."
            action={
              <div className="flex flex-wrap gap-2">
                <CrossDeptPingButton fromDeptSlug="media-pr" label="Ping Gate Lane" />
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => setAddPressOpen(true)}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Journalist</span>
                </HostButton>
              </div>
            }
          />
          <div className="space-y-2.5">
            {state.pressAccreditations.map((pr) => (
              <div
                key={pr.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-xs font-bold text-[var(--host-mint)]">
                      {pr.badgeCode}
                    </code>
                    <HostStatusBadge tone={pr.checkedIn ? "mint" : "amber"}>
                      {pr.checkedIn ? "Checked In" : "Expected"}
                    </HostStatusBadge>
                    <span className="text-xs text-[var(--host-text-muted)]">
                      Escort: {pr.escortZone}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">
                    {pr.journalistName} · {pr.outlet}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() =>
                      sendCrossDeptPing({
                        fromDeptSlug: "media-pr",
                        toDeptSlug: "gate-scanners",
                        category: "Support Request",
                        priority: "normal",
                        zoneLabel: "Press Gate",
                        title: `Fast-track escort for ${pr.journalistName}`,
                        summary: `${pr.outlet} reporter (${pr.badgeCode}) heading to ${pr.escortZone}.`,
                      })
                    }
                  >
                    Ping Gate Escort
                  </HostButton>
                  <HostButton
                    variant={pr.checkedIn ? "secondary" : "primary"}
                    className="min-h-[44px]"
                    onClick={() => checkInPressMember(pr.id)}
                  >
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{pr.checkedIn ? "Checked In" : "Check In"}</span>
                  </HostButton>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "publish" && (
        <SectionCard>
          <CardHeaderRow
            title="Bilingual Press & Social Dispatch Queue"
            subtitle="Progress approved dispatches from Draft -> In Review -> Approved -> Scheduled -> Published."
          />
          <div className="space-y-3">
            {state.pressPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <HostStatusBadge
                      tone={post.status === "published" ? "mint" : "amber"}
                    >
                      {post.status.replace("_", " ").toUpperCase()}
                    </HostStatusBadge>
                    <span className="text-xs text-[var(--host-text-muted)]">
                      {post.channel}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">{post.title}</p>
                  <p className="mt-1 text-xs text-[var(--host-text-secondary)]">
                    {post.bilingualSummary}
                  </p>
                </div>

                <HostButton
                  variant="primary"
                  className="min-h-[44px] shrink-0"
                  disabled={state.prCrisisHold || post.status === "published"}
                  onClick={() => advancePressPostStatus(post.id)}
                >
                  <Megaphone className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {state.prCrisisHold
                      ? "Locked (Crisis)"
                      : post.status === "published"
                        ? "Published"
                        : "Advance Stage"}
                  </span>
                </HostButton>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "media-kit" && (
        <SectionCard>
          <CardHeaderRow
            title="Press-Cleared Media Kit & Official Brief"
            subtitle="Only consent-verified stills from Videography appear in the press distribution list."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() =>
                  void exportStructuredPdf({
                    fileName: `press-kit-${state.eventSlug}`,
                    title: "Official Press Note & Cleared Media Index",
                    subtitle: state.venueName,
                    eventTitle: state.eventTitle,
                    generatedBy: "Media & PR Desk",
                    sections: [
                      {
                        heading: "Press-Cleared Captions",
                        rows: pressClearedMedia.map((m) => ({
                          label: m.title,
                          value: `${m.photographer} · ${m.capturedAt}`,
                        })),
                      },
                    ],
                  })
                }
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Download Press Kit PDF</span>
              </HostButton>
            }
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {pressClearedMedia.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <HostStatusBadge tone="mint">Consent Verified</HostStatusBadge>
                  <code className="text-[11px] text-[var(--host-text-muted)]">
                    {m.capturedAt}
                  </code>
                </div>
                <p className="mt-1.5 text-sm font-semibold">{m.title}</p>
                <p className="text-xs text-[var(--host-text-muted)]">
                  Credit: {m.photographer}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={addPressOpen}
        title="Accredit Journalist"
        onClose={() => setAddPressOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!pressName.trim() || !pressOutlet.trim()) return;
            addPressAccreditation(pressName.trim(), pressOutlet.trim(), pressZone);
            setPressName("");
            setPressOutlet("");
            setAddPressOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-pr-name`} label="Reporter Name">
            <input
              id={`${formId}-pr-name`}
              type="text"
              value={pressName}
              onChange={(e) => setPressName(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-pr-out`} label="Media House / Outlet">
            <input
              id={`${formId}-pr-out`}
              type="text"
              value={pressOutlet}
              onChange={(e) => setPressOutlet(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-pr-zone`} label="Allowed Escort Zone">
            <input
              id={`${formId}-pr-zone`}
              type="text"
              value={pressZone}
              onChange={(e) => setPressZone(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setAddPressOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Issue Press Pass
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function LegalNocPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    updateNocGstin,
    logNocInspectionFinding,
    toggleLegalHold,
  } = usePortalStore();

  const [inspectionOpen, setInspectionOpen] = useState(false);
  const [insAuthority, setInsAuthority] = useState("SDO Police Inspection");
  const [insFinding, setInsFinding] = useState("");
  const [insSeverity, setInsSeverity] = useState<"minor" | "major">("major");
  const [insDept, setInsDept] = useState<CanonicalDepartmentSlug>("security");
  const formId = useId();

  const gstCheck = verifyGstin(state.nocGstinInput, "999652");

  const privilegedHoldsNode = (
    <SectionCard>
      <CardHeaderRow
        title="Privileged Legal & Licensing Holds (Leader Only)"
        subtitle="Counsel-only compliance & copyright hold switches."
      />
      {role !== "leader" ? (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] p-3 text-xs text-[var(--host-amber)]">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Privileged Legal Holds require Legal &amp; NOC Department Leader credentials.</span>
        </div>
      ) : (
        <div className="space-y-2.5">
          {state.nocLegalHolds.map((hold) => (
            <div
              key={hold.id}
              className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold">{hold.title}</p>
                <p className="text-xs text-[var(--host-text-muted)]">
                  {hold.counselNote}
                </p>
              </div>
              <HostButton
                variant={hold.active ? "primary" : "secondary"}
                className="min-h-[44px]"
                onClick={() => toggleLegalHold(hold.id)}
              >
                {hold.active ? "Hold Active" : "Clear Hold"}
              </HostButton>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );

  if (activeTab === "team") {
    return (
      <TeamTabView
        deptSlug="legal-noc"
        role={role}
        domainSubTab={{ label: "Legal Holds", node: privilegedHoldsNode }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {activeTab === "noc-vault" && (
        <SectionCard>
          <CardHeaderRow
            title="Saved Police &amp; Event Permits"
            subtitle="Saved directly on your phone so team leads can show permits even without signal."
            badge={<HostStatusBadge tone="mint">Ready Offline</HostStatusBadge>}
          />
          <div className="space-y-2.5">
            {state.nocPermits.map((permit) => (
              <div
                key={permit.id}
                className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">
                    {permit.authority}
                  </span>
                  <HostStatusBadge tone="mint">
                    <Shield className="mr-1 h-3 w-3" aria-hidden="true" />
                    {permit.status.toUpperCase()} · Cached Offline
                  </HostStatusBadge>
                </div>
                <p className="mt-1 text-xs font-medium text-[var(--host-text-primary)]">
                  {permit.title}
                </p>
                <code className="mt-1 block text-xs text-[var(--host-amber)]">
                  Rule: {permit.curfewRule}
                </code>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "compliance" && (
        <SectionCard>
          <CardHeaderRow
            title="Police Permit PDF &amp; GST Number Check"
            subtitle="Check the event GST number and download the official Police and Fire Permit packet."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() =>
                  void exportStructuredPdf({
                    fileName: `police-noc-pack-${state.eventSlug}`,
                    title: "Combined Police / SDO / Fire Permit Pack",
                    subtitle: `${state.venueName} · 10:00 PM Stop`,
                    eventTitle: state.eventTitle,
                    generatedBy: "Permits & Legal Officer",
                    sections: [
                      {
                        heading: "Permits & Safety Approvals",
                        rows: state.nocPermits.map((p) => ({
                          label: p.authority,
                          value: `${p.status.toUpperCase()} · ${p.curfewRule}`,
                        })),
                      },
                      {
                        heading: "GST Number Check (Event Code 999652)",
                        rows: [
                          { label: "Organizer GST Number", value: state.nocGstinInput },
                          { label: "Result", value: gstCheck.reason },
                        ],
                      },
                    ],
                  })
                }
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Download Permit PDF</span>
              </HostButton>
            }
          />

          <div className="space-y-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4">
            <FieldGroup
              htmlFor={`${formId}-noc-gstin`}
              label="Event Organizer GST Number (15 characters)"
              hint={gstCheck.valid ? gstCheck.reason : undefined}
              error={!gstCheck.valid ? gstCheck.reason : undefined}
            >
              <input
                id={`${formId}-noc-gstin`}
                type="text"
                maxLength={15}
                value={state.nocGstinInput}
                onChange={(e) => updateNocGstin(e.target.value.toUpperCase())}
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
              />
            </FieldGroup>
            <div className="flex flex-wrap gap-2">
              <HostStatusBadge tone={gstCheck.valid ? "mint" : "crimson"}>
                {gstCheck.valid ? `Valid GST · ${gstCheck.stateName}` : "Invalid GST Number"}
              </HostStatusBadge>
              <HostStatusBadge tone="neutral">
                Music Must Stop: 10:00 PM IST
              </HostStatusBadge>
            </div>
          </div>
        </SectionCard>
      )}

      {activeTab === "inspections" && (
        <SectionCard>
          <CardHeaderRow
            title="Magistrate / Fire Inspection Log"
            subtitle="Logging a finding automatically creates a corrective task inside the target department."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => setInspectionOpen(true)}
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>Log Inspection Finding</span>
              </HostButton>
            }
          />
          <div className="space-y-2.5">
            {state.nocInspections.map((ins) => (
              <div
                key={ins.id}
                className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <HostStatusBadge
                      tone={ins.severity === "major" ? "crimson" : "amber"}
                    >
                      {ins.severity.toUpperCase()}
                    </HostStatusBadge>
                    <span className="text-xs font-semibold">
                      {ins.inspectorAuthority}
                    </span>
                  </div>
                  <code className="text-[11px] text-[var(--host-text-muted)]">
                    Routed -&gt; {ins.linkedTaskDept} · {ins.loggedAt}
                  </code>
                </div>
                <p className="mt-1 text-sm text-[var(--host-text-primary)]">
                  {ins.finding}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={inspectionOpen}
        title="Log Inspector Corrective Action"
        onClose={() => setInspectionOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!insFinding.trim()) return;
            logNocInspectionFinding(
              insAuthority.trim() || "District Officer",
              insFinding.trim(),
              insSeverity,
              insDept,
            );
            setInsFinding("");
            setInspectionOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-ins-auth`} label="Inspecting Authority">
            <input
              id={`${formId}-ins-auth`}
              type="text"
              value={insAuthority}
              onChange={(e) => setInsAuthority(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-ins-sev`} label="Severity">
              <HostSelect
                id={`${formId}-ins-sev`}
                value={insSeverity}
                onChange={(v) => setInsSeverity(v as "minor" | "major")}
                options={[
                  { value: "minor", label: "Minor Fix" },
                  { value: "major", label: "Major Compliance Hold" },
                ]}
              />
            </FieldGroup>
            <FieldGroup htmlFor={`${formId}-ins-dept`} label="Route Task To Department">
              <HostSelect
                id={`${formId}-ins-dept`}
                value={insDept}
                onChange={(v) => setInsDept(v as CanonicalDepartmentSlug)}
                options={[
                  { value: "security", label: "Security" },
                  { value: "stage", label: "Stage" },
                  { value: "tech", label: "Tech" },
                  { value: "sanitation-post-event", label: "Sanitation" },
                  { value: "gate-scanners", label: "Gate Scanners" },
                ]}
              />
            </FieldGroup>
          </div>
          <FieldGroup htmlFor={`${formId}-ins-find`} label="Finding & Required Fix">
            <textarea
              id={`${formId}-ins-find`}
              rows={3}
              value={insFinding}
              onChange={(e) => setInsFinding(e.target.value)}
              className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setInspectionOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Save &amp; Create Dept Task
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function TicketingPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const { state, issueBoxOfficeSale, resolveTicketingDispute } = usePortalStore();

  const [selectedTierId, setSelectedTierId] = useState(
    state.ticketingTiers[0]?.id ?? "",
  );
  const [qty, setQty] = useState(1);
  const [saleMode, setSaleMode] = useState<"upi" | "cash">("upi");
  const [walkupQrUrl, setWalkupQrUrl] = useState<string>("");
  const [walkupFeedback, setWalkupFeedback] = useState<string | null>(null);
  const [walkupError, setWalkupError] = useState<string | null>(null);

  const [orderSearch, setOrderSearch] = useState("");
  const [matchedOrderIds, setMatchedOrderIds] = useState<string[] | null>(null);
  const formId = useId();

  const totalSold = state.ticketingTiers.reduce((acc, t) => acc + t.sold, 0);
  const totalCap = state.ticketingTiers.reduce((acc, t) => acc + t.capacity, 0);
  const utilizationPct = totalCap > 0 ? Math.round((totalSold / totalCap) * 100) : 0;

  useEffect(() => {
    let active = true;
    async function refreshQr() {
      const tier = state.ticketingTiers.find((t) => t.id === selectedTierId);
      if (!tier) return;
      const totp = generateRotatingTotp(`WALKUP:${tier.id}`, "JBSWY3DPEHPK3PXP", 15);
      const uri =
        saleMode === "upi"
          ? buildUpiUri({
              pa: "sasaramutsav@okicici",
              pn: state.eventTitle,
              am: tier.priceInr * qty,
              tn: `${tier.name} x${qty} TOTP ${totp.code}`,
              tr: `WK-${Date.now()}`,
            })
          : totp.uri;
      const url = await generateQrDataUrl(uri);
      if (active) setWalkupQrUrl(url);
    }
    void refreshQr();
    return () => {
      active = false;
    };
  }, [qty, saleMode, selectedTierId, state.eventTitle, state.ticketingTiers]);

  useEffect(() => {
    let active = true;
    async function searchOrders() {
      if (!orderSearch.trim()) {
        setMatchedOrderIds(null);
        return;
      }
      const db = await buildOramaIndex(
        state.ticketingOrders.map((o) => ({
          id: o.id,
          orderCode: o.orderCode,
          buyerPhoneMasked: o.buyerPhoneMasked,
          status: o.status,
        })),
        { id: "string", orderCode: "string", buyerPhoneMasked: "string", status: "string" },
      );
      const hits = await queryOramaIndex<{ id: string }>(db, orderSearch, 20);
      if (active) setMatchedOrderIds(hits.map((h) => h.id));
    }
    void searchOrders();
    return () => {
      active = false;
    };
  }, [orderSearch, state.ticketingOrders]);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="ticketing" role={role} />;
  }

  const visibleOrders = state.ticketingOrders.filter((o) =>
    matchedOrderIds === null ? true : matchedOrderIds.includes(o.id),
  );

  return (
    <div className="space-y-4">
      {utilizationPct >= 80 ? (
        <SectionCard className="border-[var(--host-amber-border)] bg-[var(--host-amber-soft)]">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--host-amber)]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              NOC Venue Utilization Watch: Ground at {utilizationPct}% of permitted capacity (
              {totalSold} / {totalCap} issued).
            </span>
          </div>
        </SectionCard>
      ) : null}

      <KpiStrip
        items={[
          {
            label: "Tickets Issued",
            value: `${totalSold}/${totalCap}`,
            caption: `${utilizationPct}% NOC ceiling`,
            tone: utilizationPct >= 80 ? "amber" : "mint",
          },
          {
            label: "Cash in Drawer",
            value: formatInr(state.ticketingCashFloatInr),
            caption: `Cash limit ${formatInr(state.ticketingCashFloatCapInr)}`,
            tone:
              state.ticketingCashFloatInr >= state.ticketingCashFloatCapInr * 0.85
                ? "amber"
                : "mint",
          },
          {
            label: "Payment Checks",
            value: state.ticketingOrders.filter((o) => o.status === "upi_disputed").length,
            caption: "Needs confirmation",
            tone: "crimson",
          },
          {
            label: "Active Orders",
            value: state.ticketingOrders.length,
            caption: "Box office + digital",
            tone: "default",
          },
        ]}
      />

      {activeTab === "pulse" && (
        <SectionCard>
          <CardHeaderRow
            title="Live Tier Capacity & Walk-Up Pace"
            subtitle="Real-time inventory utilization across ticket classes."
            action={
              <CrossDeptPingButton fromDeptSlug="ticketing" label="Ask Gate Team" />
            }
          />
          <div className="space-y-3">
            {state.ticketingTiers.map((tier) => {
              const pct = Math.round((tier.sold / tier.capacity) * 100);
              return (
                <div
                  key={tier.id}
                  className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold">
                      {tier.name} · <code>{formatInr(tier.priceInr)}</code>
                    </span>
                    <code className="text-xs font-semibold text-[var(--host-mint)]">
                      {tier.sold} / {tier.capacity} ({pct}%)
                    </code>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--host-bg-card)]">
                    <div
                      className="h-full rounded-full bg-[var(--host-mint)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {activeTab === "box-office" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard className="lg:col-span-7">
            <CardHeaderRow
              title="Walk-Up Counter Issuance (Cash Cap Guard)"
              subtitle={`Cash counter hard-locks at ${formatInr(state.ticketingCashFloatCapInr)}; Dynamic UPI QR remains uncapped.`}
            />
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <FieldGroup htmlFor={`${formId}-bo-tier`} label="Ticket Tier">
                  <HostSelect
                    id={`${formId}-bo-tier`}
                    value={selectedTierId}
                    onChange={setSelectedTierId}
                    options={state.ticketingTiers.map((t) => ({
                      value: t.id,
                      label: `${t.name} (${formatInr(t.priceInr)})`,
                    }))}
                  />
                </FieldGroup>
                <FieldGroup htmlFor={`${formId}-bo-qty`} label="Qty">
                  <HostSelect
                    id={`${formId}-bo-qty`}
                    value={String(qty)}
                    onChange={(v) => setQty(Number(v))}
                    options={[
                      { value: "1", label: "1 Ticket" },
                      { value: "2", label: "2 Tickets" },
                      { value: "4", label: "4 Squad" },
                    ]}
                  />
                </FieldGroup>
                <FieldGroup htmlFor={`${formId}-bo-mode`} label="Settlement Mode">
                  <HostSelect
                    id={`${formId}-bo-mode`}
                    value={saleMode}
                    onChange={(v) => setSaleMode(v as "upi" | "cash")}
                    options={[
                      { value: "upi", label: "Dynamic UPI QR" },
                      { value: "cash", label: "Cash Float" },
                    ]}
                  />
                </FieldGroup>
              </div>

              {walkupError ? (
                <p className="rounded-xl border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-3 py-2 text-xs font-semibold text-[var(--host-crimson-text)]">
                  {walkupError}
                </p>
              ) : null}
              {walkupFeedback ? (
                <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 py-2 text-xs font-semibold text-[var(--host-mint)]">
                  {walkupFeedback}
                </p>
              ) : null}

              <HostButton
                variant="primary"
                className="min-h-[48px] w-full"
                onClick={() => {
                  const res = issueBoxOfficeSale(selectedTierId, qty, saleMode);
                  if (!res.ok) {
                    setWalkupError(res.error ?? "Sale rejected");
                    setWalkupFeedback(null);
                  } else {
                    setWalkupError(null);
                    setWalkupFeedback(
                      `Issued ${qty} pass(es) via ${saleMode.toUpperCase()} and synced offline inventory.`,
                    );
                  }
                }}
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Issue Walk-Up Pass ({saleMode.toUpperCase()})</span>
              </HostButton>
            </div>
          </SectionCard>

          <SectionCard className="lg:col-span-5">
            <CardHeaderRow
              title={saleMode === "upi" ? "Scan to Pay (UPI QR)" : "Live Pass QR Code"}
              subtitle="Updates automatically, even without internet."
            />
            <div className="flex flex-col items-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 text-center">
              {walkupQrUrl ? (
                <img
                  src={walkupQrUrl}
                  alt="Counter walk-up QR code"
                  width={185}
                  height={185}
                  className="h-44 w-44 rounded-xl border border-[var(--host-border-card)] bg-white p-2"
                />
              ) : null}
            </div>
          </SectionCard>
        </div>
      )}

      {activeTab === "orders" && (
        <SectionCard>
          <CardHeaderRow
            title="Order Lookup & UPI Dispute Resolution"
            subtitle="Search offline by Order Code, masked phone, or disputed status."
          />
          <div className="mb-3">
            <label htmlFor={`${formId}-ord-q`} className="sr-only">
              Search orders
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--host-text-muted)]"
                aria-hidden="true"
              />
              <input
                id={`${formId}-ord-q`}
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search ORD-8829 or phone..."
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {visibleOrders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-xs font-bold text-[var(--host-text-primary)]">
                      {ord.orderCode}
                    </code>
                    <HostStatusBadge
                      tone={ord.status === "paid" ? "mint" : "crimson"}
                    >
                      {ord.status}
                    </HostStatusBadge>
                    <code className="text-xs text-[var(--host-mint)]">
                      {formatInr(ord.amountInr)}
                    </code>
                  </div>
                  <p className="mt-1 text-xs text-[var(--host-text-secondary)]">
                    {ord.tierName} x{ord.qty} · {ord.buyerPhoneMasked} · Mode:{" "}
                    {ord.mode.toUpperCase()}
                  </p>
                </div>

                {ord.status === "upi_disputed" ? (
                  <HostButton
                    variant="primary"
                    className="min-h-[44px]"
                    onClick={() => resolveTicketingDispute(ord.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Confirm UPI UTR</span>
                  </HostButton>
                ) : (
                  <HostStatusBadge tone="mint">Reconciled</HostStatusBadge>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
