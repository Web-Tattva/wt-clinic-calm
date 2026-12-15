"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, UserRound } from "lucide-react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";

import { CheckboxField, TextareaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { bookingDays, icsHref, periodOf, slotsForDay, type Period, type Slot } from "@/lib/booking";
import { formatDate, formatTime } from "@/lib/format";
import { submitForm } from "@/lib/forms";
import { bookingFormSchema, type Availability, type ImageData, type UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

export type BookingService = {
  slug: string;
  title: string;
  category: string;
  durationMinutes: number;
  /** Formatted price, e.g. "From ₹6,500". */
  price?: string;
  /** Team member slugs who can do it and have shifts. */
  staff: string[];
};

export type BookingStaff = { slug: string; name: string; role: string; image?: ImageData };

type BookingFlowProps = {
  services: BookingService[];
  staff: BookingStaff[];
  availability: Availability;
  timeZone: string;
  locale: string;
  business: { name: string; address: string };
  copy: { booking: UiStrings["booking"]; form: UiStrings["form"]; duration: string };
  /** Reassurance lines in the summary card (site.json pages.book.notes). */
  notes: string[];
  privacy: { label: string; href: string | null };
  /** site.json forms.endpoint (empty = mock response). */
  endpoint: string;
  /** Lite mode: no motion at all. */
  lite?: boolean;
};

const detailsSchema = bookingFormSchema.pick({
  name: true,
  phone: true,
  email: true,
  notes: true,
  firstVisit: true,
  consent: true,
  company: true,
});
type DetailsInput = import("zod").input<typeof detailsSchema>;
type DetailsValues = import("zod").output<typeof detailsSchema>;

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

const ANY = "any";
const DAYS_PER_PAGE = 7;
const PERIODS: Period[] = ["morning", "afternoon", "evening"];
const EASE = [0.33, 1, 0.68, 1] as const;

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

/**
 * Appointment booking: Treatment -> Dentist (or "any") -> Date -> Time -> Details -> Confirmation.
 *
 * The "gentle slot picker": a paged week of days with free-slot counts, then times grouped
 * by morning/afternoon/evening; the selection highlight glides between choices (Framer Motion
 * layout animation) and steps cross-fade. Motion respects prefers-reduced-motion and is off
 * in lite mode. Availability is MOCK (src/lib/booking.ts over data/availability.json) and the
 * submit returns a mock reference (src/lib/forms.ts). Prefill with /book?service=&staff=.
 */
export function BookingFlow(props: BookingFlowProps) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={props.lite ? "always" : "user"} transition={{ duration: 0.45, ease: EASE }}>
        <Flow {...props} />
      </MotionConfig>
    </LazyMotion>
  );
}

