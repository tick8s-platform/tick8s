"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  DEFAULT_QUICK_CREATE_POSTER,
  type QuickEventFormData,
  INDIAN_CITIES,
  EVENT_CATEGORIES,
  addOneHourToSlot,
} from "./types";
import {
  ImagePlus,
  FileText,
  MapPin,
  CalendarClock,
  Info,
  Pencil,
  ChevronDown,
  Search,
  Check,
  Banknote,
  Users,
  Ticket,
  Tag,
} from "lucide-react";
import { PosterCropperModal } from "./poster-cropper-modal";
import { CustomDatePicker } from "../ui/custom-date-picker";
import { CustomTimePicker } from "../ui/custom-time-picker";
import { Button } from "@/components/ui/button";

interface QuickCreateFormProps {
  formData: QuickEventFormData;
  onChange: (updated: Partial<QuickEventFormData>) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting?: boolean;
}

export function QuickCreateForm({
  formData,
  onChange,
  onSubmit,
  isSubmitting = false,
}: QuickCreateFormProps) {
  const [cropperOpen, setCropperOpen] = useState(false);
  const [selectedRawImage, setSelectedRawImage] = useState<string | null>(null);
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [isEditingCapacity, setIsEditingCapacity] = useState(false);

  const [cityOpen, setCityOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const cityComboboxRef = useRef<HTMLDivElement | null>(null);
  const categoryComboboxRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        cityComboboxRef.current &&
        !cityComboboxRef.current.contains(e.target as Node)
      ) {
        setCityOpen(false);
      }
      if (
        categoryComboboxRef.current &&
        !categoryComboboxRef.current.contains(e.target as Node)
      ) {
        setCategoryOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCityOpen(false);
        setCategoryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (selectedRawImage) URL.revokeObjectURL(selectedRawImage);
    };
  }, [selectedRawImage]);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return INDIAN_CITIES;
    return INDIAN_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [cityQuery]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (selectedRawImage) URL.revokeObjectURL(selectedRawImage);
    const url = URL.createObjectURL(file);
    setSelectedRawImage(url);
    setCropperOpen(true);
    e.target.value = "";
  };

  const handleCropComplete = (croppedDataUrl: string, blob: Blob) => {
    onChange({
      posterUrl: croppedDataUrl,
      posterBlob: blob,
    });
  };

  const handleStartDateChange = (newStartDate: string) => {
    const updates: Partial<QuickEventFormData> = { startDate: newStartDate };
    if (
      !formData.endDate ||
      formData.endDate < newStartDate ||
      formData.endDate === formData.startDate
    ) {
      updates.endDate = newStartDate;
    }
    onChange(updates);
  };

  const handleStartTimeChange = (newStartTime: string) => {
    onChange({
      startTime: newStartTime,
      endTime: addOneHourToSlot(newStartTime),
    });
  };

  const isFormValid =
    formData.title.trim().length > 0 &&
    formData.venueName.trim().length > 0 &&
    (formData.showFormat === "recurring" ||
      (Boolean(formData.startDate) && formData.ticketPrice !== ""));

  return (
    <form onSubmit={onSubmit} autoComplete="off" className="qc-form">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      {selectedRawImage && (
        <PosterCropperModal
          isOpen={cropperOpen}
          imageSrc={selectedRawImage}
          onClose={() => setCropperOpen(false)}
          onCropComplete={handleCropComplete}
        />
      )}

      {/* District-Proportioned Two-Column Workspace: Left 3:4 Poster | Right Full Details Stack */}
      <div className="qc-workspace-grid">
        {/* LEFT: 3:4 COVER DROPZONE */}
        <div className="qc-poster-col">
          <label htmlFor="qc-poster-btn" className="qc-sr-only">
            Upload event poster
          </label>
          <button
            id="qc-poster-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`qc-poster-dropzone ${formData.posterUrl ? "qc-poster-dropzone--filled" : ""}`}
          >
            {formData.posterUrl ? (
              <>
                <img
                  src={formData.posterUrl}
                  alt="Cropped event cover"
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
                <div className="qc-poster-ambient-scrim" aria-hidden="true" />
                <div className="qc-poster-center-cta">
                  <span className="qc-poster-upload-pill">
                    <ImagePlus size={16} aria-hidden="true" />
                    <span>
                      Upload <span className="qc-label-req">*</span>
                    </span>
                  </span>
                  <span className="qc-poster-formats-tag">
                    JPG, PNG, WebP, 900×1200
                  </span>
                </div>
              </>
            )}
          </button>
        </div>

        {/* RIGHT: COMPACT STACKED FIELDS + CTA */}
        <div className="qc-details-stack">
          {/* 1. Large Borderless-Style Event Name Field */}
          <div className="qc-field-group">
            <label htmlFor="qc-title" className="qc-sr-only">
              Event name
            </label>
            <input
              id="qc-title"
              type="text"
              autoComplete="off"
              value={formData.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="Event name"
              className="qc-input qc-input--hero-title"
            />
          </div>

          {/* 2. Event Description */}
          <div className="qc-field-group">
            <label htmlFor="qc-desc" className="qc-section-label">
              <FileText size={16} className="qc-section-label-icon" aria-hidden="true" />
              <span>
                Event description <span className="qc-label-req">*</span>
              </span>
            </label>
            <textarea
              id="qc-desc"
              rows={3}
              autoComplete="off"
              value={formData.description}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="Add the description for your event..."
              className="qc-textarea"
            />
          </div>

          {/* 3. Location Split Row (City + Venue) */}
          <div className="qc-inline-row qc-inline-row--location">
            <span className="qc-inline-row-label">
              <MapPin size={16} className="qc-inline-row-icon" aria-hidden="true" />
              <span>Location</span>
            </span>

            <div className="qc-location-capsules">
              <div className="qc-combobox-wrap qc-combobox-wrap--city" ref={cityComboboxRef}>
                <button
                  id="qc-city-btn"
                  type="button"
                  aria-label="Select city"
                  aria-expanded={cityOpen}
                  aria-haspopup="listbox"
                  onClick={() => setCityOpen((prev) => !prev)}
                  className="qc-inline-capsule qc-inline-capsule--select"
                >
                  <span className="qc-capsule-text">{formData.city}</span>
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
                          const selected = formData.city === city;
                          return (
                            <button
                              key={city}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              onClick={() => {
                                onChange({ city });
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
                              onChange({ city: cityQuery.trim() });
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
                <label htmlFor="qc-venue" className="qc-sr-only">
                  Venue or address
                </label>
                <input
                  id="qc-venue"
                  type="text"
                  autoComplete="off"
                  value={formData.venueName}
                  onChange={(e) => onChange({ venueName: e.target.value })}
                  placeholder="Venue or address"
                  className="qc-capsule-input qc-capsule-input--text"
                />
              </div>
            </div>
          </div>

          {/* 4. Show Format + Category Compact Row */}
          <div className="qc-format-category-bar">
            <div className="qc-field-group">
              <span className="qc-section-label">
                <CalendarClock size={16} className="qc-section-label-icon" aria-hidden="true" />
                <span>
                  Show format <span className="qc-label-req">*</span>
                </span>
              </span>
              <div className="qc-radio-strip" role="radiogroup" aria-label="Show format">
                <button
                  type="button"
                  role="radio"
                  aria-checked={formData.showFormat === "single"}
                  onClick={() => onChange({ showFormat: "single" })}
                  className="qc-radio-option"
                >
                  <span
                    className={`qc-radio-circle ${
                      formData.showFormat === "single" ? "qc-radio-circle--active" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>Single show</span>
                </button>

                <span className="qc-radio-divider" aria-hidden="true" />

                <button
                  type="button"
                  role="radio"
                  aria-checked={formData.showFormat === "recurring"}
                  onClick={() => onChange({ showFormat: "recurring" })}
                  className="qc-radio-option"
                >
                  <span
                    className={`qc-radio-circle ${
                      formData.showFormat === "recurring" ? "qc-radio-circle--active" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>Recurring shows</span>
                </button>
              </div>
            </div>

            <div className="qc-category-compact" ref={categoryComboboxRef}>
              <label htmlFor="qc-category-btn" className="qc-section-label">
                <Tag size={15} className="qc-section-label-icon" aria-hidden="true" />
                <span>Category</span>
              </label>
              <div className="qc-combobox-wrap">
                <button
                  id="qc-category-btn"
                  type="button"
                  aria-label="Select category"
                  aria-expanded={categoryOpen}
                  aria-haspopup="listbox"
                  onClick={() => setCategoryOpen((prev) => !prev)}
                  className="qc-inline-capsule qc-inline-capsule--select"
                >
                  <span className="qc-capsule-text">{formData.category}</span>
                  <ChevronDown size={14} className="qc-inline-row-icon" aria-hidden="true" />
                </button>

                {categoryOpen && (
                  <div className="qc-combobox-dropdown qc-combobox-dropdown--right">
                    <div className="qc-combobox-list" role="listbox" aria-label="Event categories">
                      {EVENT_CATEGORIES.map((cat) => {
                        const selected = formData.category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              onChange({ category: cat });
                              setCategoryOpen(false);
                            }}
                            className={`qc-combobox-item ${selected ? "qc-combobox-item--selected" : ""}`}
                          >
                            <span>{cat}</span>
                            {selected && <Check size={14} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 5. Conditional Schedule & Tickets */}
          {formData.showFormat === "recurring" ? (
            <div className="qc-info-banner">
              <Info size={18} className="qc-info-banner-icon" aria-hidden="true" />
              <div>
                <p className="qc-info-banner-title">
                  For recurring shows, you&apos;ll add dates and times in the next step.
                </p>
                <p className="qc-info-banner-sub">
                  Create your event shell first to reserve its public link, then configure slots inside your workspace.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Grouped Dual-Row Date & Time Card */}
              <div className="qc-schedule-group">
                <div className="qc-schedule-row">
                  <label
                    htmlFor="qc-start-date"
                    className="qc-inline-row-label qc-inline-row-label--muted"
                  >
                    Start date
                  </label>

                  <div className="qc-inline-capsules">
                    <CustomDatePicker
                      id="qc-start-date"
                      variant="capsule"
                      label="Start date"
                      presetMode="event"
                      value={formData.startDate}
                      rangeAnchorDate={formData.endDate}
                      rangeRole="start"
                      onChange={handleStartDateChange}
                    />

                    <CustomTimePicker
                      id="qc-start-time"
                      variant="capsule"
                      label="Start time"
                      value={formData.startTime}
                      onChange={handleStartTimeChange}
                    />
                  </div>
                </div>

                <div className="qc-schedule-divider" aria-hidden="true" />

                <div className="qc-schedule-row">
                  <label
                    htmlFor="qc-end-date"
                    className="qc-inline-row-label qc-inline-row-label--muted"
                  >
                    End date
                  </label>

                  <div className="qc-inline-capsules">
                    <CustomDatePicker
                      id="qc-end-date"
                      variant="capsule"
                      label="End date"
                      presetMode="event"
                      minDate={formData.startDate}
                      value={formData.endDate}
                      rangeAnchorDate={formData.startDate}
                      rangeRole="end"
                      onChange={(nextEnd) => onChange({ endDate: nextEnd })}
                    />

                    <CustomTimePicker
                      id="qc-end-time"
                      variant="capsule"
                      label="End time"
                      value={formData.endTime}
                      referenceTime={formData.startTime}
                      sameDayAsReference={formData.startDate === formData.endDate}
                      onChange={(nextEndTime) => onChange({ endTime: nextEndTime })}
                    />
                  </div>
                </div>
              </div>

              {/* Tickets Row */}
              <div className="qc-field-group">
                <span className="qc-section-label">
                  <Ticket size={16} className="qc-section-label-icon" aria-hidden="true" />
                  <span>
                    Tickets <span className="qc-label-req">*</span>
                  </span>
                </span>

                <div className="qc-grid-2">
                  <div className="qc-inline-row">
                    <label htmlFor="qc-price" className="qc-inline-row-label qc-inline-row-label--muted">
                      <Banknote size={16} className="qc-inline-row-icon" aria-hidden="true" />
                      <span>Price</span>
                    </label>

                    {isEditingPrice ? (
                      <div className="qc-inline-capsule qc-inline-capsule--active qc-inline-capsule--price">
                        <span className="qc-capsule-currency">₹</span>
                        <input
                          id="qc-price"
                          type="number"
                          autoFocus
                          min="0"
                          value={formData.ticketPrice}
                          onChange={(e) =>
                            onChange({
                              ticketPrice:
                                e.target.value === "" ? "" : Math.max(0, Number(e.target.value)),
                            })
                          }
                          onBlur={() => setIsEditingPrice(false)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              setIsEditingPrice(false);
                            }
                          }}
                          placeholder="500"
                          className="qc-capsule-input qc-capsule-input--num"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="Edit price"
                        onClick={() => setIsEditingPrice(true)}
                        className="qc-inline-capsule qc-inline-capsule--btn"
                      >
                        <span className="qc-capsule-value">
                          {formData.ticketPrice === ""
                            ? "Set"
                            : Number(formData.ticketPrice) === 0
                              ? "₹0"
                              : `₹${Number(formData.ticketPrice).toLocaleString("en-IN")}`}
                        </span>
                        <Pencil size={13} className="qc-capsule-edit-icon" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="qc-inline-row">
                    <label htmlFor="qc-capacity" className="qc-inline-row-label qc-inline-row-label--muted">
                      <Users size={16} className="qc-inline-row-icon" aria-hidden="true" />
                      <span>Capacity</span>
                    </label>

                    {isEditingCapacity ? (
                      <div className="qc-inline-capsule qc-inline-capsule--active qc-inline-capsule--cap">
                        <input
                          id="qc-capacity"
                          type="number"
                          autoFocus
                          min="1"
                          value={formData.ticketCapacity}
                          onChange={(e) =>
                            onChange({
                              ticketCapacity:
                                e.target.value === "" ? "" : Math.max(1, Number(e.target.value)),
                            })
                          }
                          onBlur={() => setIsEditingCapacity(false)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              setIsEditingCapacity(false);
                            }
                          }}
                          placeholder="100"
                          className="qc-capsule-input qc-capsule-input--num"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="Edit capacity"
                        onClick={() => setIsEditingCapacity(true)}
                        className="qc-inline-capsule qc-inline-capsule--btn"
                      >
                        <span className="qc-capsule-value">
                          {formData.ticketCapacity
                            ? Number(formData.ticketCapacity).toLocaleString("en-IN")
                            : "Open"}
                        </span>
                        <Pencil size={13} className="qc-capsule-edit-icon" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 6. Primary CTA */}
          <div className="qc-submit-wrap">
            <Button
              type="submit"
              variant="default"
              size="xl"
              className="w-full"
              disabled={!isFormValid}
              loading={isSubmitting}
            >
              <span>Create event</span>
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
