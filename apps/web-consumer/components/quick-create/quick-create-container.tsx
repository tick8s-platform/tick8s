"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import "./quick-create.css";
import { type QuickEventFormData, INITIAL_QUICK_EVENT } from "./types";
import { QuickCreateForm } from "./quick-create-form";
import { Iphone15Pro } from "./iphone-15-pro";
import { LiveEventPass } from "./live-event-pass";
import { createQuickEvent, uploadImageToCloudinary } from "../../lib/api";
import {
  buildSignInUrl,
  useClerkSession,
} from "../../lib/clerk-session-context";
import {
  addDaysIso,
  getTodayIsoDate,
  parseIsoDate,
  parseTime12h,
} from "../ui/date-time-utils";
import {
  Eye,
  PanelRightClose,
  PanelRightOpen,
  X,
  ArrowLeft,
  CheckCircle,
  Copy,
  ExternalLink,
  Share2,
} from "lucide-react";

const DRAFT_STORAGE_KEY = "tick8s:quick-create-draft";

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function toIstIsoDateTime(dateIso: string, time12h: string): string | null {
  const d = parseIsoDate(dateIso);
  const t = parseTime12h(time12h);
  if (!d || !t) return null;
  const hour24 = Math.floor(t.totalMinutes / 60);
  const minute = t.totalMinutes % 60;
  return `${d.year}-${pad2(d.month)}-${pad2(d.day)}T${pad2(hour24)}:${pad2(minute)}:00+05:30`;
}

function buildEventScheduleIso(data: QuickEventFormData): {
  startsAt: string;
  endsAt: string;
} {
  if (data.showFormat === "recurring") {
    const tomorrow = addDaysIso(getTodayIsoDate(), 1);
    return {
      startsAt: `${tomorrow}T18:00:00+05:30`,
      endsAt: `${tomorrow}T21:00:00+05:30`,
    };
  }

  const fallbackDate = addDaysIso(getTodayIsoDate(), 1);
  const startsAt =
    toIstIsoDateTime(data.startDate, data.startTime) ??
    `${fallbackDate}T18:00:00+05:30`;
  let endsAt =
    toIstIsoDateTime(data.endDate || data.startDate, data.endTime) ??
    `${fallbackDate}T21:00:00+05:30`;

  if (Date.parse(endsAt) <= Date.parse(startsAt)) {
    const nextDay = addDaysIso(data.endDate || data.startDate, 1);
    endsAt =
      toIstIsoDateTime(nextDay, data.endTime) ??
      new Date(Date.parse(startsAt) + 3 * 60 * 60 * 1000).toISOString();
  }

  return { startsAt, endsAt };
}

