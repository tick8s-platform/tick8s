"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import "../event-pass/pass-tokens.css";
import { PassHighlightCards } from "../event-pass/pass-highlight-cards";
import { PassGalleryGrid } from "../event-pass/pass-gallery-grid";
import { PassOrganizerCard } from "../event-pass/pass-organizer-card";
import {
  DEFAULT_QUICK_CREATE_POSTER,
  QUICK_CREATE_GALLERY_IMAGES,
  type QuickEventFormData,
} from "./types";
import {
  MapPin,
  Clock,
  Share2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Info,
  ShieldCheck,
  Sparkles,
  FileText,
} from "lucide-react";

export interface LiveEventPassStudioContext {
  status?: "upcoming" | "live" | "doors_open" | "draft";
  state?: string;
  doorsOpenTime?: string | null;
  offerLabel?: string | null;
  ageRestriction?: string;
  languages?: string[];
  performers?: string[];
  galleryUrls?: string[];
  highlightNotes?: { label: string; detail: string }[];
  scheduleSteps?: { time: string; label: string; detail?: string | undefined }[];
  facilities?: { title: string; note?: string | undefined }[];
  gateRules?: string[];
  faqs?: { question: string; answer: string }[];
  termsAndConditions?: string;
  organizerLocation?: string;
  organizerEventCount?: number;
}

interface LiveEventPassProps {
  data: QuickEventFormData;
  scrollTop?: number;
  studioContext?: LiveEventPassStudioContext;
}

const DEFAULT_HERO_ART = DEFAULT_QUICK_CREATE_POSTER;
const GALLERY_ART = QUICK_CREATE_GALLERY_IMAGES;

