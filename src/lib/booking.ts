/**
 * Mock appointment availability. Client-safe (type-only imports).
 *
 * The slot picker computes free slots in the browser from data/availability.json:
 * staff shifts and breaks, holidays, minimum notice and the appointment length.
 * `mockBusyRatio` marks a stable share of slots as taken so the demo looks real.
 * A backend will replace slotsForDay() with an API call that returns real free slots;
 * keep the return shape ({ time, staff[] }) and the UI does not change.
 */
import { addDays, dayNumber, nowIn, toMinutes, toTime, weekdayIndex } from "./format";
import type { Availability, Day } from "./schema";

const DAY_KEYS: Day[] = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export type Slot = { time: string; staff: string[] };
export type Period = "morning" | "afternoon" | "evening";

/** Stable pseudo-random number in [0, 1) for a string (FNV-1a). */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 0x1_0000_0000;
}

/** Bookable dates from today (business time zone), `horizonDays` long. */
export function bookingDays(availability: Availability, timeZone: string, at?: Date): string[] {
  const today = nowIn(timeZone, at).date;
  return Array.from({ length: availability.horizonDays }, (_, i) => addDays(today, i));
}

/**
 * Free start times on `date` for any of `staff`, for an appointment of `duration` minutes.
 * Each slot lists which of those staff members are free then.
 */
export function slotsForDay(
  availability: Availability,
  options: { date: string; staff: string[]; duration: number; timeZone: string; at?: Date },
): Slot[] {
  const { date, staff, duration, timeZone } = options;
  if (availability.closedDates.includes(date)) return [];
  const now = nowIn(timeZone, options.at);
  const earliest = dayNumber(now.date) * 1440 + now.minutes + availability.minNoticeHours * 60;
  const dayStart = dayNumber(date) * 1440;
  const weekday = DAY_KEYS[weekdayIndex(date)] as Day;
  const step = availability.slotMinutes;
  const free = new Map<number, string[]>();

  for (const member of staff) {
    const pattern = availability.staff.find((s) => s.staff === member);
    if (!pattern) continue;
    const breaks = pattern.breaks.map((b) => [toMinutes(b.start), toMinutes(b.end)] as const);
    for (const shift of pattern.shifts.filter((s) => s.days.includes(weekday))) {
      const end = toMinutes(shift.end);
      for (let t = toMinutes(shift.start); t + duration <= end; t += step) {
        if (dayStart + t < earliest) continue;
        if (breaks.some(([bs, be]) => t < be && t + duration > bs)) continue;
        if (hash(`${date}|${t}|${member}`) < availability.mockBusyRatio) continue;
        free.set(t, [...(free.get(t) ?? []), member]);
      }
    }
  }

  return [...free.entries()].sort(([a], [b]) => a - b).map(([t, members]) => ({ time: toTime(t), staff: members }));
}

/** Morning (< 12:00), afternoon (< 17:00) or evening. */
export function periodOf(time: string): Period {
  const m = toMinutes(time);
  return m < 720 ? "morning" : m < 1020 ? "afternoon" : "evening";
}

/** A tiny .ics calendar file (data: URL) for "Add to calendar". */
export function icsHref(event: {
  title: string;
  date: string;
  time: string;
  duration: number;
  timeZone: string;
  location: string;
  description: string;
  uid: string;
}): string {
  const stamp = (date: string, minutes: number) => {
    const day = addDays(date, Math.floor(minutes / 1440)).replaceAll("-", "");
    return `${day}T${toTime(minutes % 1440).replace(":", "")}00`;
  };
  const start = toMinutes(event.time);
  const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Web Tattva//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;TZID=${event.timeZone}:${stamp(event.date, start)}`,
    `DTEND;TZID=${event.timeZone}:${stamp(event.date, start + event.duration)}`,
    `SUMMARY:${esc(event.title)}`,
    `LOCATION:${esc(event.location)}`,
    `DESCRIPTION:${esc(event.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}
