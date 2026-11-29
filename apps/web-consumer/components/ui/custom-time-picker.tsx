"use client";

import React, { useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Clock, X } from "lucide-react";
import {
  addMinutesToTime12h,
  formatDurationDelta,
  formatTime12h,
  parseTime12h,
  totalMinutesToTime12h,
} from "./date-time-utils";
import { usePickerPopover } from "./use-picker-popover";
import "./custom-pickers.css";

export interface CustomTimePickerProps {
  id?: string;
  value: string;
  onChange: (nextTime: string) => void;
  referenceTime?: string;
  sameDayAsReference?: boolean;
  variant?: "capsule" | "field";
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const HOUR_OPTIONS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
const MINUTE_OPTIONS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;

const START_TIME_PRESETS = [
  "10:00 AM",
  "04:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM",
] as const;

const DURATION_PRESETS = [
  { label: "+30m", minutes: 30 },
  { label: "+1h", minutes: 60 },
  { label: "+2h", minutes: 120 },
  { label: "+3h", minutes: 180 },
  { label: "+4h", minutes: 240 },
] as const;

const POPOVER_WIDTH_PX = 368;
const POPOVER_HEIGHT_ESTIMATE_PX = 404;

export function CustomTimePicker({
  id,
  value,
  onChange,
  referenceTime,
  sameDayAsReference = true,
  variant = "capsule",
  label = "Select time",
  placeholder = "Select time",
  disabled = false,
  className = "",
}: CustomTimePickerProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const { isOpen, isClosing, isRendered, layout, close, toggle } =
    usePickerPopover({
      triggerRef,
      popoverRef,
      panelWidth: POPOVER_WIDTH_PX,
      panelHeightEstimate: POPOVER_HEIGHT_ESTIMATE_PX,
    });

  const parsed = useMemo(
    () =>
      parseTime12h(value) ?? {
        hour12: 10,
        minute: 0,
        period: "AM" as const,
        totalMinutes: 600,
      },
    [value],
  );

  const durationText = useMemo(() => {
    if (!referenceTime) return null;
    return formatDurationDelta(referenceTime, value, sameDayAsReference);
  }, [referenceTime, sameDayAsReference, value]);

  const handleSetHour = (h: number) => {
    onChange(formatTime12h(h, parsed.minute, parsed.period));
  };

  const handleSetMinute = (m: number) => {
    onChange(formatTime12h(parsed.hour12, m, parsed.period));
  };

  const handleNudgeMinute = (delta: number) => {
    onChange(totalMinutesToTime12h(parsed.totalMinutes + delta));
  };

  const handleSetPeriod = (period: "AM" | "PM") => {
    onChange(formatTime12h(parsed.hour12, parsed.minute, period));
  };

  const handleSetNow = () => {
    const now = new Date();
    const totalMins = now.getHours() * 60 + now.getMinutes();
    onChange(totalMinutesToTime12h(totalMins));
  };

  const formattedDisplay = useMemo(() => {
    const p = parseTime12h(value);
    if (!p) return null;
    return {
      clock: `${String(p.hour12).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`,
      period: p.period,
      full: formatTime12h(p.hour12, p.minute, p.period),
    };
  }, [value]);

  const timeBody = (
    <div className="t8p-time-body">
      <div className="t8p-time-header">
        <div className="t8p-time-digital">
          <span className="t8p-time-digital-value">
            {formattedDisplay?.full ?? "10:00 AM"}
          </span>
          {durationText ? (
            <span className="t8p-time-duration-note">
              Duration: {durationText}
            </span>
          ) : (
            <span className="t8p-time-section-label">Local time (IST)</span>
          )}
        </div>

        <div
          className="t8p-period-toggle"
          role="group"
          aria-label="AM or PM"
        >
          {(["AM", "PM"] as const).map((period) => (
            <button
              key={period}
              type="button"
              aria-pressed={parsed.period === period}
              onClick={() => handleSetPeriod(period)}
              className={`t8p-period-btn ${parsed.period === period ? "is-active" : ""}`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className="t8p-preset-strip" style={{ paddingTop: 0, borderTop: "none" }}>
        {referenceTime
          ? DURATION_PRESETS.map((preset) => {
              const target = addMinutesToTime12h(referenceTime, preset.minutes);
              const isActive = value === target;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onChange(target);
                    close(true);
                  }}
                  className={`t8p-preset-chip ${isActive ? "is-active" : ""}`}
                >
                  {preset.label}
                </button>
              );
            })
          : START_TIME_PRESETS.map((slot) => {
              const isActive = value === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    onChange(slot);
                    close(true);
                  }}
                  className={`t8p-preset-chip ${isActive ? "is-active" : ""}`}
                >
                  {slot}
                </button>
              );
            })}
      </div>