export function QuickCreateContainer() {
  const router = useRouter();
  const session = useClerkSession();
  const [formData, setFormData] = useState<QuickEventFormData>(INITIAL_QUICK_EVENT);
  const [showDesktopPreview, setShowDesktopPreview] = useState(true);
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState(false);
  const [previewScrollTop, setPreviewScrollTop] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [publishedEventId, setPublishedEventId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFormChange = (updated: Partial<QuickEventFormData>) => {
    setFormData((prev) => ({ ...prev, ...updated }));
    if (publishError) setPublishError(null);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<QuickEventFormData>;
      setFormData((prev) => ({
        ...prev,
        ...saved,
        posterUrl:
          typeof saved.posterUrl === "string" &&
          saved.posterUrl.startsWith("https://")
            ? saved.posterUrl
            : null,
        posterBlob: null,
      }));
    } catch {
      // Ignore corrupt draft state
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobilePreviewOpen(false);
        setPublishedSlug(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const canQuickLaunch =
    formData.title.trim().length > 0 &&
    formData.venueName.trim().length > 0 &&
    (formData.showFormat === "recurring" ||
      (Boolean(formData.startDate) && formData.ticketPrice !== ""));

  const publishEvent = async () => {
    if (!canQuickLaunch || isSubmitting) return;
    setPublishError(null);

    if (session.clerkEnabled && !session.isSignedIn) {
      if (typeof window !== "undefined") {
        const serializableDraft = {
          ...formData,
          posterBlob: null,
          posterUrl:
            formData.posterUrl?.startsWith("https://") ? formData.posterUrl : null,
        };
        window.sessionStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify(serializableDraft),
        );
      }
      router.push(buildSignInUrl("/host/quick-create"));
      return;
    }

    setIsSubmitting(true);

    try {
      const token = await session.getToken();
      if (!token) {
        setPublishError(
          session.clerkEnabled
            ? "Your session expired. Please sign in again to publish your event."
            : "Clerk authentication is not configured in this environment. Set Clerk and Cloudinary env keys to publish live.",
        );
        return;
      }

      let resolvedPosterUrl: string | null =
        formData.posterUrl &&
        (formData.posterUrl.startsWith("https://") ||
          formData.posterUrl.startsWith("/assets/"))
          ? formData.posterUrl
          : null;

      if (formData.posterBlob) {
        resolvedPosterUrl = await uploadImageToCloudinary(
          formData.posterBlob,
          token,
          "events",
        );
        setFormData((prev) => ({
          ...prev,
          posterUrl: resolvedPosterUrl,
          posterBlob: null,
        }));
      }

      const { startsAt, endsAt } = buildEventScheduleIso(formData);
      const priceInr =
        typeof formData.ticketPrice === "number" ? formData.ticketPrice : 0;
      const capacity =
        typeof formData.ticketCapacity === "number" && formData.ticketCapacity > 0
          ? formData.ticketCapacity
          : 100;

      const activeWs =
        typeof window !== "undefined"
          ? window.localStorage.getItem("tick8s-active-workspace")
          : null;
      const isUuid =
        activeWs !== null &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(activeWs);

      const created = await createQuickEvent(
        {
          ...(isUuid ? { organizationId: activeWs } : {}),
          title: formData.title.trim(),
          description: formData.description.trim(),
          category: formData.category,
          district: formData.city,
          state: "Bihar",
          venueName: formData.venueName.trim(),
          ...(formData.venueAddress.trim()
            ? { venueAddress: formData.venueAddress.trim() }
            : {}),
          showFormat: formData.showFormat,
          startsAt,
          endsAt,
          ticketPriceInr: priceInr,
          ticketCapacity: capacity,
          ...(formData.organizerName.trim()
            ? { organizerName: formData.organizerName.trim() }
            : {}),
          posterUrl: resolvedPosterUrl,
        },
        token,
      );

      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        if (session.clerkUserId) {
          window.localStorage.setItem(
            `tick8s:has_hosted_events:${session.clerkUserId}`,
            "1",
          );
          window.dispatchEvent(new Event("tick8s:hosted-events-changed"));
        }
      }

      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://tick8s.in";
      const liveShareUrl = `${origin}/events/${created.slug}`;

      try {
        const qr = await QRCode.toDataURL(liveShareUrl, {
          width: 240,
          margin: 1,
          color: { dark: "#090D16", light: "#F4F7FB" },
        });
        setQrDataUrl(qr);
      } catch {
        setQrDataUrl(null);
      }

      setPublishedEventId(created.eventId);
      setPublishedSlug(created.slug);

      // Route straight into Host OS Event Details to finish banners, artists, FAQs, rules & terms
      router.push(
        `/host/dashboard/studio?eventId=${encodeURIComponent(created.eventId)}&created=1&slug=${encodeURIComponent(created.slug)}`,
      );
    } catch (error) {
      setPublishError(
        error instanceof Error
          ? error.message
          : "Could not publish event. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void publishEvent();
  };

  const shareUrl =
    typeof window !== "undefined" && publishedSlug
      ? `${window.location.origin}/events/${publishedSlug}`
      : `https://tick8s.in/events/${publishedSlug ?? ""}`;

  const handleCopyLink = () => {
    if (typeof window !== "undefined" && publishedSlug) {
      void navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `${formData.title || "Live Event"} in ${formData.city}\nBook instant UPI passes on Tick8's:\n${shareUrl}`,
  )}`;

  return (
    <div className="qc-shell">
      <header className="qc-topbar">
        <div className="qc-topbar-left">
          <Link href="/host" className="qc-back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Host Portal</span>
          </Link>
          <div className="qc-topbar-divider" aria-hidden="true" />
          <span className="qc-brand-title">Tick8&apos;s Quick Create</span>
        </div>
      </header>

      <main className="qc-main">
        <div className="qc-split-grid">
          <section
            className={`qc-form-col ${!showDesktopPreview ? "qc-form-col--centered" : ""}`}
            aria-label="Quick create event form"
          >
            <div className="qc-page-head-row">
              <div>
                <h1 className="qc-page-h1">Create event</h1>
                <p className="qc-page-sub">
                  Fill up the following details to set up the event
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDesktopPreview((prev) => !prev)}
                className="qc-preview-toggle-btn"
              >
                {showDesktopPreview ? (
                  <>
                    <PanelRightClose size={16} className="qc-preview-toggle-icon" aria-hidden="true" />
                    <span>Hide preview</span>
                  </>
                ) : (
                  <>
                    <PanelRightOpen size={16} className="qc-preview-toggle-icon" aria-hidden="true" />
                    <span>Preview</span>
                  </>
                )}
              </button>
            </div>

            {publishError && (
              <div className="qc-error-alert" role="alert">
                <span>{publishError}</span>
                <button
                  type="button"
                  aria-label="Dismiss error"
                  onClick={() => setPublishError(null)}
                  className="qc-error-alert-close"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            )}

            <QuickCreateForm
              formData={formData}
              onChange={handleFormChange}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
            />
          </section>

          {showDesktopPreview && (
            <>
              <div className="qc-split-divider" aria-hidden="true" />
              <aside className="qc-preview-col" aria-label="Event preview">
                <Iphone15Pro
                  width={364}
                  height={740}
                  isScrolled={previewScrollTop > 180}
                  onViewportScroll={setPreviewScrollTop}
                >
                  <LiveEventPass data={formData} scrollTop={previewScrollTop} />
                </Iphone15Pro>
              </aside>
            </>
          )}
        </div>
      </main>

      <div className="qc-mobile-dock">
        <Button
          type="button"
          variant="secondary"
          size="xl"
          className="flex-1"
          onClick={() => setIsMobilePreviewOpen(true)}
        >
          <Eye size={16} className="qc-preview-toggle-icon" aria-hidden="true" />
          <span>Preview</span>
        </Button>

        <Button
          type="button"
          variant="default"
          size="xl"
          className="flex-1"
          disabled={!canQuickLaunch}
          loading={isSubmitting}
          onClick={() => void publishEvent()}
        >
          <span>Create event</span>
        </Button>
      </div>

      {isMobilePreviewOpen && (
        <div
          className="qc-mobile-preview-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Event preview"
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
            width={348}
            height={690}
            isScrolled={previewScrollTop > 180}
            onViewportScroll={setPreviewScrollTop}
          >
            <LiveEventPass data={formData} scrollTop={previewScrollTop} />
          </Iphone15Pro>
        </div>
      )}

      {publishedSlug && (
        <div
          className="qc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qc-success-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPublishedSlug(null);
          }}
        >
          <div className="qc-modal-card qc-modal-card--mint">
            <div className="qc-success-icon-wrap" aria-hidden="true">
              <CheckCircle size={26} />
            </div>

            <h2 id="qc-success-heading" className="qc-modal-title qc-modal-title--lg">
              Event is live on Tick8&apos;s
            </h2>
            <p className="qc-modal-sub">
              Your event page and instant UPI ticket tier are published. Share the link or QR pass below.
            </p>

            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt="Event share QR code"
                className="qc-success-qr-img"
              />
            )}

            <div className="qc-link-box">
              <span className="qc-link-text">{shareUrl}</span>
              <button
                type="button"
                aria-label="Copy event link"
                onClick={handleCopyLink}
                className={`qc-copy-btn ${copied ? "qc-copy-btn--done" : ""}`}
              >
                {copied ? (
                  <CheckCircle size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="qc-modal-actions qc-modal-actions--col">
              <Button
                variant="default"
                size="xl"
                className="w-full"
                render={
                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <Share2 size={15} aria-hidden="true" />
                <span>Share on WhatsApp</span>
              </Button>

              <div className="qc-modal-actions-row">
                <Button
                  variant="secondary"
                  size="lg"
                  className="flex-1"
                  render={<Link href={`/events/${publishedSlug}`} />}
                >
                  <span>View live event</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className="flex-1"
                  onClick={() => setPublishedSlug(null)}
                >
                  Keep editing
                </Button>
              </div>

              <Button
                variant="outline"
                size="lg"
                className="w-full"
                render={
                  <Link
                    href={
                      publishedEventId
                        ? `/host/dashboard/studio?eventId=${encodeURIComponent(publishedEventId)}&created=1&slug=${encodeURIComponent(publishedSlug ?? "")}`
                        : "/host/dashboard/studio"
                    }
                  />
                }
              >
                <span>Complete Event Details in Host OS</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
