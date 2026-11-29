"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  CalendarClock,
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  HelpCircle,
  ImagePlus,
  Link2,
  MapPin,
  Mic2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type {
  EventFacilityEntry,
  EventFaqEntry,
  EventHighlightEntry,
  EventPerformerProfile,
  EventScheduleStepEntry,
  UpdateEventDetailsInput,
} from "@tick8s/types";
import { allArtists } from "@/lib/demo-data";
import { INDIAN_CITIES } from "@/components/quick-create/types";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { CustomTimePicker } from "@/components/ui/custom-time-picker";
import {
  formatIsoDate,
  parseIsoDate,
  parseTime12h,
  totalMinutesToTime12h,
} from "@/components/ui/date-time-utils";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";

export function isoToLocalInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function localInputToIstIso(localVal: string, fallbackIso: string): string {
  if (!localVal) return fallbackIso;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localVal)) {
    return `${localVal}:00+05:30`;
  }
  const parsed = Date.parse(localVal);
  return Number.isNaN(parsed) ? fallbackIso : new Date(parsed).toISOString();
}

export function isoToDateAndTime12h(
  iso: string | null | undefined,
  fallbackTime = "05:00 PM",
): { dateIso: string; time12h: string } {
  if (!iso) {
    return { dateIso: "", time12h: fallbackTime };
  }
  const istLiteral = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::\d{2})?\+05:30$/.exec(
    iso.trim(),
  );
  if (istLiteral) {
    const dateIso = istLiteral[1]!;
    const hour24 = Number(istLiteral[2]);
    const minute = Number(istLiteral[3]);
    return {
      dateIso,
      time12h: totalMinutesToTime12h(hour24 * 60 + minute),
    };
  }
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) {
    return { dateIso: "", time12h: fallbackTime };
  }
  const ist = new Date(ms + 330 * 60 * 1000);
  return {
    dateIso: formatIsoDate(
      ist.getUTCFullYear(),
      ist.getUTCMonth() + 1,
      ist.getUTCDate(),
    ),
    time12h: totalMinutesToTime12h(
      ist.getUTCHours() * 60 + ist.getUTCMinutes(),
    ),
  };
}

