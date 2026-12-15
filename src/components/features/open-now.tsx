"use client";

import { useEffect, useState } from "react";

import { formatTime, nowIn, toMinutes, weekdayIndex } from "@/lib/format";
import { cn } from "@/lib/utils";

type Hours = { days: string[]; opens: string; closes: string }[];

type OpenNowProps = {
  hours: Hours;
  /** IANA time zone of the business (site.json contact.timeZone). */
  timeZone: string;
  locale: string;
  /** ui.openNow + day names (Mo..Su). */
  labels: { open: string; closed: string; closesAt: string; opensAt: string; opensOn: string; checking: string };
  dayNames: Record<string, string>;
  className?: string;
};

const DAY_KEYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

type Status = { open: boolean; detail: string };

/** Open/closed status in the business's time zone, with the next change ("Closes at 2:00 pm"). */
function computeStatus({ hours, timeZone, locale, labels, dayNames }: Omit<OpenNowProps, "className">): Status {
  const now = nowIn(timeZone);
  const today = weekdayIndex(now.date);
  const fill = (t: string, vars: Record<string, string>) => t.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
  // Intervals for a weekday offset (0 = today), as [start, end] minutes from today's midnight.
  const intervals = (offset: number) => {
    const key = DAY_KEYS[(today + offset) % 7] as string;
    return hours
      .filter((h) => h.days.includes(key))
      .map((h) => {
        const start = toMinutes(h.opens);
        let end = toMinutes(h.closes);
        if (end <= start) end += 1440; // closes after midnight
        return [offset * 1440 + start, offset * 1440 + end] as const;
      })
      .sort((a, b) => a[0] - b[0]);
  };
  const t = now.minutes;
  const current = [...intervals(-1 + 7).map(([s, e]) => [s - 7 * 1440, e - 7 * 1440] as const), ...intervals(0)].find(
    ([s, e]) => t >= s && t < e,
  );
  if (current) return { open: true, detail: fill(labels.closesAt, { time: formatTime(current[1] % 1440, locale) }) };

  for (let offset = 0; offset < 8; offset++) {
    const next = intervals(offset).find(([s]) => s > t);
    if (next) {
      const time = formatTime(next[0] % 1440, locale);
      return {
        open: false,
        detail:
          offset === 0
            ? fill(labels.opensAt, { time })
            : fill(labels.opensOn, { time, day: dayNames[DAY_KEYS[(today + offset) % 7] as string] ?? "" }),
      };
    }
  }
  return { open: false, detail: "" };
}

/**
 * "Open now" hours widget. Status depends on the current time, so it is computed in the browser
 * after hydration (the static HTML shows a neutral "Checking hours…") and refreshed every minute.
 */
export function OpenNow({ className, ...props }: OpenNowProps) {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const update = () => setStatus(computeStatus(props));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
    // props come from static JSON and never change after render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <p className={cn("inline-flex items-center gap-2.5 text-sm", className)} aria-live="polite">
      <span className="relative flex size-2.5" aria-hidden="true">
        {status?.open ? (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-50 [animation-duration:2.5s]" />
        ) : null}
        <span
          className={cn(
            "relative inline-flex size-2.5 rounded-full",
            status === null ? "bg-muted-foreground/40" : status.open ? "bg-success" : "bg-destructive/70",
          )}
        />
      </span>
      {status === null ? (
        <span className="text-muted-foreground">{props.labels.checking}</span>
      ) : (
        <span>
          <span className="font-semibold">{status.open ? props.labels.open : props.labels.closed}</span>
          {status.detail ? <span className="text-muted-foreground"> · {status.detail}</span> : null}
        </span>
      )}
    </p>
  );
}