export function LiveEventPass({
  data,
  scrollTop = 0,
  studioContext,
}: LiveEventPassProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [expandedDesc, setExpandedDesc] = useState(false);

  const scrolledPastHero = scrollTop > 180;
  const heroScrimOpacity = Math.min(0.84, scrollTop / 240);

  const highlightItems = useMemo(() => {
    if (studioContext?.highlightNotes && studioContext.highlightNotes.length > 0) {
      return studioContext.highlightNotes.map((item, idx) => ({
        id: `studio-hl-${idx}`,
        label: item.label,
        detail: item.detail,
        tone: (idx % 2 === 1 ? "warm" : "mint") as "mint" | "warm",
      }));
    }
    return [
      {
        id: "standout",
        label: "Why this event stands out",
        detail:
          "Direct UPI checkout with instant offline-ready QR gate passes.",
        tone: "mint" as const,
      },
      {
        id: "experience",
        label: "What you'll experience",
        detail:
          "Verified venue access and fast peer-to-peer gate check-in without internet dependency.",
        tone: "warm" as const,
      },
    ];
  }, [studioContext?.highlightNotes]);

  const galleryItems = useMemo(() => {
    if (studioContext?.galleryUrls && studioContext.galleryUrls.length > 0) {
      return studioContext.galleryUrls.map((src, idx) => ({
        src,
        alt: `${data.title || "Event"} gallery ${idx + 1}`,
      }));
    }
    return GALLERY_ART.map((src, idx) => ({
      src,
      alt: `Gallery preview ${idx + 1}`,
    }));
  }, [studioContext?.galleryUrls, data.title]);

  const formattedStartDate = useMemo(() => {
    if (!data.startDate) return "To be announced";
    try {
      const d = new Date(`${data.startDate}T00:00:00`);
      return d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
    } catch {
      return data.startDate;
    }
  }, [data.startDate]);

  const formattedEndDate = useMemo(() => {
    if (!data.endDate || data.endDate === data.startDate) return null;
    try {
      const d = new Date(`${data.endDate}T00:00:00`);
      return d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
    } catch {
      return data.endDate;
    }
  }, [data.endDate, data.startDate]);

  const priceDisplay = useMemo(() => {
    if (data.ticketPrice === "") return "₹___";
    if (Number(data.ticketPrice) === 0) return "Free";
    return `₹${Number(data.ticketPrice).toLocaleString("en-IN")}`;
  }, [data.ticketPrice]);

  const descriptionText =
    data.description.trim() ||
    "Describe what sets your event apart, the atmosphere, and key details for attendees.";

  const isLongDescription = descriptionText.length > 135;

  return (
    <div className="qc-pass-root">
      <div className="qc-pass-hero-sticky">
        <img
          src={data.posterUrl || DEFAULT_HERO_ART}
          alt={data.title || "Event cover preview"}
          className="qc-pass-hero-img"
          style={{
            transform: `translate3d(0, ${Math.min(0, -scrollTop * 0.14)}px, 0) scale(1.02)`,
            filter: data.posterUrl ? "none" : "brightness(0.76) saturate(1.1)",
          }}
        />

        <div className="qc-pass-hero-gradient" />
        <div
          className="qc-pass-hero-scroll-scrim"
          style={{ opacity: heroScrimOpacity }}
        />

        {!data.posterUrl && (
          <div className="qc-pass-sample-pill">
            Sample cover, upload yours on the left
          </div>
        )}
      </div>

      <div
        className={`qc-pass-appbar ${scrolledPastHero ? "qc-pass-appbar--scrolled" : ""}`}
      >
        <div className="qc-pass-appbar-left">
          <div className="qc-pass-circle-btn" aria-hidden="true">
            <ChevronLeft size={18} strokeWidth={1.8} />
          </div>
          <span
            className="qc-pass-appbar-title"
            style={{
              opacity: scrolledPastHero ? 1 : 0,
              transform: scrolledPastHero ? "translateY(0)" : "translateY(4px)",
            }}
          >
            {data.title.trim() || "Untitled Event"}
          </span>
        </div>

        <div className="qc-pass-appbar-right">
          <button
            type="button"
            onClick={() => setIsBookmarked((prev) => !prev)}
            aria-label="Toggle preview bookmark"
            className={`qc-pass-circle-btn ${isBookmarked ? "qc-pass-circle-btn--saved" : ""}`}
          >
            <Bookmark
              size={16}
              strokeWidth={1.8}
              fill={isBookmarked ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
          <div className="qc-pass-circle-btn" aria-hidden="true">
            <Share2 size={16} strokeWidth={1.8} />
          </div>
        </div>
      </div>

      <div className="qc-pass-sheet-wrap">
        <div className="qc-pass-glass-header">
          <div className="qc-pass-pill-row">
            <span className="qc-pass-pill">{data.category || "Category"}</span>
            <span className="qc-pass-pill">
              {studioContext
                ? data.city || "Local"
                : data.showFormat === "recurring"
                  ? "Tour"
                  : "Instant UPI"}
            </span>
            {studioContext?.offerLabel && (
              <span className="qc-pass-pill qc-pass-pill--mint">
                {studioContext.offerLabel}
              </span>
            )}
            {studioContext?.ageRestriction && (
              <span className="qc-pass-pill">
                {studioContext.ageRestriction}
              </span>
            )}
            {studioContext?.status === "draft" && (
              <span className="qc-pass-pill qc-pass-pill--amber">Draft</span>
            )}
            {studioContext?.status === "doors_open" && (
              <span className="qc-pass-pill qc-pass-pill--mint">
                Doors Open
              </span>
            )}
            {data.showFormat === "recurring" && (
              <span className="qc-pass-pill qc-pass-pill--amber">
                Multiple dates
              </span>
            )}
          </div>

          <h2 className="qc-pass-title">
            {data.title.trim() || "Untitled Event"}
          </h2>

          <p
            className={`qc-pass-date-line ${
              data.showFormat === "recurring" ? "qc-pass-date-line--amber" : ""
            }`}
          >
            {data.showFormat === "recurring"
              ? "Multiple dates, schedule in next step"
              : `${formattedStartDate}, ${data.startTime}`}
          </p>
        </div>

        <div className="qc-pass-content">
          <div className="qc-pass-rows">
            <div className="qc-pass-row">
              <div className="qc-pass-row-icon" aria-hidden="true">
                <MapPin size={18} strokeWidth={1.6} />
              </div>
              <div className="qc-pass-row-text">
                <p className="qc-pass-row-primary">
                  {data.venueName.trim() || "To be announced"}
                </p>
                <p className="qc-pass-row-secondary">
                  {data.venueAddress.trim()
                    ? `${data.venueAddress.trim()}, ${data.city}${studioContext?.state ? `, ${studioContext.state}` : ""}`
                    : `Address will be shown here, ${data.city}${studioContext?.state ? `, ${studioContext.state}` : ""}`}
                </p>
              </div>
              <ChevronRight
                size={20}
                strokeWidth={1.5}
                className="qc-pass-row-chevron"
                aria-hidden="true"
              />
            </div>

            <div className="qc-pass-row">
              <div className="qc-pass-row-icon" aria-hidden="true">
                <Clock size={18} strokeWidth={1.6} />
              </div>
              <div className="qc-pass-row-text">
                <p className="qc-pass-row-primary">
                  {studioContext?.doorsOpenTime
                    ? `Gates open at ${studioContext.doorsOpenTime}`
                    : data.showFormat === "recurring"
                      ? "Gate opening time for attendees"
                      : formattedEndDate
                        ? `Ends ${formattedEndDate}, ${data.endTime}`
                        : `Ends at ${data.endTime || "11:00 PM"}`}
                </p>
                <p className="qc-pass-row-secondary">
                  {studioContext?.scheduleSteps &&
                  studioContext.scheduleSteps.length > 0
                    ? `${studioContext.scheduleSteps.length} schedule cues · Ends ${data.endTime}`
                    : data.ticketCapacity
                      ? `${Number(data.ticketCapacity).toLocaleString("en-IN")} spots, offline gate QR`
                      : "View full schedule and timeline"}
                </p>
              </div>
              <ChevronRight
                size={20}
                strokeWidth={1.5}
                className="qc-pass-row-chevron"
                aria-hidden="true"
              />
            </div>
          </div>

          <div style={{ margin: "0 -16px", padding: "0 16px" }}>
            <PassHighlightCards compact items={highlightItems} />
          </div>

          <div className="qc-pass-section">
            <h3 className="qc-pass-section-heading">About the event</h3>
            <p className="qc-pass-about-copy">
              {isLongDescription && !expandedDesc
                ? `${descriptionText.slice(0, 135)}...`
                : descriptionText}
            </p>
            {isLongDescription && (
              <button
                type="button"
                onClick={() => setExpandedDesc((prev) => !prev)}
                className="qc-pass-readmore"
              >
                {expandedDesc ? "Show less" : "Read more"}
              </button>
            )}
            {studioContext?.languages && studioContext.languages.length > 0 && (
              <div className="qc-pass-pill-row" style={{ marginTop: 4 }}>
                {studioContext.languages.map((lang) => (
                  <span key={lang} className="qc-pass-pill">
                    {lang}
                  </span>
                ))}
              </div>
            )}
          </div>

          {studioContext?.performers && studioContext.performers.length > 0 && (
            <div className="qc-pass-section">
              <div className="qc-pass-section-head">
                <h3 className="qc-pass-section-heading">Lineup</h3>
                <span className="qc-pass-section-count">
                  {studioContext.performers.length}{" "}
                  {studioContext.performers.length === 1 ? "act" : "acts"}
                </span>
              </div>
              <div className="qc-pass-lineup-list">
                {studioContext.performers.slice(0, 4).map((name, idx) => {
                  const initials = name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div key={`${name}-${idx}`} className="qc-pass-artist-row">
                      <span className="qc-pass-artist-avatar" aria-hidden="true">
                        {initials || "A"}
                      </span>
                      <div className="qc-pass-row-text">
                        <p className="qc-pass-row-primary">{name}</p>
                        <p className="qc-pass-row-secondary">
                          {idx === 0
                            ? "Headliner"
                            : idx === 1
                              ? "Featured act"
                              : "Live performer"}
                        </p>
                      </div>
                      {idx === 0 && (
                        <span className="qc-pass-pill qc-pass-pill--mint">
                          Headliner
                        </span>
                      )}
                    </div>
                  );
                })}
                {studioContext.performers.length > 4 && (
                  <p className="qc-pass-row-secondary" style={{ paddingLeft: 4 }}>
                    +{studioContext.performers.length - 4} more performing acts
                  </p>
                )}
              </div>
            </div>
          )}

          {studioContext?.scheduleSteps &&
            studioContext.scheduleSteps.length > 0 && (
              <div className="qc-pass-section">
                <h3 className="qc-pass-section-heading">Event schedule</h3>
                <div className="qc-pass-lineup-list">
                  {studioContext.scheduleSteps.slice(0, 4).map((step, idx) => (
                    <div
                      key={`${step.time}-${step.label}-${idx}`}
                      className="qc-pass-schedule-item"
                    >
                      <span className="qc-pass-schedule-time">{step.time}</span>
                      <div className="qc-pass-row-text">
                        <p className="qc-pass-row-primary">{step.label}</p>
                        {step.detail && (
                          <p className="qc-pass-row-secondary">{step.detail}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          <div className="qc-pass-section">
            <h3 className="qc-pass-section-heading">Gallery</h3>
            <PassGalleryGrid compact images={galleryItems} />
          </div>

          <div className="qc-pass-section">
            <h3 className="qc-pass-section-heading">Organised by</h3>
            {studioContext?.organizerLocation ? (
              <PassOrganizerCard
                mode="live"
                name={data.organizerName || "Tick8's Host"}
                monogram={
                  (data.organizerName || "T8")
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase() || "T8"
                }
                locationLabel={studioContext.organizerLocation}
                eventCount={studioContext.organizerEventCount ?? 1}
              />
            ) : (
              <PassOrganizerCard
                mode="preview"
                name={data.organizerName || "Organiser name"}
              />
            )}
          </div>

          <div className="qc-pass-section">
            <h3 className="qc-pass-section-heading">More</h3>
            {studioContext ? (
              <div className="qc-pass-lineup-list">
                {studioContext.facilities &&
                  studioContext.facilities.length > 0 && (
                    <div className="qc-pass-more-card">
                      <Sparkles
                        size={15}
                        className="qc-pass-highlight-icon"
                        aria-hidden="true"
                      />
                      <div className="qc-pass-row-text">
                        <p className="qc-pass-row-primary">
                          Venue facilities ({studioContext.facilities.length})
                        </p>
                        <p className="qc-pass-row-secondary">
                          {studioContext.facilities
                            .map((f) => f.title)
                            .join(" · ")}
                        </p>
                      </div>
                    </div>
                  )}

                {studioContext.gateRules &&
                  studioContext.gateRules.length > 0 && (
                    <div className="qc-pass-more-card">
                      <ShieldCheck
                        size={15}
                        className="qc-pass-highlight-icon"
                        aria-hidden="true"
                      />
                      <div className="qc-pass-row-text">
                        <p className="qc-pass-row-primary">
                          Gate entry rules ({studioContext.gateRules.length})
                        </p>
                        <p className="qc-pass-row-secondary">
                          {studioContext.gateRules[0]}
                        </p>
                      </div>
                    </div>
                  )}

                <div className="qc-pass-more-card">
                  <Info
                    size={15}
                    className="qc-pass-highlight-icon--warm"
                    aria-hidden="true"
                  />
                  <div className="qc-pass-row-text">
                    <p className="qc-pass-row-primary">
                      {studioContext.faqs && studioContext.faqs.length > 0
                        ? `FAQs (${studioContext.faqs.length})`
                        : "FAQs not added yet"}
                    </p>
                    <p className="qc-pass-row-secondary">
                      {studioContext.faqs && studioContext.faqs.length > 0
                        ? studioContext.faqs[0]!.question
                        : "Add answers in FAQs, Rules & Terms"}
                    </p>
                  </div>
                </div>

                <div className="qc-pass-more-card">
                  <FileText
                    size={15}
                    className="qc-pass-highlight-icon"
                    aria-hidden="true"
                  />
                  <div className="qc-pass-row-text">
                    <p className="qc-pass-row-primary">Terms &amp; refund policy</p>
                    <p className="qc-pass-row-secondary">
                      {studioContext.termsAndConditions?.trim()
                        ? studioContext.termsAndConditions.trim()
                        : "Add custom entry & refund policy"}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="qc-pass-more-placeholder">
                <Info size={16} aria-hidden="true" />
                <span>Add FAQs and terms for attendees</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {data.showFormat === "single" && (
        <div className="qc-pass-float-dock-wrap">
          <div className="qc-pass-float-dock">
            <div className="qc-pass-float-price">
              <span className="qc-pass-float-amt">{priceDisplay}</span>
              {priceDisplay !== "Free" && (
                <span className="qc-pass-float-sub">onwards</span>
              )}
            </div>
            <Button type="button" variant="default" size="lg" className="shrink-0">
              Book tickets
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