export function dateAndTime12hToIstIso(
  dateIso: string,
  time12h: string,
  fallbackIso: string,
): string {
  const d = parseIsoDate(dateIso);
  const t = parseTime12h(time12h);
  if (!d || !t) return fallbackIso;
  const hour24 = Math.floor(t.totalMinutes / 60);
  const minute = t.totalMinutes % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.year}-${pad(d.month)}-${pad(d.day)}T${pad(hour24)}:${pad(minute)}:00+05:30`;
}

export function VenueScheduleTab({
  form,
  onChange,
}: {
  form: UpdateEventDetailsInput;
  onChange: (patch: Partial<UpdateEventDetailsInput>) => void;
}) {
  const [stepTime, setStepTime] = useState("05:30 PM");
  const [stepLabel, setStepLabel] = useState("");
  const [stepDetail, setStepDetail] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const cityComboboxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        cityComboboxRef.current &&
        !cityComboboxRef.current.contains(e.target as Node)
      ) {
        setCityOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCityOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return INDIAN_CITIES;
    return INDIAN_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [cityQuery]);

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

  const addScheduleStep = () => {
    if (!stepLabel.trim() || !stepTime.trim()) return;
    const next: EventScheduleStepEntry[] = [
      ...form.scheduleSteps,
      {
        time: stepTime.trim(),
        label: stepLabel.trim(),
        detail: stepDetail.trim(),
      },
    ];
    onChange({ scheduleSteps: next });
    setStepLabel("");
    setStepDetail("");
  };

  const removeScheduleStep = (idx: number) => {
    onChange({
      scheduleSteps: form.scheduleSteps.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-5">
      {/* Venue & Location (Quick Create Inline Split Grammar) */}
      <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="qc-section-label">
            <MapPin size={16} className="text-[var(--qc-accent)]" aria-hidden="true" />
            <span>Venue Location</span>
          </span>
          <span className="font-mono text-[11px] text-[var(--qc-text-muted)]">
            {form.district}, {form.state}
          </span>
        </div>

        <div className="qc-inline-row qc-inline-row--location">
          <span className="qc-inline-row-label">
            <MapPin size={16} className="qc-inline-row-icon" aria-hidden="true" />
            <span>Location</span>
          </span>

          <div className="qc-location-capsules">
            <div className="qc-combobox-wrap qc-combobox-wrap--city" ref={cityComboboxRef}>
              <button
                type="button"
                aria-label="Select city or district"
                aria-expanded={cityOpen}
                aria-haspopup="listbox"
                onClick={() => setCityOpen((prev) => !prev)}
                className="qc-inline-capsule qc-inline-capsule--select"
              >
                <span className="qc-capsule-text">{form.district || "City"}</span>
                <ChevronDown size={14} className="qc-inline-row-icon" aria-hidden="true" />
              </button>

              {cityOpen && (
                <div className="qc-combobox-dropdown">
                  <div className="qc-combobox-search-wrap">
                    <Search size={14} aria-hidden="true" />
                    <input
                      type="text"
                      autoFocus
                      aria-label="Search city"
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      placeholder="Search city or district"
                      className="qc-combobox-search"
                    />
                  </div>
                  <div className="qc-combobox-list" role="listbox">
                    {filteredCities.length > 0 ? (
                      filteredCities.map((city) => {
                        const selected = form.district === city;
                        return (
                          <button
                            key={city}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              onChange({ district: city });
                              setCityOpen(false);
                              setCityQuery("");
                            }}
                            className={`qc-combobox-item ${selected ? "qc-combobox-item--selected" : ""}`}
                          >
                            <span>{city}</span>
                            {selected && <Check size={14} aria-hidden="true" />}
                          </button>
                        );
                      })
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (cityQuery.trim()) {
                            onChange({ district: cityQuery.trim() });
                            setCityOpen(false);
                            setCityQuery("");
                          }
                        }}
                        className="qc-combobox-item qc-combobox-item--selected"
                      >
                        <span>Use {cityQuery.trim()}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="qc-inline-capsule qc-inline-capsule--venue">
              <label htmlFor="studio-venue-name" className="qc-sr-only">
                Venue name
              </label>
              <input
                id="studio-venue-name"
                required
                value={form.venueName}
                onChange={(e) => onChange({ venueName: e.target.value })}
                placeholder="Venue name"
                className="qc-capsule-input qc-capsule-input--text"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4 qc-inline-row">
            <label htmlFor="studio-state" className="qc-inline-row-label qc-inline-row-label--muted">
              State
            </label>
            <div className="qc-inline-capsule flex-1 min-w-0">
              <input
                id="studio-state"
                required
                value={form.state}
                onChange={(e) => onChange({ state: e.target.value })}
                placeholder="Bihar"
                className="qc-capsule-input qc-capsule-input--text"
              />
            </div>
          </div>

          <div className="sm:col-span-8">
            <label htmlFor="studio-venue-addr" className="qc-sr-only">
              Full street address or landmark
            </label>
            <input
              id="studio-venue-addr"
              value={form.venueAddress}
              onChange={(e) => onChange({ venueAddress: e.target.value })}
              placeholder="Full street address, Chowk, Landmark, PIN code"
              className="qc-input"
              style={{ background: "var(--qc-surface-inset)" }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[240px]">
            <Link2
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qc-text-muted)]"
            />
            <label htmlFor="studio-google-maps" className="qc-sr-only">
              Google Maps link
            </label>
            <input
              id="studio-google-maps"
              type="url"
              value={form.googleMapsUrl ?? ""}
              onChange={(e) =>
                onChange({ googleMapsUrl: e.target.value.trim() ? e.target.value : null })
              }
              placeholder="Google Maps link (e.g. https://maps.app.goo.gl/...)"
              className="qc-input pl-10"
              style={{ background: "var(--qc-surface-inset)" }}
            />
          </div>
          {form.googleMapsUrl && /^https?:\/\//i.test(form.googleMapsUrl) && (
            <a
              href={form.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[44px] items-center gap-1.5 rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-inset)] px-3.5 text-[12.5px] font-medium text-[var(--qc-accent)] hover:border-[var(--qc-accent-border)]"
            >
              <span>Open Map</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Show Timings (Quick Create Grouped Schedule Card + Custom Pickers) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="qc-section-label">
            <CalendarClock size={16} className="text-[var(--qc-accent)]" aria-hidden="true" />
            <span>Show Timings (IST)</span>
          </span>
          <span className="text-[12px] text-[var(--qc-text-muted)]">
            Synced with attendee pass &amp; gate schedule
          </span>
        </div>

        <div className="qc-schedule-group">
          <div className="qc-schedule-row">
            <label
              htmlFor="studio-doors-date"
              className="qc-inline-row-label qc-inline-row-label--muted"
            >
              Doors open
            </label>
            <div className="qc-inline-capsules">
              <CustomDatePicker
                id="studio-doors-date"
                variant="capsule"
                label="Doors open date"
                presetMode="event"
                value={doorsParts.dateIso}
                onChange={(nextDate) =>
                  onChange({
                    doorsOpenAt: dateAndTime12hToIstIso(
                      nextDate,
                      doorsParts.time12h,
                      form.doorsOpenAt ?? form.startsAt,
                    ),
                  })
                }
              />
              <CustomTimePicker
                id="studio-doors-time"
                variant="capsule"
                label="Doors open time"
                value={doorsParts.time12h}
                onChange={(nextTime) =>
                  onChange({
                    doorsOpenAt: dateAndTime12hToIstIso(
                      doorsParts.dateIso || startParts.dateIso,
                      nextTime,
                      form.doorsOpenAt ?? form.startsAt,
                    ),
                  })
                }
              />
            </div>
          </div>

          <div className="qc-schedule-divider" aria-hidden="true" />

          <div className="qc-schedule-row">
            <label
              htmlFor="studio-start-date"
              className="qc-inline-row-label qc-inline-row-label--muted"
            >
              Show starts
            </label>
            <div className="qc-inline-capsules">
              <CustomDatePicker
                id="studio-start-date"
                variant="capsule"
                label="Show starts date"
                presetMode="event"
                value={startParts.dateIso}
                rangeAnchorDate={endParts.dateIso}
                rangeRole="start"
                onChange={(nextDate) =>
                  onChange({
                    startsAt: dateAndTime12hToIstIso(
                      nextDate,
                      startParts.time12h,
                      form.startsAt,
                    ),
                  })
                }
              />
              <CustomTimePicker
                id="studio-start-time"
                variant="capsule"
                label="Show starts time"
                value={startParts.time12h}
                onChange={(nextTime) =>
                  onChange({
                    startsAt: dateAndTime12hToIstIso(
                      startParts.dateIso,
                      nextTime,
                      form.startsAt,
                    ),
                  })
                }
              />
            </div>
          </div>

          <div className="qc-schedule-divider" aria-hidden="true" />

          <div className="qc-schedule-row">
            <label
              htmlFor="studio-end-date"
              className="qc-inline-row-label qc-inline-row-label--muted"
            >
              Show ends
            </label>
            <div className="qc-inline-capsules">
              <CustomDatePicker
                id="studio-end-date"
                variant="capsule"
                label="Show ends date"
                presetMode="event"
                minDate={startParts.dateIso}
                value={endParts.dateIso}
                rangeAnchorDate={startParts.dateIso}
                rangeRole="end"
                onChange={(nextDate) =>
                  onChange({
                    endsAt: dateAndTime12hToIstIso(
                      nextDate,
                      endParts.time12h,
                      form.endsAt,
                    ),
                  })
                }
              />
              <CustomTimePicker
                id="studio-end-time"
                variant="capsule"
                label="Show ends time"
                value={endParts.time12h}
                referenceTime={startParts.time12h}
                sameDayAsReference={startParts.dateIso === endParts.dateIso}
                onChange={(nextTime) =>
                  onChange({
                    endsAt: dateAndTime12hToIstIso(
                      endParts.dateIso,
                      nextTime,
                      form.endsAt,
                    ),
                  })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Public Event Schedule Cues */}
      <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-4">
        <div>
          <h3 className="qc-section-label">Public Event Schedule</h3>
          <p className="mt-0.5 text-[12px] text-[var(--qc-text-muted)]">
            Displayed as timeline cues on your public event page and mobile preview.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div className="sm:col-span-3">
            <span className="block text-[11.5px] font-medium text-[var(--qc-text-muted)] mb-1.5">
              Time
            </span>
            <CustomTimePicker
              id="studio-cue-time"
              variant="field"
              label="Cue time"
              value={stepTime}
              onChange={setStepTime}
            />
          </div>
          <div className="sm:col-span-4">
            <label
              htmlFor="studio-cue-label"
              className="block text-[11.5px] font-medium text-[var(--qc-text-muted)] mb-1.5"
            >
              Segment / Title
            </label>
            <input
              id="studio-cue-label"
              value={stepLabel}
              onChange={(e) => setStepLabel(e.target.value)}
              placeholder="e.g. Gates Open & Warmup"
              className="qc-input"
              style={{ background: "var(--qc-surface-inset)" }}
            />
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor="studio-cue-note"
              className="block text-[11.5px] font-medium text-[var(--qc-text-muted)] mb-1.5"
            >
              Note
            </label>
            <input
              id="studio-cue-note"
              value={stepDetail}
              onChange={(e) => setStepDetail(e.target.value)}
              placeholder="Optional tip"
              className="qc-input"
              style={{ background: "var(--qc-surface-inset)" }}
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              type="button"
              variant="default"
              size="lg"
              className="w-full h-[44px]"
              onClick={addScheduleStep}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add</span>
            </Button>
          </div>
        </div>

        {form.scheduleSteps.length > 0 ? (
          <div className="space-y-2">
            {form.scheduleSteps.map((step, idx) => (
              <div
                key={`${step.time}-${step.label}-${idx}`}
                className="qc-inline-row"
                style={{ background: "var(--qc-surface-inset)" }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="rounded-md border border-[var(--qc-accent-border)] bg-[var(--qc-accent-soft)] px-2 py-0.5 font-mono text-[11.5px] font-bold text-[var(--qc-accent)] shrink-0">
                    {step.time}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-[var(--qc-text)]">
                      {step.label}
                    </div>
                    {step.detail && (
                      <div className="truncate text-[11.5px] text-[var(--qc-text-muted)]">
                        {step.detail}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeScheduleStep(idx)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--qc-text-muted)] transition hover:bg-[var(--host-bg-card)]/5 hover:text-[var(--host-crimson-text)]"
                  aria-label="Remove schedule step"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--qc-border-strong)] p-4 text-center text-[12px] text-[var(--qc-text-muted)]">
            No timeline cues added yet. Add gate opening, headliner set, or curfew cues above.
          </div>
        )}
      </div>
    </div>
  );
}

const ARTIST_ROLE_PRESETS = [
  "DJ",
  "Live Band",
  "Solo Artist",
  "Folk & Fusion Band",
  "Rapper / Hip-Hop",
  "Stand-up Comedian",
  "Speaker / Host",
  "Other",
];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "A";
}

export function ArtistsLineupTab({
  form,
  onChange,
  onUploadArtistImage,
}: {
  form: UpdateEventDetailsInput;
  onChange: (patch: Partial<UpdateEventDetailsInput>) => void;
  onUploadArtistImage?: (file: File) => Promise<string>;
}) {
  const [artistInput, setArtistInput] = useState("");
  const [artistRole, setArtistRole] = useState("DJ");
  const [artistBio, setArtistBio] = useState("");
  const [artistImageUrl, setArtistImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editRole, setEditRole] = useState("DJ");
  const [editBio, setEditBio] = useState("");
  const [editImageUrl, setEditImageUrl] = useState<string | null>(null);

  const profilesMap = useMemo(() => {
    const map = new Map<string, EventPerformerProfile>();
    for (const p of form.performerProfiles ?? []) {
      map.set(p.name.toLowerCase(), p);
    }
    return map;
  }, [form.performerProfiles]);

  const resolveProfile = (name: string): EventPerformerProfile => {
    const custom = profilesMap.get(name.toLowerCase());
    if (custom) return custom;
    const verified = allArtists.find(
      (a) => a.name.toLowerCase() === name.toLowerCase(),
    );
    if (verified) {
      return {
        name: verified.name,
        role: verified.roleTitle || verified.genre,
        bio: verified.bio,
        imageUrl: verified.image ?? null,
        isVerified: true,
      };
    }
    return {
      name,
      role: "Live Performer",
      bio: "",
      imageUrl: null,
      isVerified: false,
    };
  };

  const upsertPerformer = (profile: EventPerformerProfile) => {
    const clean = profile.name.trim();
    if (!clean) return;
    if (form.performers.some((p) => p.toLowerCase() === clean.toLowerCase())) {
      return;
    }
    const existingProfiles = form.performerProfiles ?? [];
    const nextProfiles = [
      ...existingProfiles.filter((p) => p.name.toLowerCase() !== clean.toLowerCase()),
      { ...profile, name: clean },
    ];
    onChange({
      performers: [...form.performers, clean],
      performerProfiles: nextProfiles,
    });
  };

  const handleAddCustomArtist = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = artistInput.trim();
    if (!clean) return;
    upsertPerformer({
      name: clean,
      role: artistRole,
      bio: artistBio.trim(),
      imageUrl: artistImageUrl,
      isVerified: false,
    });
    setArtistInput("");
    setArtistBio("");
    setArtistImageUrl(null);
  };

  const handleImageSelect = async (
    file: File | undefined,
    onDone: (url: string) => void,
  ) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = onUploadArtistImage
        ? await onUploadArtistImage(file)
        : URL.createObjectURL(file);
      onDone(url);
    } finally {
      setUploadingImage(false);
    }
  };

  const movePerformer = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= form.performers.length) return;
    const copy = [...form.performers];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked!);
    onChange({ performers: copy });
  };

  const removePerformer = (idx: number) => {
    const targetName = form.performers[idx];
    onChange({
      performers: form.performers.filter((_, i) => i !== idx),
      performerProfiles: (form.performerProfiles ?? []).filter(
        (p) => p.name.toLowerCase() !== targetName?.toLowerCase(),
      ),
    });
    if (editingIdx === idx) setEditingIdx(null);
  };

  const saveEditProfile = (name: string) => {
    const current = resolveProfile(name);
    const updated: EventPerformerProfile = {
      ...current,
      role: editRole,
      bio: editBio.trim(),
      imageUrl: editImageUrl,
    };
    const nextProfiles = [
      ...(form.performerProfiles ?? []).filter(
        (p) => p.name.toLowerCase() !== name.toLowerCase(),
      ),
      updated,
    ];
    onChange({ performerProfiles: nextProfiles });
    setEditingIdx(null);
  };

  return (
    <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-6">
      <div className="flex items-start gap-2.5">
        <Mic2
          size={17}
          className="mt-0.5 text-[var(--qc-accent)] shrink-0"
          aria-hidden="true"
        />
        <div>
          <h3 className="qc-section-label">Artists, Speakers &amp; Lineup</h3>
          <p className="mt-0.5 text-[12px] text-[var(--qc-text-muted)]">
            Add custom artists with photo, role &amp; bio, or pick verified Tick8&apos;s artists. The #1 act displays as your Headliner.
          </p>
        </div>
      </div>

      {/* Add Custom Artist Form */}
      <form
        onSubmit={handleAddCustomArtist}
        className="rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-inset)] p-4 space-y-3.5"
      >
        <div className="text-[12px] font-semibold text-[var(--qc-text)]">
          Add Custom Artist / Performer
        </div>
        <div className="flex flex-wrap items-start gap-4">
          {/* Profile Pic Upload */}
          <label className="group relative flex h-20 w-20 shrink-0 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[var(--qc-border-strong)] bg-[var(--qc-surface-1)] text-center transition hover:border-[var(--qc-accent-border)]">
            {artistImageUrl ? (
              <img
                src={artistImageUrl}
                alt="Artist preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 px-1 text-[10px] text-[var(--qc-text-muted)]">
                <ImagePlus size={18} className="text-[var(--qc-accent)]" aria-hidden="true" />
                <span>{uploadingImage ? "..." : "Photo"}</span>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) =>
                void handleImageSelect(e.target.files?.[0], setArtistImageUrl)
              }
            />
          </label>

          <div className="flex-1 min-w-[240px] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-7">
                <label htmlFor="studio-artist-name" className="qc-sr-only">
                  Artist or speaker name
                </label>
                <input
                  id="studio-artist-name"
                  value={artistInput}
                  onChange={(e) => setArtistInput(e.target.value)}
                  placeholder="Artist name (e.g. DJ Riya Rao)"
                  className="qc-input"
                  style={{ background: "var(--qc-surface-1)" }}
                />
              </div>
              <div className="sm:col-span-5">
                <label htmlFor="studio-artist-role" className="qc-sr-only">
                  Artist type or role
                </label>
                <CustomSelect
                  id="studio-artist-role"
                  value={artistRole}
                  onChange={setArtistRole}
                  className="qc-input !bg-[var(--qc-surface-1)]"
                  ariaLabel="Artist type or role"
                  options={ARTIST_ROLE_PRESETS.map((r) => ({
                    value: r,
                    label: r,
                  }))}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 items-end">
              <div className="flex-1 min-w-[220px]">
                <label htmlFor="studio-artist-bio" className="qc-sr-only">
                  Short bio or description
                </label>
                <input
                  id="studio-artist-bio"
                  value={artistBio}
                  onChange={(e) => setArtistBio(e.target.value)}
                  placeholder="Short description (genre, vibe, or past credits)"
                  className="qc-input"
                  style={{ background: "var(--qc-surface-1)" }}
                />
              </div>
              <Button
                type="submit"
                variant="default"
                size="lg"
                className="h-[44px]"
                disabled={!artistInput.trim() || uploadingImage}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Add Artist</span>
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Verified Tick8's Artist Directory Cards */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--qc-text-muted)]">
            <BadgeCheck size={14} className="text-[var(--qc-accent)]" aria-hidden="true" />
            <span>Verified Tick8&apos;s Artists (pre-configured profile, role &amp; bio)</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {allArtists.slice(0, 6).map((art) => {
            const added = form.performers.some(
              (p) => p.toLowerCase() === art.name.toLowerCase(),
            );
            return (
              <button
                key={art.id}
                type="button"
                disabled={added}
                onClick={() =>
                  upsertPerformer({
                    name: art.name,
                    role: art.roleTitle || art.genre,
                    bio: art.bio,
                    imageUrl: art.image ?? null,
                    isVerified: true,
                  })
                }
                className="flex items-center gap-3 rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-inset)] p-2.5 text-left transition hover:border-[var(--qc-accent-border)] disabled:opacity-50"
              >
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[var(--qc-border)] bg-[var(--qc-surface-1)] flex items-center justify-center font-mono text-[12px] font-bold text-[var(--qc-accent)]">
                  {art.image ? (
                    <img
                      src={art.image}
                      alt={art.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    art.initials
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-semibold text-[var(--qc-text)]">
                      {art.name}
                    </span>
                    <BadgeCheck size={13} className="shrink-0 text-[var(--qc-accent)]" aria-hidden="true" />
                  </div>
                  <div className="truncate text-[11px] font-medium text-[var(--qc-accent)]">
                    {art.roleTitle || art.genre}
                  </div>
                  <p className="truncate text-[11px] text-[var(--qc-text-muted)]">
                    {art.bio}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--qc-border)] bg-[var(--qc-surface-1)] px-2.5 py-1 text-[11px] font-semibold text-[var(--qc-text)]">
                  {added ? "Added" : "+ Add"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lineup Roster */}
      {form.performers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--qc-border-strong)] p-6 text-center text-[12.5px] text-[var(--qc-text-muted)]">
          No artists added yet. Add at least one performer to unlock the Lineup section on the public page.
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="text-[12px] font-semibold text-[var(--qc-text-muted)]">
            Event Lineup ({form.performers.length})
          </div>
          {form.performers.map((name, idx) => {
            const prof = resolveProfile(name);
            const isEditing = editingIdx === idx;
            return (
              <div
                key={`${name}-${idx}`}
                className="rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-inset)] p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="font-mono text-[11.5px] font-bold text-[var(--qc-text-muted)] shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] flex items-center justify-center font-mono text-[13px] font-bold text-[var(--qc-accent)]">
                      {prof.imageUrl ? (
                        <img
                          src={prof.imageUrl}
                          alt={prof.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(prof.name)
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[14px] font-semibold text-[var(--qc-text)]">
                          {prof.name}
                        </span>
                        {prof.isVerified && (
                          <BadgeCheck size={14} className="shrink-0 text-[var(--qc-accent)]" aria-hidden="true" />
                        )}
                        <span className="rounded-md border border-[var(--qc-border)] bg-[var(--qc-surface-1)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--qc-text-secondary)]">
                          {prof.role}
                        </span>
                        {idx === 0 && (
                          <span className="rounded-md border border-[var(--qc-accent-border)] bg-[var(--qc-accent-soft)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--qc-accent)]">
                            Headliner
                          </span>
                        )}
                      </div>
                      {prof.bio ? (
                        <p className="mt-0.5 line-clamp-2 text-[12px] text-[var(--qc-text-muted)]">
                          {prof.bio}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[11.5px] italic text-[var(--qc-text-muted)]">
                          No description added — click edit to add bio or photo.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          setEditingIdx(null);
                        } else {
                          setEditingIdx(idx);
                          setEditRole(prof.role || "Live Performer");
                          setEditBio(prof.bio);
                          setEditImageUrl(prof.imageUrl);
                        }
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--qc-border)] bg-[var(--qc-surface-1)] text-[var(--qc-text-muted)] hover:text-[var(--qc-text)]"
                      aria-label={`Edit ${prof.name}`}
                    >
                      {isEditing ? <X size={13} /> : <Pencil size={13} />}
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => movePerformer(idx, -1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--qc-border)] bg-[var(--qc-surface-1)] text-[var(--qc-text-muted)] hover:border-[var(--qc-border-strong)] hover:text-[var(--qc-text)] disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === form.performers.length - 1}
                      onClick={() => movePerformer(idx, 1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--qc-border)] bg-[var(--qc-surface-1)] text-[var(--qc-text-muted)] hover:border-[var(--qc-border-strong)] hover:text-[var(--qc-text)] disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePerformer(idx)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--qc-border)] bg-[var(--qc-surface-1)] text-[var(--qc-text-muted)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                      aria-label="Remove artist"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="border-t border-[var(--qc-border)] pt-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <div className="sm:col-span-3">
                      <CustomSelect
                        ariaLabel="Edit artist role"
                        value={editRole}
                        onChange={setEditRole}
                        className="qc-input !h-9 !text-[12.5px] !bg-[var(--qc-surface-1)]"
                        options={ARTIST_ROLE_PRESETS.map((r) => ({
                          value: r,
                          label: r,
                        }))}
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <input
                        aria-label="Edit artist description"
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        placeholder="Short artist description"
                        className="qc-input h-9 text-[12.5px]"
                        style={{ background: "var(--qc-surface-1)" }}
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-center gap-2">
                      <label className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--qc-border)] bg-[var(--qc-surface-1)] px-2 text-[11.5px] font-medium text-[var(--qc-text-muted)] hover:text-[var(--qc-text)]">
                        <ImagePlus size={12} aria-hidden="true" />
                        <span>Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            void handleImageSelect(e.target.files?.[0], setEditImageUrl)
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => saveEditProfile(name)}
                        className="h-9 rounded-lg bg-[var(--qc-accent)] px-3 text-[12px] font-bold text-[#090D16]"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const STARTER_FAQS: EventFaqEntry[] = [
  {
    question: "What ID proof is needed at the entry gate?",
    answer:
      "Carry any physical or DigiLocker Govt ID (Aadhaar, PAN, Driving License) or valid College ID matching the ticket holder name.",
  },
  {
    question: "Can I transfer my pass to a friend if my plans change?",
    answer:
      "Yes. Open your ticket inside the Tick8's Pass Vault and use Transfer Pass before doors open.",
  },
  {
    question: "Is parking available at the venue?",
    answer:
      "Dedicated two-wheeler and four-wheeler parking zones are marked near the main gate.",
  },
];

export function PoliciesTermsTab({
  form,
  onChange,
}: {
  form: UpdateEventDetailsInput;
  onChange: (patch: Partial<UpdateEventDetailsInput>) => void;
}) {
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");
  const [ruleInput, setRuleInput] = useState("");
  const [facTitle, setFacTitle] = useState("");
  const [facNote, setFacNote] = useState("");
  const [hlLabel, setHlLabel] = useState("");
  const [hlDetail, setHlDetail] = useState("");

  const addFaq = () => {
    if (!faqQ.trim() || !faqA.trim()) return;
    onChange({
      faqs: [...form.faqs, { question: faqQ.trim(), answer: faqA.trim() }],
    });
    setFaqQ("");
    setFaqA("");
  };

  const addRule = () => {
    if (!ruleInput.trim()) return;
    onChange({ gateRules: [...form.gateRules, ruleInput.trim()] });
    setRuleInput("");
  };

  const addFacility = () => {
    if (!facTitle.trim()) return;
    const item: EventFacilityEntry = {
      title: facTitle.trim(),
      ...(facNote.trim() ? { note: facNote.trim() } : {}),
    };
    onChange({ facilities: [...form.facilities, item] });
    setFacTitle("");
    setFacNote("");
  };

  const addHighlight = () => {
    if (!hlLabel.trim() || !hlDetail.trim()) return;
    const item: EventHighlightEntry = {
      label: hlLabel.trim(),
      detail: hlDetail.trim(),
    };
    onChange({ highlightNotes: [...form.highlightNotes, item] });
    setHlLabel("");
    setHlDetail("");
  };

  return (
    <div className="space-y-5">
      {/* FAQs Builder */}
      <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="qc-section-label">
            <HelpCircle size={16} className="text-[var(--qc-accent)]" aria-hidden="true" />
            <span>Frequently Asked Questions (FAQs)</span>
          </span>
          {form.faqs.length === 0 && (
            <button
              type="button"
              onClick={() => onChange({ faqs: STARTER_FAQS })}
              className="qc-inline-capsule text-[12px] font-semibold text-[var(--qc-accent)]"
            >
              + Load Starter FAQs
            </button>
          )}
        </div>

        <div className="space-y-3">
          <input
            value={faqQ}
            onChange={(e) => setFaqQ(e.target.value)}
            placeholder="Question (e.g. Are kids allowed? Is re-entry allowed?)"
            className="qc-input"
            style={{ background: "var(--qc-surface-inset)" }}
          />
          <div className="flex flex-wrap gap-2.5 items-start">
            <textarea
              rows={2}
              value={faqA}
              onChange={(e) => setFaqA(e.target.value)}
              placeholder="Clear answer attendees see on the event page..."
              className="qc-textarea flex-1 min-w-[220px]"
              style={{ background: "var(--qc-surface-inset)", minHeight: 74 }}
            />
            <Button
              type="button"
              variant="default"
              size="lg"
              className="h-[44px]"
              onClick={addFaq}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add FAQ</span>
            </Button>
          </div>
        </div>

        {form.faqs.length > 0 && (
          <div className="space-y-2">
            {form.faqs.map((f, idx) => (
              <div
                key={`${f.question}-${idx}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-inset)] px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--qc-text)]">
                    {f.question}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--qc-text-muted)] leading-relaxed">
                    {f.answer}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      faqs: form.faqs.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--qc-text-muted)] hover:text-[var(--host-crimson-text)]"
                  aria-label="Remove FAQ"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Gate Entry Rules + Highlights & Facilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-4">
          <span className="qc-section-label">
            <ShieldCheck size={16} className="text-[var(--qc-accent)]" aria-hidden="true" />
            <span>Gate Entry Rules</span>
          </span>

          <div className="flex gap-2">
            <input
              value={ruleInput}
              onChange={(e) => setRuleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addRule();
                }
              }}
              placeholder="e.g. No outside food or bottles"
              className="qc-input flex-1"
              style={{ background: "var(--qc-surface-inset)" }}
            />
            <Button
              type="button"
              variant="default"
              size="lg"
              className="h-[44px] shrink-0"
              onClick={addRule}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add</span>
            </Button>
          </div>

          <div className="space-y-2">
            {form.gateRules.map((rule, idx) => (
              <div
                key={`${rule}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-inset)] px-3.5 py-2.5 text-[12.5px] text-[var(--qc-text-secondary)]"
              >
                <span>{rule}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      gateRules: form.gateRules.filter((_, i) => i !== idx),
                    })
                  }
                  className="shrink-0 text-[var(--qc-text-muted)] hover:text-[var(--host-crimson-text)]"
                  aria-label="Remove gate rule"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-4">
          <span className="qc-section-label">
            <Sparkles size={16} className="text-[var(--qc-accent)]" aria-hidden="true" />
            <span>Highlights &amp; Venue Facilities</span>
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              value={hlLabel}
              onChange={(e) => setHlLabel(e.target.value)}
              placeholder="Highlight (e.g. Open-Air Stage)"
              className="qc-input text-[12.5px]"
              style={{ background: "var(--qc-surface-inset)" }}
            />
            <div className="flex gap-1.5">
              <input
                value={hlDetail}
                onChange={(e) => setHlDetail(e.target.value)}
                placeholder="Short detail"
                className="qc-input flex-1 min-w-0 text-[12.5px]"
                style={{ background: "var(--qc-surface-inset)" }}
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-[44px] w-[44px] shrink-0 text-[var(--qc-accent)]"
                onClick={addHighlight}
                aria-label="Add highlight"
              >
                <Plus size={15} />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              value={facTitle}
              onChange={(e) => setFacTitle(e.target.value)}
              placeholder="Facility (e.g. Free Parking)"
              className="qc-input text-[12.5px]"
              style={{ background: "var(--qc-surface-inset)" }}
            />
            <div className="flex gap-1.5">
              <input
                value={facNote}
                onChange={(e) => setFacNote(e.target.value)}
                placeholder="Facility note"
                className="qc-input flex-1 min-w-0 text-[12.5px]"
                style={{ background: "var(--qc-surface-inset)" }}
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-[44px] w-[44px] shrink-0 text-[var(--qc-accent)]"
                onClick={addFacility}
                aria-label="Add facility"
              >
                <Plus size={15} />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {form.highlightNotes.map((hl, idx) => (
              <div
                key={`hl-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--qc-accent-border)] bg-[var(--qc-accent-soft)] px-3.5 py-2 text-[12px]"
              >
                <span className="text-[var(--qc-text)]">
                  <strong>{hl.label}:</strong> {hl.detail}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      highlightNotes: form.highlightNotes.filter(
                        (_, i) => i !== idx,
                      ),
                    })
                  }
                  className="text-[var(--qc-text-muted)] hover:text-[var(--host-crimson-text)]"
                  aria-label="Remove highlight"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}

            {form.facilities.map((fac, idx) => (
              <div
                key={`fac-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-inset)] px-3.5 py-2 text-[12px]"
              >
                <span className="text-[var(--qc-text-secondary)]">
                  {fac.title}
                  {fac.note ? ` · ${fac.note}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      facilities: form.facilities.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-[var(--qc-text-muted)] hover:text-[var(--host-crimson-text)]"
                  aria-label="Remove facility"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="rounded-2xl border border-[var(--qc-border)] bg-[var(--qc-surface-1)] p-5 space-y-3">
        <div>
          <span className="qc-section-label">
            <FileText size={16} className="text-[var(--qc-accent)]" aria-hidden="true" />
            <span>Terms &amp; Conditions and Refund Policy</span>
          </span>
          <p className="mt-0.5 text-[12px] text-[var(--qc-text-muted)]">
            Shown inside the &ldquo;Terms &amp; gate entry rules&rdquo; dialog on `/events/[slug]`.
          </p>
        </div>
        <textarea
          rows={5}
          value={form.termsAndConditions}
          onChange={(e) => onChange({ termsAndConditions: e.target.value })}
          placeholder="Example: Tickets once booked are non-refundable unless the event is cancelled or rescheduled. Rights of admission reserved. Security frisking is mandatory at all gates..."
          className="qc-textarea leading-relaxed"
          style={{ background: "var(--qc-surface-inset)" }}
        />
      </div>
    </div>
  );
}
