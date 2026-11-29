export interface ParsedIsoDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface CalendarCell {
  iso: string;
  year: number;
  month: number; // 1-12
  day: number;
  inCurrentMonth: boolean;
}

export interface ParsedTime12h {
  hour12: number; // 1-12
  minute: number; // 0-59
  period: "AM" | "PM";
  totalMinutes: number; // 0-1439
}

export const MONTH_NAMES_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const WEEKDAY_NAMES_SHORT = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export const WEEKDAY_HEADERS_2 = [
  "Su",
  "Mo",
  "Tu",
  "We",
  "Th",
  "Fr",
  "Sa",
] as const;

export function parseIsoDate(iso: string | undefined | null): ParsedIsoDate | null {
  if (!iso || typeof iso !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const probe = new Date(year, month - 1, day);
  if (
    probe.getFullYear() !== year ||
    probe.getMonth() !== month - 1 ||
    probe.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function formatIsoDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, "0");
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const parsed = parseIsoDate(iso);
  const base = parsed
    ? new Date(parsed.year, parsed.month - 1, parsed.day)
    : new Date();
  base.setDate(base.getDate() + deltaDays);
  return formatIsoDate(base.getFullYear(), base.getMonth() + 1, base.getDate());
}

export function getNextWeekendIso(fromIso: string = getTodayIsoDate()): string {
  const parsed = parseIsoDate(fromIso);
  const base = parsed
    ? new Date(parsed.year, parsed.month - 1, parsed.day)
    : new Date();
  const dow = base.getDay(); // 0=Sun .. 6=Sat
  const daysUntilSaturday = dow === 6 ? 7 : 6 - dow;
  base.setDate(base.getDate() + daysUntilSaturday);
  return formatIsoDate(base.getFullYear(), base.getMonth() + 1, base.getDate());
}

export function shiftMonth(
  year: number,
  month: number, // 1-12
  deltaMonths: number,
): { year: number; month: number } {
  const d = new Date(year, month - 1 + deltaMonths, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

export function getMonthGridDays(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(year, month - 1, 1);
  const leadingCount = firstOfMonth.getDay(); // 0 (Sun) .. 6 (Sat)
  const gridStart = new Date(year, month - 1, 1 - leadingCount);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    );
    const cy = cellDate.getFullYear();
    const cm = cellDate.getMonth() + 1;
    const cd = cellDate.getDate();
    cells.push({
      iso: formatIsoDate(cy, cm, cd),
      year: cy,
      month: cm,
      day: cd,
      inCurrentMonth: cy === year && cm === month,
    });
  }
  return cells;
}

export interface FormattedDateParts {
  weekday: string;
  day: string;
  month: string;
  year: string;
  ariaLabel: string;
}

export function formatDateParts(iso: string): FormattedDateParts | null {
  const parsed = parseIsoDate(iso);
  if (!parsed) return null;
  const dateObj = new Date(parsed.year, parsed.month - 1, parsed.day);
  const weekday = WEEKDAY_NAMES_SHORT[dateObj.getDay()] ?? "";
  const day = String(parsed.day).padStart(2, "0");
  const month = MONTH_NAMES_SHORT[parsed.month - 1] ?? "";
  const year = String(parsed.year);
  const fullMonth = MONTH_NAMES_FULL[parsed.month - 1] ?? month;
  return {
    weekday,
    day,
    month,
    year,
    ariaLabel: `${weekday}, ${parsed.day} ${fullMonth} ${year}`,
  };
}

export function isDateDisabled(
  iso: string,
  minDate?: string,
  maxDate?: string,
): boolean {
  if (minDate && iso < minDate) return true;
  if (maxDate && iso > maxDate) return true;
  return false;
}

export function isDateInRange(
  iso: string,
  a?: string,
  b?: string,
): boolean {
  if (!a || !b) return false;
  const start = a <= b ? a : b;
  const end = a <= b ? b : a;
  return iso > start && iso < end;
}

export function parseTime12h(value: string | undefined | null): ParsedTime12h | null {
  if (!value || typeof value !== "string") return null;
  const match = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)\s*$/i.exec(value);
  if (!match) return null;
  const rawHour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3]!.toUpperCase() as "AM" | "PM";
  if (rawHour < 1 || rawHour > 12 || minute < 0 || minute > 59) return null;
  let hour24 = rawHour % 12;
  if (period === "PM") hour24 += 12;
  return {
    hour12: rawHour,
    minute,
    period,
    totalMinutes: hour24 * 60 + minute,
  };
}

export function formatTime12h(
  hour12: number,
  minute: number,
  period: "AM" | "PM",
): string {
  const clampedHour = Math.max(1, Math.min(12, Math.trunc(hour12)));
  const clampedMin = ((Math.trunc(minute) % 60) + 60) % 60;
  return `${String(clampedHour).padStart(2, "0")}:${String(clampedMin).padStart(2, "0")} ${period}`;
}

export function totalMinutesToTime12h(totalMinutes: number): string {
  const normalized = ((Math.trunc(totalMinutes) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period: "AM" | "PM" = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return formatTime12h(hour12, minute, period);
}

export function addMinutesToTime12h(
  timeStr: string,
  minutesToAdd: number,
): string {
  const parsed = parseTime12h(timeStr);
  if (!parsed) return "11:00 AM";
  return totalMinutesToTime12h(parsed.totalMinutes + minutesToAdd);
}

export function formatDurationDelta(
  startTime: string,
  endTime: string,
  sameDay = true,
): string | null {
  const start = parseTime12h(startTime);
  const end = parseTime12h(endTime);
  if (!start || !end) return null;
  let diff = end.totalMinutes - start.totalMinutes;
  if (diff <= 0) {
    if (sameDay) return "Next day";
    diff += 1440;
  }
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
