"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  MONTH_NAMES_FULL,
  MONTH_NAMES_SHORT,
  WEEKDAY_HEADERS_2,
  addDaysIso,
  formatDateParts,
  formatIsoDate,
  getMonthGridDays,
  getNextWeekendIso,
  getTodayIsoDate,
  isDateDisabled,
  isDateInRange,
  parseIsoDate,
  shiftMonth,
} from "./date-time-utils";
import { usePickerPopover } from "./use-picker-popover";
import "./custom-pickers.css";

export type DatePickerView = "days" | "months" | "years";

export interface CustomDatePickerProps {
  id?: string;
  value: string;
  onChange: (nextIsoDate: string) => void;
  minDate?: string;
  maxDate?: string;
  rangeAnchorDate?: string;
  rangeRole?: "start" | "end";
  presetMode?: "event" | "birthday" | "none";
  variant?: "capsule" | "field";
  label?: string;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  className?: string;
  defaultViewDate?: string;
}

const POPOVER_WIDTH_PX = 328;
const POPOVER_HEIGHT_ESTIMATE_PX = 408;

export function CustomDatePicker({
  id,
  value,
  onChange,
  minDate,
  maxDate,
  rangeAnchorDate,
  rangeRole,
  presetMode = "event",
  variant = "capsule",
  label = "Select date",
  placeholder = "Select date",
  allowClear = false,
  disabled = false,
  className = "",
  defaultViewDate,
}: CustomDatePickerProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const resolveInitialYM = useCallback((): { year: number; month: number } => {
    const parsed =
      parseIsoDate(value) ??
      parseIsoDate(defaultViewDate) ??
      parseIsoDate(minDate) ??
      parseIsoDate(todayIso);
    if (parsed) return { year: parsed.year, month: parsed.month };
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  }, [defaultViewDate, minDate, todayIso, value]);

  const [view, setView] = useState<DatePickerView>("days");
  const [viewYM, setViewYM] = useState<{ year: number; month: number }>(
    resolveInitialYM,
  );
  const [focusedIso, setFocusedIso] = useState<string>(() => {
    return parseIsoDate(value) ? value : todayIso;
  });

  const handleAfterOpen = useCallback(() => {
    const nextYM = resolveInitialYM();
    setViewYM(nextYM);
    setView("days");
    setFocusedIso(parseIsoDate(value) ? value : formatIsoDate(nextYM.year, nextYM.month, 1));
  }, [resolveInitialYM, value]);

  const { isOpen, isClosing, isRendered, layout, close, toggle } =
    usePickerPopover({
      triggerRef,
      popoverRef,
      panelWidth: POPOVER_WIDTH_PX,
      panelHeightEstimate: POPOVER_HEIGHT_ESTIMATE_PX,
      onAfterOpen: handleAfterOpen,
    });

  // Focus active day when opening in days view on desktop/keyboard
  useEffect(() => {
    if (!isOpen || view !== "days") return;
    const timer = requestAnimationFrame(() => {
      const targetBtn = gridRef.current?.querySelector<HTMLButtonElement>(
        `button[data-iso="${focusedIso}"]`,
      );
      if (targetBtn && !targetBtn.disabled) {
        targetBtn.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(timer);
  }, [isOpen, view, focusedIso]);

  const formattedParts = useMemo(() => formatDateParts(value), [value]);

  const cells = useMemo(
    () => getMonthGridDays(viewYM.year, viewYM.month),
    [viewYM.year, viewYM.month],
  );

  const decadeStart = Math.floor(viewYM.year / 12) * 12;
  const yearChoices = useMemo(
    () => Array.from({ length: 12 }, (_, idx) => decadeStart + idx),
    [decadeStart],
  );

  const handleSelectDate = (iso: string) => {
    if (isDateDisabled(iso, minDate, maxDate)) return;
    onChange(iso);
    close(true);
  };

  const handlePrevNav = () => {
    if (view === "days") {
      setViewYM((prev) => shiftMonth(prev.year, prev.month, -1));
    } else if (view === "months") {
      setViewYM((prev) => ({ ...prev, year: prev.year - 1 }));
    } else {
      setViewYM((prev) => ({ ...prev, year: prev.year - 12 }));
    }
  };

  const handleNextNav = () => {
    if (view === "days") {
      setViewYM((prev) => shiftMonth(prev.year, prev.month, 1));
    } else if (view === "months") {
      setViewYM((prev) => ({ ...prev, year: prev.year + 1 }));
    } else {
      setViewYM((prev) => ({ ...prev, year: prev.year + 12 }));
    }
  };

  const handleDayKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    iso: string,
  ) => {
    let deltaDays = 0;
    if (e.key === "ArrowLeft") deltaDays = -1;
    else if (e.key === "ArrowRight") deltaDays = 1;
    else if (e.key === "ArrowUp") deltaDays = -7;
    else if (e.key === "ArrowDown") deltaDays = 7;
    else if (e.key === "Home") {
      const parsed = parseIsoDate(iso);
      if (parsed) {
        const dow = new Date(parsed.year, parsed.month - 1, parsed.day).getDay();
        deltaDays = -dow;
      }
    } else if (e.key === "End") {
      const parsed = parseIsoDate(iso);
      if (parsed) {
        const dow = new Date(parsed.year, parsed.month - 1, parsed.day).getDay();
        deltaDays = 6 - dow;
      }
    } else if (e.key === "PageUp") {
      e.preventDefault();
      const shifted = shiftMonth(viewYM.year, viewYM.month, -1);
      setViewYM(shifted);
      setFocusedIso(formatIsoDate(shifted.year, shifted.month, 1));
      return;
    } else if (e.key === "PageDown") {
      e.preventDefault();
      const shifted = shiftMonth(viewYM.year, viewYM.month, 1);
      setViewYM(shifted);
      setFocusedIso(formatIsoDate(shifted.year, shifted.month, 1));
      return;
    } else {
      return;
    }

    e.preventDefault();
    const nextIso = addDaysIso(iso, deltaDays);
    const parsedNext = parseIsoDate(nextIso);
    if (parsedNext) {
      if (
        parsedNext.year !== viewYM.year ||
        parsedNext.month !== viewYM.month
      ) {
        setViewYM({ year: parsedNext.year, month: parsedNext.month });
      }
      setFocusedIso(nextIso);
    }
  };

  const eventPresets = useMemo(() => {
    const tomorrowIso = addDaysIso(todayIso, 1);
    const weekendIso = getNextWeekendIso(todayIso);
    const nextWeekIso = addDaysIso(todayIso, 7);
    return [
      { label: "Today", iso: todayIso },
      { label: "Tomorrow", iso: tomorrowIso },
      { label: "This Weekend", iso: weekendIso },
      { label: "Next Week", iso: nextWeekIso },
    ];
  }, [todayIso]);

  const minYear = parseIsoDate(minDate)?.year;
  const maxYear = parseIsoDate(maxDate)?.year;

  const calendarContent = (
    <div className="t8p-cal-body">
      <div className="t8p-cal-top-strip">
        <div className="t8p-cal-period-pills">
          <button
            type="button"
            onClick={() =>
              setView((prev) => (prev === "months" ? "days" : "months"))
            }
            aria-label={`Select month, currently ${MONTH_NAMES_FULL[viewYM.month - 1]}`}
            aria-pressed={view === "months"}
            className={`t8p-cal-period-btn ${view === "months" ? "is-active" : ""}`}
          >
            <span>{MONTH_NAMES_FULL[viewYM.month - 1]}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              setView((prev) => (prev === "years" ? "days" : "years"))
            }
            aria-label={`Select year, currently ${viewYM.year}`}
            aria-pressed={view === "years"}
            className={`t8p-cal-period-btn t8p-cal-period-btn--year ${view === "years" ? "is-active" : ""}`}
          >
            <span>{viewYM.year}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="t8p-cal-nav-group">
          <button
            type="button"
            onClick={handlePrevNav}
            aria-label={
              view === "days"
                ? "Previous month"
                : view === "months"
                  ? "Previous year"
                  : "Previous 12 years"
            }
            className="t8p-cal-nav-btn"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNextNav}
            aria-label={
              view === "days"
                ? "Next month"
                : view === "months"
                  ? "Next year"
                  : "Next 12 years"
            }
            className="t8p-cal-nav-btn"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {view === "days" && (
        <>
          <div className="t8p-weekdays" aria-hidden="true">
            {WEEKDAY_HEADERS_2.map((wd) => (
              <div key={wd} className="t8p-weekday-cell">
                {wd}
              </div>
            ))}
          </div>

          <div
            ref={gridRef}
            className="t8p-days-grid"
            role="grid"
            aria-label={`${MONTH_NAMES_FULL[viewYM.month - 1]} ${viewYM.year}`}
          >
            {cells.map((cell) => {
              const isSelected = cell.iso === value;
              const isToday = cell.iso === todayIso;
              const isDisabled = isDateDisabled(cell.iso, minDate, maxDate);
              const isAnchor =
                Boolean(rangeAnchorDate) &&
                cell.iso === rangeAnchorDate &&
                cell.iso !== value;
              const inRange =
                Boolean(rangeAnchorDate) &&
                Boolean(value) &&
                isDateInRange(cell.iso, rangeAnchorDate, value);
              const isTabbable = cell.iso === focusedIso && !isDisabled;
              const cellParts = formatDateParts(cell.iso);

              return (
                <button
                  key={cell.iso}
                  type="button"
                  role="gridcell"
                  data-iso={cell.iso}
                  tabIndex={isTabbable ? 0 : -1}
                  disabled={isDisabled}
                  aria-selected={isSelected}
                  aria-label={
                    cellParts
                      ? `${cellParts.ariaLabel}${isToday ? ", Today" : ""}${
                          isAnchor
                            ? rangeRole === "end"
                              ? ", Start date"
                              : ", End date"
                            : ""
                        }`
                      : cell.iso
                  }
                  onClick={() => handleSelectDate(cell.iso)}
                  onKeyDown={(e) => handleDayKeyDown(e, cell.iso)}
                  className={[
                    "t8p-day-btn",
                    !cell.inCurrentMonth ? "t8p-day-btn--outside" : "",
                    isToday ? "t8p-day-btn--today" : "",
                    inRange ? "t8p-day-btn--in-range" : "",
                    isAnchor ? "t8p-day-btn--anchor" : "",
                    isSelected ? "t8p-day-btn--selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span>{cell.day}</span>
                  {isToday && !isSelected && (
                    <span className="t8p-day-today-dot" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}

      {view === "months" && (
        <div
          className="t8p-choice-grid"
          role="listbox"
          aria-label={`Select month in ${viewYM.year}`}
        >
          {MONTH_NAMES_SHORT.map((mName, idx) => {
            const monthNum = idx + 1;
            const monthStartIso = formatIsoDate(viewYM.year, monthNum, 1);
            const monthEndDay = new Date(viewYM.year, monthNum, 0).getDate();
            const monthEndIso = formatIsoDate(
              viewYM.year,
              monthNum,
              monthEndDay,
            );
            const monthDisabled =
              (Boolean(minDate) && monthEndIso < minDate!) ||
              (Boolean(maxDate) && monthStartIso > maxDate!);

            const selectedParsed = parseIsoDate(value);
            const isSelected =
              selectedParsed?.year === viewYM.year &&
              selectedParsed?.month === monthNum;
            const todayParsed = parseIsoDate(todayIso);
            const isCurrent =
              todayParsed?.year === viewYM.year &&
              todayParsed?.month === monthNum;

            return (
              <button
                key={mName}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={monthDisabled}
                onClick={() => {
                  setViewYM((prev) => ({ ...prev, month: monthNum }));
                  setFocusedIso(formatIsoDate(viewYM.year, monthNum, 1));
                  setView("days");
                }}
                className={[
                  "t8p-grid-choice-btn",
                  isCurrent ? "is-current" : "",
                  isSelected ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {mName}
              </button>
            );
          })}
        </div>
      )}

      {view === "years" && (
        <div
          className="t8p-choice-grid"
          role="listbox"
          aria-label={`Select year (${decadeStart} to ${decadeStart + 11})`}
        >
          {yearChoices.map((yr) => {
            const yrDisabled =
              (minYear !== undefined && yr < minYear) ||
              (maxYear !== undefined && yr > maxYear);
            const selectedParsed = parseIsoDate(value);
            const isSelected = selectedParsed?.year === yr;
            const todayParsed = parseIsoDate(todayIso);
            const isCurrent = todayParsed?.year === yr;

            return (
              <button
                key={yr}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={yrDisabled}
                onClick={() => {
                  setViewYM((prev) => ({ ...prev, year: yr }));
                  setView("months");
                }}
                className={[
                  "t8p-grid-choice-btn",
                  "t8p-grid-choice-btn--mono",
                  isCurrent ? "is-current" : "",
                  isSelected ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {yr}
              </button>
            );
          })}
        </div>
      )}

      {presetMode === "event" && (
        <div className="t8p-preset-strip">
          {eventPresets.map((preset) => {
            const presetDisabled = isDateDisabled(preset.iso, minDate, maxDate);
            const isActive = value === preset.iso;
            return (
              <button
                key={preset.label}
                type="button"
                disabled={presetDisabled}
                onClick={() => handleSelectDate(preset.iso)}
                className={`t8p-preset-chip ${isActive ? "is-active" : ""}`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}

      {presetMode === "birthday" && (
        <div className="t8p-helper-foot">
          <span>Tap month or year above to jump quickly</span>
          {allowClear && value ? (
            <button
              type="button"
              onClick={() => {
                onChange("");
                close(true);
              }}
              className="t8p-preset-chip"
            >
              Clear
            </button>
          ) : null}
        </div>
      )}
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
                {calendarContent}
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
              {calendarContent}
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
          formattedParts
            ? `${label}: ${formattedParts.ariaLabel}. Press Enter to change.`
            : `${label}: ${placeholder}`
        }
        onClick={toggle}
        className={[
          "t8p-trigger",
          variant === "capsule" ? "t8p-trigger--capsule" : "t8p-trigger--field",
          allowClear && value ? "t8p-trigger--has-clear" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <span className="t8p-trigger-main">
          <Calendar
            size={variant === "capsule" ? 14 : 15}
            className="t8p-trigger-icon"
            aria-hidden="true"
          />
          {formattedParts ? (
            <span className="t8p-date-readout">
              {variant === "capsule" && (
                <>
                  <span className="t8p-date-weekday">
                    {formattedParts.weekday}
                  </span>
                  <span className="t8p-date-sep" aria-hidden="true">
                    ·
                  </span>
                </>
              )}
              <span className="t8p-date-day">{formattedParts.day}</span>
              <span className="t8p-date-month">{formattedParts.month}</span>
              <span className="t8p-date-year">{formattedParts.year}</span>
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

      {allowClear && value && !disabled ? (
        <button
          type="button"
          aria-label={`Clear ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onChange("");
          }}
          className="t8p-clear-btn"
        >
          <X size={13} aria-hidden="true" />
        </button>
      ) : null}

      {portalNode}
    </div>
  );
}
