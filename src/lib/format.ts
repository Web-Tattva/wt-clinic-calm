/**
 * Number / date / time formatting with Intl. Client-safe: no imports.
 * Dates are "YYYY-MM-DD" strings and times "HH:MM" (or minutes after midnight) in the
 * business's own time zone, so they are formatted as UTC to avoid any shift.
 */

/** 1500 -> "₹1,500" (en-IN / INR). Whole units, no decimals. */
export function formatMoney(amount: number, locale: string, currency: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

/** "HH:MM" -> minutes after midnight. */
export function toMinutes(time: string): number {
  const [h = "0", m = "0"] = time.split(":");
  return Number(h) * 60 + Number(m);
}

/** Minutes after midnight -> "HH:MM". */
export function toTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "14:30" -> "2:30 pm" (en-IN). */
export function formatTime(time: string | number, locale: string): string {
  const minutes = typeof time === "number" ? time : toMinutes(time);
  const d = new Date(Date.UTC(2000, 0, 1, Math.floor(minutes / 60), minutes % 60));
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(d);
}

function utcDate(date: string): Date {
  const [y = 2000, m = 1, d = 1] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** "2026-12-15" -> e.g. "Tue, 15 Dec" (options decide the parts). */
export function formatDate(date: string, locale: string, options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(utcDate(date));
}

/** Day of week index for a "YYYY-MM-DD" date: 0 = Monday ... 6 = Sunday. */
export function weekdayIndex(date: string): number {
  return (utcDate(date).getUTCDay() + 6) % 7;
}

/** "2026-12-15" + 3 -> "2026-12-18". */
export function addDays(date: string, days: number): string {
  const d = utcDate(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Days since 1970-01-01 for a "YYYY-MM-DD" date. */
export function dayNumber(date: string): number {
  return Math.round(utcDate(date).getTime() / 86_400_000);
}

/** Current date and time in an IANA time zone (the business's, not the visitor's). */
export function nowIn(timeZone: string, at: Date = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}
