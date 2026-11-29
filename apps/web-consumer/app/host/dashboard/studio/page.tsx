"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import imageCompression from "browser-image-compression";
import type { UpdateEventDetailsInput } from "@tick8s/types";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  ImagePlus,
  Images,
  Mic2,
  PanelRightClose,
  PanelRightOpen,
  Save,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import "@/components/quick-create/quick-create.css";
import { Iphone15Pro } from "@/components/quick-create/iphone-15-pro";
import {
  LiveEventPass,
  type LiveEventPassStudioContext,
} from "@/components/quick-create/live-event-pass";
import { PosterCropperModal } from "@/components/quick-create/poster-cropper-modal";
import {
  DEFAULT_QUICK_CREATE_POSTER,
  EVENT_CATEGORIES,
  QUICK_CREATE_GALLERY_IMAGES,
  type QuickEventFormData,
} from "@/components/quick-create/types";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import { viewV } from "@/components/host-dashboard/host-motion";
import {
  ArtistsLineupTab,
  isoToDateAndTime12h,
  PoliciesTermsTab,
  VenueScheduleTab,
} from "@/components/host-dashboard/event-details-sections";
import {
  fetchOrganizerEventDetails,
  updateOrganizerEventDetails,
} from "@/lib/host-dashboard-api";
import { uploadImageToCloudinary } from "@/lib/api";
import { useClerkSession } from "@/lib/clerk-session-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type StudioTab = "basics" | "schedule" | "artists" | "policies";

const LANGUAGE_PRESETS = ["Hindi", "Bhojpuri", "English", "Maithili", "Punjabi"];
const STUDIO_CATEGORIES = Array.from(
  new Set([
    "Music & Concerts",
    "Comedy",
    "Campus Fest",
    "Cultural & Folk",
    "Sports",
    "Workshops",
    ...EVENT_CATEGORIES,
  ]),
);

const STATUS_OPTIONS: {
  value: UpdateEventDetailsInput["status"];
  label: string;
}[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "live", label: "Sales Live" },
  { value: "doors_open", label: "Doors Open" },
  { value: "draft", label: "Draft (Hidden)" },
];

const AGE_OPTIONS = [
  { value: "All Ages", label: "All Ages Allowed" },
  { value: "16+", label: "16+ Recommended" },
  { value: "18+", label: "18+ Only (ID Check)" },
  { value: "21+", label: "21+ Only" },
];

function buildInitialForm(
  activeEvent: ReturnType<typeof useHostDashboard>["activeEvent"],
): UpdateEventDetailsInput {
  return {
    title: activeEvent?.title ?? "Genesis Fest '26",
    description: activeEvent?.description ?? "",
    category: activeEvent?.category ?? "Music & Concerts",
    status:
      activeEvent?.status === "live" ||
      activeEvent?.status === "doors_open" ||
      activeEvent?.status === "draft"
        ? activeEvent.status
        : "upcoming",
    district: activeEvent?.district ?? "Sasaram",
    state: activeEvent?.state ?? "Bihar",
    venueName: activeEvent?.venueName ?? "Sasaram Stadium Ground",
    venueAddress: activeEvent?.venueAddress ?? "",
    googleMapsUrl: null,
    doorsOpenAt:
      activeEvent?.doorsOpenAt ??
      activeEvent?.startsAt ??
      "2026-12-19T16:00:00+05:30",
    startsAt: activeEvent?.startsAt ?? "2026-12-19T17:00:00+05:30",
    endsAt: activeEvent?.endsAt ?? "2026-12-19T23:30:00+05:30",
    posterUrl: activeEvent?.posterUrl ?? DEFAULT_QUICK_CREATE_POSTER,
    heroUrl:
      activeEvent?.heroUrl ??
      activeEvent?.posterUrl ??
      DEFAULT_QUICK_CREATE_POSTER,
    offerLabel: null,
    ageRestriction: "All Ages",
    languages: ["Hindi", "English"],
    performers: ["Aarav Collective", "DJ Riya Rao"],
    performerProfiles: [],
    tags: [],
    faqs: [],
    termsAndConditions: "",
    gateRules: [
      "Carry a valid Govt or College photo ID matching the ticket holder name.",
      "Outside alcohol and sharp objects are not permitted inside the venue.",
    ],
    facilities: [
      { title: "Food & Beverages Zone", note: "UPI and cash accepted" },
    ],
    galleryUrls: [...QUICK_CREATE_GALLERY_IMAGES],
    highlightNotes: [],
    scheduleSteps: [],
  };
}