      <div className="t8p-time-columns">
        <div className="t8p-time-section">
          <div className="t8p-time-section-head">
            <span className="t8p-time-section-label">Hour</span>
          </div>
          <div className="t8p-time-matrix" role="group" aria-label="Hour">
            {HOUR_OPTIONS.map((hr) => {
              const isSelected = parsed.hour12 === hr;
              return (
                <button
                  key={hr}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSetHour(hr)}
                  className={`t8p-time-cell ${isSelected ? "is-selected" : ""}`}
                >
                  {String(hr).padStart(2, "0")}
                </button>
              );
            })}
          </div>
        </div>

        <div className="t8p-time-section">
          <div className="t8p-time-section-head">
            <span className="t8p-time-section-label">Minute</span>
            <div className="t8p-min-nudge-group">
              <button
                type="button"
                aria-label="Subtract 1 minute"
                onClick={() => handleNudgeMinute(-1)}
                className="t8p-min-nudge-btn"
              >
                -1m
              </button>
              <button
                type="button"
                aria-label="Add 1 minute"
                onClick={() => handleNudgeMinute(1)}
                className="t8p-min-nudge-btn"
              >
                +1m
              </button>
            </div>
          </div>
          <div className="t8p-time-matrix" role="group" aria-label="Minute">
            {MINUTE_OPTIONS.map((min) => {
              const isSelected = parsed.minute === min;
              return (
                <button
                  key={min}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSetMinute(min)}
                  className={`t8p-time-cell ${isSelected ? "is-selected" : ""}`}
                >
                  {String(min).padStart(2, "0")}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="t8p-time-footer">
        <button
          type="button"
          onClick={handleSetNow}
          className="t8p-preset-chip"
        >
          Current time
        </button>
        <button
          type="button"
          onClick={() => close(true)}
          className="t8p-done-btn"
        >
          Done
        </button>
      </div>
    </div>
  );

  const hostTheme = isRendered
    ? triggerRef.current?.closest("[data-host-theme]")?.getAttribute("data-host-theme") ?? undefined
    : undefined;

  const portalNode =
    isRendered && typeof document !== "undefined"
      ? createPortal(
          layout.isMobile ? (
            <div
              data-host-theme={hostTheme}
              className={`t8p-sheet-backdrop ${isClosing ? "is-closing" : ""}`}
              onClick={(e) => {
                if (e.target === e.currentTarget) close(true);
              }}
            >
              <div
                ref={popoverRef}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                className={`t8p-sheet-panel ${isOpen ? "is-open" : ""} ${isClosing ? "is-closing" : ""}`}
              >
                <div className="t8p-sheet-handle" aria-hidden="true" />
                <div className="t8p-sheet-head">
                  <span className="t8p-sheet-title">{label}</span>
                  <button
                    type="button"
                    aria-label={`Close ${label}`}
                    onClick={() => close(true)}
                    className="t8p-sheet-close"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                {timeBody}
              </div>
            </div>
          ) : (
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={label}
              data-host-theme={hostTheme}
              data-origin={layout.origin}
              style={layout.style}
              className={`t8p-popover ${isOpen ? "is-open" : ""} ${isClosing ? "is-closing" : ""}`}
            >
              {timeBody}
            </div>
          ),
          document.body,
        )
      : null;

  return (
    <div
      className={[
        "t8p-trigger-wrap",
        variant === "field" ? "t8p-trigger-wrap--field" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={
          formattedDisplay
            ? `${label}: ${formattedDisplay.full}. Press Enter to change.`
            : `${label}: ${placeholder}`
        }
        onClick={toggle}
        className={[
          "t8p-trigger",
          variant === "capsule" ? "t8p-trigger--capsule" : "t8p-trigger--field",
        ].join(" ")}
      >
        <span className="t8p-trigger-main">
          <Clock
            size={14}
            className="t8p-trigger-icon"
            aria-hidden="true"
          />
          {formattedDisplay ? (
            <span className="t8p-time-readout">
              <span>{formattedDisplay.clock}</span>
              <span className="t8p-time-period">
                {formattedDisplay.period}
              </span>
            </span>
          ) : (
            <span className="t8p-placeholder">{placeholder}</span>
          )}
        </span>

        <ChevronDown
          size={14}
          className="t8p-trigger-chevron"
          aria-hidden="true"
        />
      </button>

      {portalNode}
    </div>
  );
}