function Flow({ services, staff, availability, timeZone, locale, business, copy, notes, privacy, endpoint }: BookingFlowProps) {
  const b = copy.booking;
  const f = copy.form;
  const total = b.steps.length;

  const [step, setStep] = useState(0);
  const [serviceSlug, setServiceSlug] = useState("");
  const [staffSlug, setStaffSlug] = useState(ANY);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<{ reference: string; name: string } | null>(null);
  const [error, setError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const form = useForm<DetailsInput, unknown, DetailsValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { name: "", phone: "", email: "", notes: "", firstVisit: false, consent: false, company: "" },
    mode: "onTouched",
  });

  const service = services.find((s) => s.slug === serviceSlug);
  const eligibleStaff = useMemo(() => staff.filter((p) => service?.staff.includes(p.slug)), [staff, service]);
  const member = staff.find((p) => p.slug === staffSlug);
  const staffForSlots = useMemo(
    () => (staffSlug === ANY ? eligibleStaff.map((p) => p.slug) : [staffSlug]),
    [staffSlug, eligibleStaff],
  );

  // Days and their free slots. Computed in the browser only (depends on "now").
  const isClient = useSyncExternalStore(subscribeNoop, getClientTrue, getServerFalse);
  const days = useMemo(
    () => (isClient ? bookingDays(availability, timeZone) : []),
    [isClient, availability, timeZone],
  );
  const slotsByDay = useMemo(() => {
    const map = new Map<string, Slot[]>();
    if (!service) return map;
    for (const d of days) {
      map.set(d, slotsForDay(availability, { date: d, staff: staffForSlots, duration: service.durationMinutes, timeZone }));
    }
    return map;
  }, [days, service, staffForSlots, availability, timeZone]);
  const slots = date ? (slotsByDay.get(date) ?? []) : [];

  // Prefill from ?service=&staff= (links from treatment pages, staff cards, packages).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = services.find((x) => x.slug === params.get("service"));
    const p = params.get("staff");
    if (!s && !(p && staff.some((x) => x.slug === p))) return;
    const frame = requestAnimationFrame(() => {
      if (s) {
        setServiceSlug(s.slug);
        if (p && s.staff.includes(p)) {
          setStaffSlug(p);
          setStep(2);
        } else {
          setStep(1);
        }
      } else if (p && staff.some((x) => x.slug === p)) {
        setStaffSlug(p);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [services, staff]);

  // Focus the step heading after a step change (not on first render).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step, result]);

  // Choosing a different treatment/dentist clears a date or time that may no longer fit.
  const chooseService = (slug: string) => {
    setServiceSlug(slug);
    const s = services.find((x) => x.slug === slug);
    if (staffSlug !== ANY && !s?.staff.includes(staffSlug)) setStaffSlug(ANY);
    setDate("");
    setTime("");
  };
  const chooseStaff = (slug: string) => {
    setStaffSlug(slug);
    setDate("");
    setTime("");
  };
  const chooseDate = (d: string) => {
    setDate(d);
    setTime("");
  };

  const canContinue = [!!service, !!staffSlug, !!date && slots.length > 0, !!time, true][step] ?? false;

  async function onSubmit(values: DetailsValues) {
    if (!service) return;
    setError(false);
    const res = await submitForm(
      { kind: "booking", input: { ...values, service: service.slug, staff: staffSlug, date, time } },
      endpoint,
    );
    if (res.ok) setResult({ reference: res.reference, name: values.name });
    else setError(true);
  }

  const dateLabel = date ? formatDate(date, locale, { weekday: "long", day: "numeric", month: "long" }) : "";
  const timeLabel = time ? formatTime(time, locale) : "";
  const durationLabel = service ? fill(copy.duration, { minutes: service.durationMinutes }) : "";

  if (result && service) {
    const ics = icsHref({
      title: fill(b.calendarTitle, { service: service.title, name: business.name }),
      date,
      time,
      duration: service.durationMinutes,
      timeZone,
      location: business.address,
      description: `${b.referenceLabel}: ${result.reference}`,
      uid: `${result.reference}@${business.name.replace(/\s+/g, "-").toLowerCase()}`,
    });
    return (
      <m.div
        role="status"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative isolate mx-auto flex max-w-xl flex-col items-center gap-5 overflow-hidden rounded-[2rem] border bg-card px-6 py-10 text-center shadow-md sm:px-10"
      >
        <span aria-hidden="true" data-breathe="" className="absolute -top-16 -right-16 -z-10 size-48 bg-blob-1/70 blur-2xl" />
        <span aria-hidden="true" data-breathe="slow" className="absolute -bottom-20 -left-16 -z-10 size-48 bg-blob-2/60 blur-2xl" />
        <span className="flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
          <Check className="size-8" aria-hidden="true" />
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="font-heading text-3xl font-medium outline-none">
          {b.successTitle}
        </h2>
        <p className="text-muted-foreground">{fill(b.successMessage, { name: result.name, date: dateLabel, time: timeLabel })}</p>
        <dl className="grid w-full gap-2 rounded-2xl bg-accent/60 p-4 text-left text-sm">
          {[
            [b.steps[0], service.title],
            [b.steps[1], member?.name ?? b.anyStaff],
            [b.steps[2], dateLabel],
            [b.steps[3], `${timeLabel} · ${durationLabel}`],
            [b.referenceLabel, result.reference],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="h-12">
            <a href={ics} download={`${result.reference}.ics`}>
              <CalendarPlus className="size-5" aria-hidden="true" />
              {b.addToCalendar}
            </a>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-12"
            onClick={() => {
              form.reset();
              setResult(null);
              setServiceSlug("");
              setStaffSlug(ANY);
              setDate("");
              setTime("");
              setStep(0);
            }}
          >
            {b.startOver}
          </Button>
        </div>
      </m.div>
    );
  }

  const pageDays = days.slice(page * DAYS_PER_PAGE, (page + 1) * DAYS_PER_PAGE);
  const pages = Math.ceil(days.length / DAYS_PER_PAGE);
  const grouped = PERIODS.map((p) => ({ period: p, slots: slots.filter((s) => periodOf(s.time) === p) })).filter((g) => g.slots.length);
  const categories = [...new Set(services.map((s) => s.category))];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_21rem] lg:gap-12">
      <div className="min-w-0">
        {/* Progress */}
        <ol className="mb-8 grid grid-cols-5 gap-1.5 sm:gap-2" aria-label={fill(b.stepOf, { current: step + 1, total })}>
          {b.steps.map((name, i) => (
            <li key={name} aria-current={i === step ? "step" : undefined} className="flex flex-col gap-2">
              <span className="relative h-1.5 overflow-hidden rounded-full bg-muted">
                <m.span
                  className="absolute inset-y-0 left-0 rounded-full bg-primary"
                  initial={false}
                  animate={{ width: i <= step ? "100%" : "0%" }}
                  transition={{ duration: 0.7, ease: EASE }}
                />
              </span>
              <span className={cn("hidden text-xs font-medium sm:block", i === step ? "text-foreground" : "text-muted-foreground")}>{name}</span>
            </li>
          ))}
        </ol>

        <div className="mb-6">
          <p className="text-sm text-muted-foreground">{fill(b.stepOf, { current: step + 1, total })}</p>
          <h2 ref={headingRef} tabIndex={-1} className="font-heading text-2xl font-medium outline-none sm:text-3xl">
            {b.steps[step]}
          </h2>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <m.div key={step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {step === 0 ? (
              <div className="grid gap-6">
                {categories.map((cat) => (
                  <fieldset key={cat} className="grid gap-3">
                    <legend className="mb-1 text-sm font-semibold text-highlight">{cat}</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {services
                        .filter((s) => s.category === cat)
                        .map((s) => (
                          <ChoiceCard
                            key={s.slug}
                            name="booking-service"
                            value={s.slug}
                            checked={serviceSlug === s.slug}
                            onChange={() => chooseService(s.slug)}
                            title={s.title}
                            meta={
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="size-3.5" aria-hidden="true" />
                                  {fill(copy.duration, { minutes: s.durationMinutes })}
                                </span>
                                {s.price ? <span>{s.price}</span> : null}
                              </>
                            }
                          />
                        ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            ) : null}

            {step === 1 ? (
              <fieldset className="grid gap-3 sm:grid-cols-2">
                <legend className="sr-only">{b.steps[1]}</legend>
                <ChoiceCard
                  name="booking-staff"
                  value={ANY}
                  checked={staffSlug === ANY}
                  onChange={() => chooseStaff(ANY)}
                  title={b.anyStaff}
                  meta={<span>{b.anyStaffNote}</span>}
                  media={
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                      <UserRound className="size-6" aria-hidden="true" />
                    </span>
                  }
                />
                {eligibleStaff.map((p) => (
                  <ChoiceCard
                    key={p.slug}
                    name="booking-staff"
                    value={p.slug}
                    checked={staffSlug === p.slug}
                    onChange={() => chooseStaff(p.slug)}
                    title={p.name}
                    meta={<span>{p.role}</span>}
                    media={
                      p.image ? (
                        <NextImage
                          src={p.image.src}
                          alt=""
                          width={96}
                          height={96}
                          sizes="3rem"
                          className="size-12 shrink-0 rounded-full object-cover"
                        />
                      ) : null
                    }
                  />
                ))}
              </fieldset>
            ) : null}

            {step === 2 ? (
              <div className="grid gap-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">
                    {pageDays[0] ? formatDate(pageDays[0], locale, { month: "long", year: "numeric" }) : ""}
                  </p>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="icon-lg" aria-label={b.previousDays} disabled={page === 0} onClick={() => setPage((x) => x - 1)}>
                      <ChevronLeft className="size-5" aria-hidden="true" />
                    </Button>
                    <Button type="button" variant="outline" size="icon-lg" aria-label={b.nextDays} disabled={page >= pages - 1} onClick={() => setPage((x) => x + 1)}>
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <fieldset>
                  <legend className="sr-only">{b.steps[2]}</legend>
                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={page}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      className="grid grid-cols-4 gap-2 sm:grid-cols-7"
                    >
                      {pageDays.map((d) => {
                        const count = slotsByDay.get(d)?.length ?? 0;
                        const closed = availability.closedDates.includes(d);
                        const selected = date === d;
                        return (
                          <label
                            key={d}
                            className={cn(
                              "relative flex min-h-24 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border px-1 py-3 text-center transition-colors duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                              count === 0 ? "cursor-not-allowed bg-muted/50 text-muted-foreground" : "bg-card hover:border-primary/40",
                              selected && "border-transparent text-primary-foreground",
                            )}
                          >
                            {selected ? <m.span layoutId="day-pill" className="absolute inset-0 -z-0 rounded-2xl bg-primary shadow-md" /> : null}
                            <input
                              type="radio"
                              name="booking-date"
                              value={d}
                              checked={selected}
                              disabled={count === 0}
                              onChange={() => chooseDate(d)}
                              className="sr-only"
                            />
                            <span className="relative text-xs font-medium uppercase">{formatDate(d, locale, { weekday: "short" })}</span>
                            <span className="relative font-heading text-2xl leading-none font-semibold">{formatDate(d, locale, { day: "numeric" })}</span>
                            <span className={cn("relative text-[0.7rem]", selected ? "opacity-90" : count ? "text-highlight" : "")}>
                              {closed ? b.closed : count ? fill(b.slotsLeft, { count }) : b.full}
                            </span>
                          </label>
                        );
                      })}
                    </m.div>
                  </AnimatePresence>
                </fieldset>
                {date && slots.length === 0 ? <p className="text-sm text-muted-foreground">{b.noSlots}</p> : null}
              </div>
            ) : null}

            {step === 3 ? (
              <fieldset className="grid gap-6">
                <legend className="sr-only">{b.steps[3]}</legend>
                <p className="-mt-2 text-sm text-muted-foreground">{dateLabel}</p>
                {grouped.length === 0 ? <p className="text-muted-foreground">{b.noSlots}</p> : null}
                {grouped.map((g) => (
                  <div key={g.period} className="grid gap-3">
                    <p className="text-sm font-semibold text-highlight">{b.periods[g.period]}</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
                      {g.slots.map((s) => {
                        const selected = time === s.time;
                        return (
                          <label
                            key={s.time}
                            className={cn(
                              "relative flex h-12 cursor-pointer items-center justify-center rounded-full border bg-card text-sm font-medium transition-colors duration-300 hover:border-primary/40 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                              selected && "border-transparent text-primary-foreground",
                            )}
                          >
                            {selected ? <m.span layoutId="time-pill" className="absolute inset-0 rounded-full bg-primary shadow-md" /> : null}
                            <input
                              type="radio"
                              name="booking-time"
                              value={s.time}
                              checked={selected}
                              onChange={() => setTime(s.time)}
                              className="sr-only"
                            />
                            <span className="relative">{formatTime(s.time, locale)}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </fieldset>
            ) : null}

            {step === 4 ? (
              <form id="booking-details" onSubmit={form.handleSubmit(onSubmit)} noValidate className="relative grid gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField control={form.control} name="name" label={f.labels.name} placeholder={f.placeholders.name} autoComplete="name" errorMessages={f.errors} />
                  <TextField control={form.control} name="phone" type="tel" inputMode="tel" label={f.labels.phone} placeholder={f.placeholders.phone} autoComplete="tel" errorMessages={f.errors} />
                </div>
                <TextField control={form.control} name="email" type="email" inputMode="email" label={f.labels.email} optionalLabel={f.optional} placeholder={f.placeholders.email} autoComplete="email" errorMessages={f.errors} />
                <TextareaField control={form.control} name="notes" label={b.labels.notes} optionalLabel={f.optional} placeholder={b.placeholders.notes} rows={3} errorMessages={f.errors} />
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <input type="text" tabIndex={-1} autoComplete="off" {...form.register("company")} />
                </div>
                <CheckboxField control={form.control} name="firstVisit" label={b.labels.firstVisit} errorMessages={f.errors} />
                <CheckboxField
                  control={form.control}
                  name="consent"
                  errorMessages={f.errors}
                  label={
                    <span>
                      {f.labels.consent}
                      {privacy.href ? (
                        <>
                          {" "}
                          <Link href={privacy.href} className="font-medium underline underline-offset-4">
                            {privacy.label}
                          </Link>
                        </>
                      ) : null}
                    </span>
                  }
                />
                {error ? (
                  <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-medium text-destructive">
                    {f.errorMessage}
                  </p>
                ) : null}
              </form>
            ) : null}
          </m.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-wrap gap-3">
          {step > 0 ? (
            <Button type="button" variant="outline" size="lg" className="h-12" onClick={() => setStep((s) => s - 1)}>
              {b.back}
            </Button>
          ) : null}
          {/* Distinct keys: React must not reuse "Continue" as the submit button. */}
          {step < total - 1 ? (
            <Button key="next" type="button" size="lg" className="h-12 flex-1 sm:flex-none sm:px-10" disabled={!canContinue} onClick={() => setStep((s) => s + 1)}>
              {b.next}
            </Button>
          ) : (
            <Button key="submit" type="submit" form="booking-details" size="lg" className="h-12 flex-1 sm:flex-none sm:px-10" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? b.submitting : b.submit}
            </Button>
          )}
        </div>
      </div>

      {/* Summary */}
      <aside className="order-first h-fit rounded-[1.75rem] border bg-gradient-to-b from-accent/70 to-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-[calc(var(--wt-header)+1.5rem)] lg:order-none" aria-live="polite">
        <h2 className="font-heading text-lg font-semibold">{b.summaryTitle}</h2>
        {service ? (
          <dl className="mt-4 grid gap-3 text-sm">
            {(
              [
                [b.steps[0], service.title, 0],
                [b.steps[1], member?.name ?? b.anyStaff, 1],
                [b.steps[2], dateLabel, 2],
                [b.steps[3], time ? `${timeLabel} · ${durationLabel}` : "", 3],
              ] as const
            ).map(([k, v, i]) => (
              <div key={k} className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="flex items-center gap-2 text-right font-medium">
                  {v || "—"}
                  {v && i < step ? (
                    <button type="button" onClick={() => setStep(i)} className="text-xs font-medium text-primary underline-offset-4 hover:underline">
                      {b.edit}
                      <span className="sr-only">: {k}</span>
                    </button>
                  ) : null}
                </dd>
              </div>
            ))}
            {service.price ? (
              <div className="mt-1 flex items-baseline justify-between gap-3 border-t pt-3">
                <dt className="text-muted-foreground">{copy.booking.payAtClinic}</dt>
                <dd className="font-heading text-xl font-semibold">{service.price}</dd>
              </div>
            ) : null}
          </dl>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">{b.summaryEmpty}</p>
        )}
        {notes.length ? (
          <ul className="mt-5 hidden gap-2 border-t pt-4 text-sm text-muted-foreground lg:grid">
            {notes.map((n) => (
              <li key={n} className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                {n}
              </li>
            ))}
          </ul>
        ) : null}
      </aside>
    </div>
  );
}

function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  title,
  meta,
  media,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  meta?: React.ReactNode;
  media?: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "relative flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border bg-card p-4 transition-[border-color,box-shadow,background-color] duration-500 ease-brand hover:border-primary/40 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
        checked && "border-primary bg-accent/60 shadow-md",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      {media}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-medium">{title}</span>
        {meta ? <span className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">{meta}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300",
          checked ? "border-primary bg-primary text-primary-foreground" : "border-input",
        )}
      >
        {checked ? <Check className="size-3.5" /> : null}
      </span>
    </label>
  );
}