export default function EventDetailsPage() {
  const { activeEvent, workspaces, activeWorkspaceId, dataSource, refresh } =
    useHostDashboard();
  const session = useClerkSession();

  const [tab, setTab] = useState<StudioTab>("basics");
  const [form, setForm] = useState<UpdateEventDetailsInput>(() =>
    buildInitialForm(activeEvent),
  );
  const [justCreatedSlug, setJustCreatedSlug] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [showDesktopPreview, setShowDesktopPreview] = useState(true);
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState(false);
  const [previewScrollTop, setPreviewScrollTop] = useState(0);
  const [phoneScale, setPhoneScale] = useState(1);

  const previewAsideRef = useRef<HTMLElement | null>(null);

  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropTarget, setCropTarget] = useState<"poster" | "hero">("poster");
  const [selectedRawImage, setSelectedRawImage] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [compressionNote, setCompressionNote] = useState<string | null>(null);

  const [galleryDragging, setGalleryDragging] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [ageOpen, setAgeOpen] = useState(false);

  const posterFileRef = useRef<HTMLInputElement | null>(null);
  const heroFileRef = useRef<HTMLInputElement | null>(null);
  const galleryFileRef = useRef<HTMLInputElement | null>(null);
  const categoryBoxRef = useRef<HTMLDivElement | null>(null);
  const statusBoxRef = useRef<HTMLDivElement | null>(null);
  const ageBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (categoryBoxRef.current && !categoryBoxRef.current.contains(target)) {
        setCategoryOpen(false);
      }
      if (statusBoxRef.current && !statusBoxRef.current.contains(target)) {
        setStatusOpen(false);
      }
      if (ageBoxRef.current && !ageBoxRef.current.contains(target)) {
        setAgeOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCategoryOpen(false);
        setStatusOpen(false);
        setAgeOpen(false);
        setIsMobilePreviewOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const el = previewAsideRef.current;
    if (!el || !showDesktopPreview) return;

    const STUDIO_PHONE_W = 344;
    const STUDIO_PHONE_H = 698;
    const VERTICAL_ALLOWANCE = 18;
    const HORIZONTAL_MARGIN = 8;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      if (rect.height <= 0 || rect.width <= 0) return;
      const byHeight = (rect.height - VERTICAL_ALLOWANCE) / STUDIO_PHONE_H;
      const byWidth = (rect.width - HORIZONTAL_MARGIN) / STUDIO_PHONE_W;
      const next = Math.min(1.24, Math.max(0.55, Math.min(byHeight, byWidth)));
      setPhoneScale(Math.round(next * 1000) / 1000);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showDesktopPreview]);

  useEffect(() => {
    return () => {
      if (selectedRawImage) URL.revokeObjectURL(selectedRawImage);
    };
  }, [selectedRawImage]);

  // Detect onboarding query flag from Quick Create (?created=1&slug=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("created") === "1") {
      setJustCreatedSlug(params.get("slug") || activeEvent?.slug || null);
    }
  }, [activeEvent?.slug]);

  // Load persisted details whenever activeEvent changes
  useEffect(() => {
    let cancelled = false;
    async function loadDetails() {
      if (!activeEvent) return;
      const base = buildInitialForm(activeEvent);

      if (dataSource === "live" && session.isSignedIn) {
        try {
          const token = await session.getToken();
          if (token) {
            const dto = await fetchOrganizerEventDetails(token, activeEvent.id);
            if (!cancelled) {
              setForm({
                title: dto.title,
                description: dto.description,
                category: dto.category,
                status:
                  dto.status === "live" ||
                  dto.status === "doors_open" ||
                  dto.status === "draft"
                    ? dto.status
                    : "upcoming",
                district: dto.district,
                state: dto.state,
                venueName: dto.venueName,
                venueAddress: dto.venueAddress,
                googleMapsUrl: dto.googleMapsUrl ?? null,
                doorsOpenAt: dto.doorsOpenAt ?? dto.startsAt,
                startsAt: dto.startsAt,
                endsAt: dto.endsAt,
                posterUrl: dto.posterUrl,
                heroUrl: dto.heroUrl,
                offerLabel: dto.offerLabel,
                ageRestriction: dto.ageRestriction || "All Ages",
                languages: dto.languages,
                performers: dto.performers,
                performerProfiles: dto.performerProfiles ?? [],
                tags: dto.tags,
                faqs: dto.faqs,
                termsAndConditions: dto.termsAndConditions,
                gateRules: dto.gateRules,
                facilities: dto.facilities,
                galleryUrls: dto.galleryUrls,
                highlightNotes: dto.highlightNotes,
                scheduleSteps: dto.scheduleSteps,
              });
              setDirty(false);
              return;
            }
          }
        } catch {
          // Fallback cleanly to activeEvent snapshot
        }
      }

      if (typeof window !== "undefined") {
        try {
          const cached = window.sessionStorage.getItem(
            `tick8s:host-demo-details:${activeEvent.id}`,
          );
          if (cached) {
            setForm(JSON.parse(cached) as UpdateEventDetailsInput);
            setDirty(false);
            return;
          }
        } catch {
          // Ignore malformed cache
        }
      }

      if (!cancelled) {
        setForm(base);
        setDirty(false);
      }
    }

    void loadDetails();
    return () => {
      cancelled = true;
    };
  }, [activeEvent?.id, dataSource, session]);

  const patchForm = (patch: Partial<UpdateEventDetailsInput>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setDirty(true);
    setSaveMessage(null);
  };

  const handleSelectCropFile = (
    target: "poster" | "hero",
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (selectedRawImage) URL.revokeObjectURL(selectedRawImage);
    const url = URL.createObjectURL(file);
    setCropTarget(target);
    setSelectedRawImage(url);
    setCropperOpen(true);
    e.target.value = "";
  };

  const handleCropComplete = async (croppedDataUrl: string, blob: Blob) => {
    const target = cropTarget;
    patchForm(
      target === "poster"
        ? { posterUrl: croppedDataUrl }
        : { heroUrl: croppedDataUrl },
    );

    const kb = Math.round(blob.size / 1024);
    const dims = target === "hero" ? "1600×900" : "900×1200";

    if (dataSource === "live" && session.isSignedIn) {
      setUploadingMedia(true);
      setCompressionNote(`Uploading ${dims} WebP (${kb} KB)...`);
      try {
        const token = await session.getToken();
        if (token) {
          const uploadedUrl = await uploadImageToCloudinary(
            blob,
            token,
            "events",
          );
          patchForm(
            target === "poster"
              ? { posterUrl: uploadedUrl }
              : { heroUrl: uploadedUrl },
          );
          setCompressionNote(
            `Uploaded ${dims} WebP (${kb} KB) to CDN`,
          );
          return;
        }
      } catch (err) {
        setSaveMessage({
          type: "err",
          text:
            err instanceof Error
              ? err.message
              : "Could not upload cropped artwork to CDN.",
        });
      } finally {
        setUploadingMedia(false);
      }
    }

    setCompressionNote(
      `Browser-cropped ${dims} WebP (${kb} KB · Zero server transcoding cost)`,
    );
  };

  const processGalleryFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/"),
    );
    if (files.length === 0) return;

    const addedUrls: string[] = [];
    let totalOrigKb = 0;
    let totalNextKb = 0;

    setUploadingMedia(true);
    try {
      const token =
        dataSource === "live" && session.isSignedIn
          ? await session.getToken()
          : null;

      for (const file of files) {
        totalOrigKb += Math.round(file.size / 1024);
        try {
          const compressed = await imageCompression(file, {
            maxSizeMB: 0.6,
            maxWidthOrHeight: 1400,
            useWebWorker: true,
          });
          totalNextKb += Math.round(compressed.size / 1024);

          if (token) {
            const uploadedUrl = await uploadImageToCloudinary(
              compressed,
              token,
              "events",
            );
            addedUrls.push(uploadedUrl);
          } else {
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                typeof reader.result === "string"
                  ? resolve(reader.result)
                  : reject(new Error("Invalid image"));
              reader.onerror = () => reject(new Error("Read failed"));
              reader.readAsDataURL(compressed);
            });
            addedUrls.push(dataUrl);
          }
        } catch {
          addedUrls.push(URL.createObjectURL(file));
        }
      }

      if (addedUrls.length > 0) {
        patchForm({ galleryUrls: [...form.galleryUrls, ...addedUrls] });
        setCompressionNote(
          addedUrls.length === 1
            ? `Added gallery photo (${totalOrigKb} KB → ${totalNextKb} KB)`
            : `Added ${addedUrls.length} gallery photos (${totalOrigKb} KB → ${totalNextKb} KB)`,
        );
      }
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleUploadGalleryPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files && e.target.files.length > 0) {
      await processGalleryFiles(e.target.files);
    }
    e.target.value = "";
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeEvent || uploadingMedia) return;
    setSaving(true);
    setSaveMessage(null);

    try {
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (!token) throw new Error("Sign in expired. Please sign in again.");
        await updateOrganizerEventDetails(token, activeEvent.id, form);
        await refresh();
        setSaveMessage({
          type: "ok",
          text: "Saved to database — public event page updated live.",
        });
      } else {
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(
            `tick8s:host-demo-details:${activeEvent.id}`,
            JSON.stringify(form),
          );
        }
        setSaveMessage({
          type: "ok",
          text: "Saved in interactive preview mode. Switch to Live to persist to database.",
        });
      }
      setDirty(false);
    } catch (err) {
      setSaveMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  const publicSlug =
    justCreatedSlug || activeEvent?.slug || "genesis-fest-rohtas-after-dark";
  const publicShareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/events/${publicSlug}`
      : `https://tick8s.in/events/${publicSlug}`;

  const toggleLanguage = (lang: string) => {
    const exists = form.languages.includes(lang);
    patchForm({
      languages: exists
        ? form.languages.filter((l) => l !== lang)
        : [...form.languages, lang],
    });
  };

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0],
    [workspaces, activeWorkspaceId],
  );

  const doorsParts = useMemo(
    () => isoToDateAndTime12h(form.doorsOpenAt ?? form.startsAt, "04:00 PM"),
    [form.doorsOpenAt, form.startsAt],
  );
  const startParts = useMemo(
    () => isoToDateAndTime12h(form.startsAt, "05:00 PM"),
    [form.startsAt],
  );
  const endParts = useMemo(
    () => isoToDateAndTime12h(form.endsAt, "11:00 PM"),
    [form.endsAt],
  );

  const minTierPrice = useMemo(() => {
    if (!activeEvent?.tiers?.length) return 399;
    return Math.min(...activeEvent.tiers.map((t) => t.priceInr));
  }, [activeEvent?.tiers]);

  const previewQuickData = useMemo<QuickEventFormData>(
    () => ({
      posterUrl: form.posterUrl || form.heroUrl || null,
      posterBlob: null,
      title: form.title,
      description: form.description,
      category: form.category,
      city: form.district,
      venueName: form.venueName,
      venueAddress: form.venueAddress,
      showFormat: "single",
      startDate: startParts.dateIso,
      startTime: startParts.time12h,
      endDate: endParts.dateIso,
      endTime: endParts.time12h,
      ticketPrice: minTierPrice,
      ticketCapacity: activeEvent?.totalCapacity ?? 100,
      organizerName: activeWorkspace?.name ?? "Tick8's Partner",
    }),
    [
      form.posterUrl,
      form.heroUrl,
      form.title,
      form.description,
      form.category,
      form.district,
      form.venueName,
      form.venueAddress,
      startParts.dateIso,
      startParts.time12h,
      endParts.dateIso,
      endParts.time12h,
      minTierPrice,
      activeEvent?.totalCapacity,
      activeWorkspace?.name,
    ],
  );

  const previewStudioContext = useMemo<LiveEventPassStudioContext>(
    () => ({
      status: form.status,
      state: form.state,
      doorsOpenTime: form.doorsOpenAt ? doorsParts.time12h : null,
      offerLabel: form.offerLabel,
      ageRestriction: form.ageRestriction,
      languages: form.languages,
      performers: form.performers,
      galleryUrls: form.galleryUrls,
      highlightNotes: form.highlightNotes,
      scheduleSteps: form.scheduleSteps,
      facilities: form.facilities,
      gateRules: form.gateRules,
      faqs: form.faqs,
      termsAndConditions: form.termsAndConditions,
      organizerLocation: `${form.district}, ${form.state}`,
      organizerEventCount: activeWorkspace?.activeEventsCount ?? 1,
    }),
    [
      form.status,
      form.state,
      form.doorsOpenAt,
      doorsParts.time12h,
      form.offerLabel,
      form.ageRestriction,
      form.languages,
      form.performers,
      form.galleryUrls,
      form.highlightNotes,
      form.scheduleSteps,
      form.facilities,
      form.gateRules,
      form.faqs,
      form.termsAndConditions,
      form.district,
      activeWorkspace?.activeEventsCount,
    ],
  );

  const activeStatusLabel =
    STATUS_OPTIONS.find((s) => s.value === form.status)?.label ?? "Upcoming";
  const activeAgeLabel =
    AGE_OPTIONS.find((a) => a.value === form.ageRestriction)?.label ??
    form.ageRestriction;

  const scheduleCount = form.scheduleSteps.length;
  const artistsCount = form.performers.length;
  const policiesCount = form.faqs.length + form.gateRules.length;

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 flex flex-col gap-3 lg:gap-2 max-w-[1440px] w-full mx-auto lg:h-full lg:min-h-0 lg:overflow-hidden lg:-my-1"
    >
      {/* Compact Studio Header + Primary Actions */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <div className="min-w-0">
          <h1
            id="host-h-studio"
            className="font-display text-[22px] sm:text-[26px] font-bold leading-tight tracking-[-0.03em] text-[var(--host-text-primary)]"
          >
            Event Studio
          </h1>
          <p className="mt-0.5 text-[12.5px] sm:text-[13px] text-[var(--host-text-muted)]">
            Edit banners, lineup, venue schedule, and gate rules with live mobile preview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dirty && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--qc-amber-border)] bg-[var(--qc-amber-soft)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--qc-amber)]">
              Unsaved edits
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowDesktopPreview((prev) => !prev)}
            className="qc-preview-toggle-btn hidden lg:inline-flex"
          >
            {showDesktopPreview ? (
              <>
                <PanelRightClose
                  size={16}
                  className="qc-preview-toggle-icon"
                  aria-hidden="true"
                />
                <span>Hide preview</span>
              </>
            ) : (
              <>
                <PanelRightOpen
                  size={16}
                  className="qc-preview-toggle-icon"
                  aria-hidden="true"
                />
                <span>Preview</span>
              </>
            )}
          </button>

          <Button
            type="button"
            variant="secondary"
            size="default"
            className="lg:hidden"
            onClick={() => setIsMobilePreviewOpen(true)}
          >
            <Eye size={14} className="text-[var(--qc-accent)]" />
            <span>Preview</span>
          </Button>

          <Button
            variant="secondary"
            size="default"
            render={<Link href={`/events/${publicSlug}`} />}
          >
            <span>Public Page</span>
            <ExternalLink size={12} />
          </Button>

          <Button
            type="button"
            variant="default"
            size="default"
            disabled={saving || uploadingMedia}
            loading={saving}
            onClick={() => void handleSave()}
          >
            <Save size={14} />
            <span>{saving ? "Saving..." : "Save Event Details"}</span>
          </Button>
        </div>
      </div>
      {/* Hidden File Inputs for Cropper & Gallery */}
      <input
        ref={posterFileRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={(e) => handleSelectCropFile("poster", e)}
      />
      <input
        ref={heroFileRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={(e) => handleSelectCropFile("hero", e)}
      />
      <input
        ref={galleryFileRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        multiple
        className="hidden"
        onChange={(e) => void handleUploadGalleryPhoto(e)}
      />

      {selectedRawImage && (
        <PosterCropperModal
          isOpen={cropperOpen}
          imageSrc={selectedRawImage}
          aspectRatio={cropTarget === "hero" ? "16:9" : "3:4"}
          title={
            cropTarget === "hero"
              ? "Position wide event banner"
              : "Position your cover"
          }
          onClose={() => setCropperOpen(false)}
          onCropComplete={(dataUrl, blob) =>
            void handleCropComplete(dataUrl, blob)
          }
        />
      )}

      {/* Quick-Create Arrival Banner */}
      {justCreatedSlug && (
        <section className="rounded-2xl border border-[var(--qc-accent-border)] bg-[var(--qc-accent-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--qc-accent)]">
              <CheckCircle2 size={15} />
              <span>Event created! Now finish your complete event details</span>
            </div>
            <p className="text-[12px] text-[var(--qc-text-secondary)]">
              Add your poster &amp; hero banners, performing artists, show schedule, FAQs, gate rules &amp; terms below.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(publicShareUrl);
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 1800);
              }}
            >
              <Copy size={13} />
              <span>{copiedLink ? "Link Copied" : "Copy Link"}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              render={
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${form.title}\nBook passes on Tick8's: ${publicShareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <Share2 size={13} />
              <span>WhatsApp</span>
            </Button>
            <Button
              variant="default"
              size="sm"
              render={<Link href={`/events/${publicSlug}`} />}
            >
              <span>View Public Page</span>
              <ExternalLink size={12} />
            </Button>
          </div>
        </section>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Event details sections"
          className="inline-flex flex-wrap gap-0.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-1 text-[12.5px]"
        >
          {(
            [
              { id: "basics", label: "Basics & Banners", icon: Sparkles, count: null },
              {
                id: "schedule",
                label: "Venue & Schedule",
                icon: CalendarClock,
                count: scheduleCount > 0 ? scheduleCount : null,
              },
              {
                id: "artists",
                label: "Artists & Lineup",
                icon: Mic2,
                count: artistsCount > 0 ? artistsCount : null,
              },
              {
                id: "policies",
                label: "FAQs, Rules & Terms",
                icon: ShieldCheck,
                count: policiesCount > 0 ? policiesCount : null,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 font-semibold transition-colors",
                  active
                    ? "text-[var(--host-mint-ink)]"
                    : "text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="studio-tab-pill"
                    className="host-fy-primary absolute inset-0 rounded-full"
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                  />
                )}
                <Icon
                  size={14}
                  className="relative"
                />
                <span className="relative">{item.label}</span>
                {item.count !== null && (
                  <span
                    className={cn(
                      "relative rounded-full px-1.5 py-0.2 font-mono text-[10.5px] host-tabular",
                      active
                        ? "bg-[var(--qc-accent-soft)] text-[var(--qc-accent)]"
                        : "bg-[var(--qc-surface-inset)] text-[var(--qc-text-muted)]",
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {saveMessage && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px]",
            saveMessage.type === "ok"
              ? "border-[var(--qc-accent-border)] bg-[var(--qc-accent-soft)] text-[var(--qc-accent)]"
              : "border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)]",
          )}
          role={saveMessage.type === "err" ? "alert" : "status"}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{saveMessage.text}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss notice"
            onClick={() => setSaveMessage(null)}
            className="opacity-70 hover:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Split: Independently Scrollable Section Editor + Fixed Full-Fit iPhone 15 Pro Preview */}
      <div
        className={cn(
          "grid grid-cols-1 gap-5 lg:flex-1 lg:min-h-0 lg:items-stretch",
          showDesktopPreview
            ? "lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_435px]"
            : "lg:grid-cols-1",
        )}
      >
        <div className="space-y-5 min-w-0 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:pr-2 pb-4">
          {tab === "basics" && (
            <div className="space-y-5">
              {/* Quick Create Proportioned Two-Column Workspace: Left Media Posters | Right Stacked Details */}
              <div className="grid grid-cols-1 md:grid-cols-[248px_minmax(0,1fr)] gap-6 items-start">
                {/* LEFT: 3:4 Card Poster Dropzone + 16:9 Wide Hero Banner */}
                <div className="space-y-3.5">
                  <div>
                    <span className="qc-section-label mb-2">
                      <ImagePlus
                        size={15}
                        className="qc-section-label-icon"
                        aria-hidden="true"
                      />
                      <span>
                        Card Poster <span className="qc-label-req">*</span>
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => posterFileRef.current?.click()}
                      className={cn(
                        "qc-poster-dropzone",
                        form.posterUrl && "qc-poster-dropzone--filled",
                      )}
                    >
                      {form.posterUrl ? (
                        <>
                          <img
                            src={form.posterUrl}
                            alt="Event card poster"
                            className="qc-poster-img"
                          />
                          <div className="qc-poster-change-dock">
                            <span className="qc-poster-upload-pill">
                              <ImagePlus size={15} aria-hidden="true" />
                              <span>Change</span>
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <img
                            src={DEFAULT_QUICK_CREATE_POSTER}
                            alt=""
                            aria-hidden="true"
                            className="qc-poster-ambient-bg"
                          />
                          <div
                            className="qc-poster-ambient-scrim"
                            aria-hidden="true"
                          />
                          <div className="qc-poster-center-cta">
                            <span className="qc-poster-upload-pill">
                              <ImagePlus size={16} aria-hidden="true" />
                              <span>Upload</span>
                            </span>
                            <span className="qc-poster-formats-tag">
                              900×1200 WebP · 3:4
                            </span>
                          </div>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Secondary 16:9 Wide Hero Banner Dropzone */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[12px] font-semibold text-[var(--qc-text-secondary)]">
                        Wide Hero Banner (16:9)
                      </span>
                      <span className="font-mono text-[10.5px] text-[var(--qc-text-muted)]">
                        Desktop
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => heroFileRef.current?.click()}
                      className={cn(
                        "qc-poster-dropzone",
                        form.heroUrl && "qc-poster-dropzone--filled",
                      )}
                      style={{ aspectRatio: "16 / 9" }}
                    >
                      {form.heroUrl ? (
                        <>
                          <img
                            src={form.heroUrl}
                            alt="Wide event hero banner"
                            className="qc-poster-img"
                          />
                          <div className="qc-poster-change-dock">
                            <span className="qc-poster-upload-pill text-[12px] py-1.5 px-3 min-h-[32px]">
                              <ImagePlus size={13} aria-hidden="true" />
                              <span>Change 16:9</span>
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <img
                            src={DEFAULT_QUICK_CREATE_POSTER}
                            alt=""
                            aria-hidden="true"
                            className="qc-poster-ambient-bg"
                          />
                          <div
                            className="qc-poster-ambient-scrim"
                            aria-hidden="true"
                          />
                          <div className="qc-poster-center-cta">
                            <span className="qc-poster-upload-pill text-[12px] py-1.5 px-3 min-h-[34px]">
                              <ImagePlus size={14} aria-hidden="true" />
                              <span>Upload 16:9 Banner</span>
                            </span>
                          </div>
                        </>
                      )}
                    </button>
                  </div>

                  {compressionNote && (
                    <p className="rounded-xl border border-[var(--qc-accent-border)] bg-[var(--qc-accent-soft)] px-3 py-2 font-mono text-[11px] leading-snug text-[var(--qc-accent)]">
                      {compressionNote}
                    </p>
                  )}
                </div>

                {/* RIGHT: Stacked Quick-Create Style Form Controls */}
                <div className="qc-details-stack min-w-0">
                  {/* 1. Hero Title Input */}
                  <div className="qc-field-group">
                    <label htmlFor="studio-title" className="qc-section-label mb-1.5">
                      <Sparkles
                        size={15}
                        className="qc-section-label-icon"
                        aria-hidden="true"
                      />
                      <span>
                        Event Name <span className="qc-label-req">*</span>
                      </span>
                    </label>
                    <input
                      id="studio-title"
                      required
                      type="text"
                      value={form.title}
                      onChange={(e) => patchForm({ title: e.target.value })}
                      placeholder="Event name"
                      className="qc-input qc-input--hero-title"
                    />
                  </div>

                  {/* 2. Event Description */}
                  <div className="qc-field-group">
                    <label htmlFor="studio-desc" className="qc-section-label">
                      <FileText
                        size={16}
                        className="qc-section-label-icon"
                        aria-hidden="true"
                      />
                      <span>About the Event &amp; Experience Story</span>
                    </label>
                    <textarea
                      id="studio-desc"
                      rows={4}
                      value={form.description}
                      onChange={(e) =>
                        patchForm({ description: e.target.value })
                      }
                      placeholder="Tell attendees what to expect: stage energy, food stalls, seating vibe..."
                      className="qc-textarea"
                    />
                  </div>

                  {/* 3. Category & Listing Status Capsules */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="qc-inline-row" ref={categoryBoxRef}>
                      <span className="qc-inline-row-label qc-inline-row-label--muted">
                        <Tag
                          size={15}
                          className="qc-inline-row-icon"
                          aria-hidden="true"
                        />
                        <span>Category</span>
                      </span>

                      <div className="qc-combobox-wrap min-w-0 max-w-[190px] flex-1">
                        <button
                          type="button"
                          aria-label="Select category"
                          aria-expanded={categoryOpen}
                          aria-haspopup="listbox"
                          onClick={() => setCategoryOpen((prev) => !prev)}
                          className="qc-inline-capsule qc-inline-capsule--select"
                        >
                          <span className="qc-capsule-text">
                            {form.category}
                          </span>
                          <ChevronDown
                            size={14}
                            className="qc-inline-row-icon"
                            aria-hidden="true"
                          />
                        </button>

                        {categoryOpen && (
                          <div className="qc-combobox-dropdown qc-combobox-dropdown--right">
                            <div
                              className="qc-combobox-list"
                              role="listbox"
                              aria-label="Event categories"
                            >
                              {STUDIO_CATEGORIES.map((cat) => {
                                const selected = form.category === cat;
                                return (
                                  <button
                                    key={cat}
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    onClick={() => {
                                      patchForm({ category: cat });
                                      setCategoryOpen(false);
                                    }}
                                    className={cn(
                                      "qc-combobox-item",
                                      selected && "qc-combobox-item--selected",
                                    )}
                                  >
                                    <span>{cat}</span>
                                    {selected && (
                                      <Check size={14} aria-hidden="true" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="qc-inline-row" ref={statusBoxRef}>
                      <span className="qc-inline-row-label qc-inline-row-label--muted">
                        <Globe
                          size={15}
                          className="qc-inline-row-icon"
                          aria-hidden="true"
                        />
                        <span>Status</span>
                      </span>

                      <div className="qc-combobox-wrap min-w-0 max-w-[175px] flex-1">
                        <button
                          type="button"
                          aria-label="Select listing status"
                          aria-expanded={statusOpen}
                          aria-haspopup="listbox"
                          onClick={() => setStatusOpen((prev) => !prev)}
                          className="qc-inline-capsule qc-inline-capsule--select"
                        >
                          <span className="qc-capsule-text">
                            {activeStatusLabel}
                          </span>
                          <ChevronDown
                            size={14}
                            className="qc-inline-row-icon"
                            aria-hidden="true"
                          />
                        </button>

                        {statusOpen && (
                          <div className="qc-combobox-dropdown qc-combobox-dropdown--right">
                            <div
                              className="qc-combobox-list"
                              role="listbox"
                              aria-label="Listing status"
                            >
                              {STATUS_OPTIONS.map((opt) => {
                                const selected = form.status === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    onClick={() => {
                                      patchForm({ status: opt.value });
                                      setStatusOpen(false);
                                    }}
                                    className={cn(
                                      "qc-combobox-item",
                                      selected && "qc-combobox-item--selected",
                                    )}
                                  >
                                    <span>{opt.label}</span>
                                    {selected && (
                                      <Check size={14} aria-hidden="true" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 4. Age Restriction + Offer Ribbon */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="qc-inline-row" ref={ageBoxRef}>
                      <span className="qc-inline-row-label qc-inline-row-label--muted">
                        <Users
                          size={15}
                          className="qc-inline-row-icon"
                          aria-hidden="true"
                        />
                        <span>Age</span>
                      </span>

                      <div className="qc-combobox-wrap min-w-0 max-w-[190px] flex-1">
                        <button
                          type="button"
                          aria-label="Select age restriction"
                          aria-expanded={ageOpen}
                          aria-haspopup="listbox"
                          onClick={() => setAgeOpen((prev) => !prev)}
                          className="qc-inline-capsule qc-inline-capsule--select"
                        >
                          <span className="qc-capsule-text">
                            {activeAgeLabel}
                          </span>
                          <ChevronDown
                            size={14}
                            className="qc-inline-row-icon"
                            aria-hidden="true"
                          />
                        </button>

                        {ageOpen && (
                          <div className="qc-combobox-dropdown qc-combobox-dropdown--right">
                            <div
                              className="qc-combobox-list"
                              role="listbox"
                              aria-label="Age restriction"
                            >
                              {AGE_OPTIONS.map((opt) => {
                                const selected =
                                  form.ageRestriction === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    onClick={() => {
                                      patchForm({ ageRestriction: opt.value });
                                      setAgeOpen(false);
                                    }}
                                    className={cn(
                                      "qc-combobox-item",
                                      selected && "qc-combobox-item--selected",
                                    )}
                                  >
                                    <span>{opt.label}</span>
                                    {selected && (
                                      <Check size={14} aria-hidden="true" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="qc-inline-row">
                      <label
                        htmlFor="studio-offer"
                        className="qc-inline-row-label qc-inline-row-label--muted"
                      >
                        <Sparkles
                          size={15}
                          className="qc-inline-row-icon"
                          aria-hidden="true"
                        />
                        <span>Offer</span>
                      </label>
                      <div className="qc-inline-capsule flex-1 min-w-0">
                        <input
                          id="studio-offer"
                          value={form.offerLabel ?? ""}
                          onChange={(e) =>
                            patchForm({ offerLabel: e.target.value || null })
                          }
                          placeholder="Early Bird 20% Off"
                          className="qc-capsule-input qc-capsule-input--text"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 5. Languages Capsule Strip */}
                  <div className="qc-field-group">
                    <span className="qc-section-label">
                      <Globe
                        size={15}
                        className="qc-section-label-icon"
                        aria-hidden="true"
                      />
                      <span>Languages</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {LANGUAGE_PRESETS.map((lang) => {
                        const active = form.languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => toggleLanguage(lang)}
                            className={cn(
                              "qc-inline-capsule text-[12.5px] font-medium transition cursor-pointer",
                              active
                                ? "border-[var(--qc-accent-border)] bg-[var(--qc-accent-soft)] text-[var(--qc-accent)]"
                                : "text-[var(--qc-text-muted)] hover:text-[var(--qc-text)]",
                            )}
                          >
                            {active && <Check size={12} aria-hidden="true" />}
                            <span>{lang}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Photo Gallery (Drag & Drop or Computer Upload) */}
              <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="qc-section-label">
                      <Images
                        size={16}
                        className="text-[var(--qc-accent)]"
                        aria-hidden="true"
                      />
                      <span>Event Photo Gallery</span>
                    </span>
                    <p className="mt-0.5 text-[12px] text-[var(--qc-text-muted)]">
                      Drag and drop venue or past-edition photos, or select images from your computer.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={uploadingMedia}
                    onClick={() => galleryFileRef.current?.click()}
                  >
                    <ImagePlus size={13} />
                    <span>{uploadingMedia ? "Uploading..." : "Select Photos"}</span>
                  </Button>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (!uploadingMedia) galleryFileRef.current?.click();
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !uploadingMedia) {
                      e.preventDefault();
                      galleryFileRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!galleryDragging) setGalleryDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setGalleryDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setGalleryDragging(false);
                    if (!uploadingMedia && e.dataTransfer.files?.length) {
                      void processGalleryFiles(e.dataTransfer.files);
                    }
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors cursor-pointer",
                    galleryDragging
                      ? "border-[var(--qc-accent)] bg-[var(--qc-accent-soft)]"
                      : "border-[var(--qc-border-strong)] bg-[var(--qc-surface-inset)] hover:border-[var(--qc-accent-border)]",
                    uploadingMedia && "opacity-60 pointer-events-none",
                  )}
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--qc-border-strong)] bg-[var(--qc-surface-1)] text-[var(--qc-accent)]">
                    <ImagePlus size={18} aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[13px] font-semibold text-[var(--qc-text)]">
                      {galleryDragging
                        ? "Drop photos to upload"
                        : "Drag & drop event photos here, or click to browse"}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--qc-text-muted)]">
                      PNG, JPG, WebP · Auto-compressed before upload
                    </p>
                  </div>
                </div>

                {form.galleryUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {form.galleryUrls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-[var(--qc-border-strong)] bg-[var(--qc-surface-inset)]"
                      >
                        <img
                          src={url}
                          alt={`Gallery photo ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            patchForm({
                              galleryUrls: form.galleryUrls.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                          aria-label={`Remove gallery photo ${idx + 1}`}
                          className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#090D16]/85 border border-white/15 text-[#F0F4F8] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "schedule" && (
            <VenueScheduleTab form={form} onChange={patchForm} />
          )}

          {tab === "artists" && (
            <ArtistsLineupTab
              form={form}
              onChange={patchForm}
              onUploadArtistImage={async (file) => {
                const compressed = await imageCompression(file, {
                  maxSizeMB: 0.6,
                  maxWidthOrHeight: 800,
                  useWebWorker: true,
                }).catch(() => file);
                if (dataSource === "live" && session.isSignedIn) {
                  const token = await session.getToken();
                  if (token) {
                    try {
                      return await uploadImageToCloudinary(compressed, token, "artists");
                    } catch {
                      // Fall back to local preview URL if Cloudinary is unconfigured
                    }
                  }
                }
                return URL.createObjectURL(compressed);
              }}
            />
          )}

          {tab === "policies" && (
            <PoliciesTermsTab form={form} onChange={patchForm} />
          )}
        </div>

        {/* Fixed Live iPhone 15 Pro Attendee Preview Column (Auto-scaled to fit 100% in viewport) */}
        {showDesktopPreview && (
          <aside
            ref={previewAsideRef}
            className="hidden lg:flex lg:h-full lg:flex-col lg:items-center lg:justify-center lg:overflow-hidden px-1 gap-1"
            aria-label="Live iPhone 15 attendee preview"
          >
            <div
              className="relative shrink-0"
              style={{
                width: `${Math.round(344 * phoneScale)}px`,
                height: `${Math.round(698 * phoneScale)}px`,
              }}
            >
              <div
                style={{
                  width: "344px",
                  height: "698px",
                  transform: phoneScale !== 1 ? `scale(${phoneScale})` : undefined,
                  transformOrigin: "top left",
                }}
              >
                <Iphone15Pro
                  width={344}
                  height={698}
                  isScrolled={previewScrollTop > 180}
                  onViewportScroll={setPreviewScrollTop}
                >
                  <LiveEventPass
                    data={previewQuickData}
                    scrollTop={previewScrollTop}
                    studioContext={previewStudioContext}
                  />
                </Iphone15Pro>
              </div>
            </div>
            <p className="text-center text-[11px] leading-tight text-[var(--qc-text-muted)] shrink-0">
              Scroll inside preview to inspect lineup, schedule &amp; rules
            </p>
          </aside>
        )}
      </div>

      {/* Mobile / Tablet Full-Screen iPhone 15 Preview Sheet */}
      {isMobilePreviewOpen && (
        <div
          className="qc-mobile-preview-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Attendee preview"
        >
          <div className="qc-mobile-sheet-head">
            <span className="qc-mobile-sheet-title">Attendee preview</span>
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setIsMobilePreviewOpen(false)}
              className="qc-icon-close"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <Iphone15Pro
            width={344}
            height={680}
            isScrolled={previewScrollTop > 180}
            onViewportScroll={setPreviewScrollTop}
          >
            <LiveEventPass
              data={previewQuickData}
              scrollTop={previewScrollTop}
              studioContext={previewStudioContext}
            />
          </Iphone15Pro>
        </div>
      )}
    </motion.div>
  );
}
