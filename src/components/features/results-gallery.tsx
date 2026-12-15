"use client";

import { EyeOff } from "lucide-react";
import { useId, useMemo, useState } from "react";

import { Image } from "@/components/primitives/image";
import type { GalleryItem, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import { BeforeAfterSlider } from "./before-after-slider";

type ResultsGalleryProps = {
  items: GalleryItem[];
  /** site.json compliance.beforeAfter: "hidden" (default off), "shown" (default on) or "off" (never). */
  mode: "hidden" | "shown" | "off";
  labels: UiStrings["gallery"];
  sampleLabel: string;
  /** service slug -> name, for the filter chips and captions. */
  serviceNames: Record<string, string>;
  /** Show filter chips by treatment. */
  filters?: boolean;
  /** Lite mode: static before/after pairs instead of sliders. */
  lite?: boolean;
  /** Shown under the grid, e.g. "Results vary". */
  disclaimer?: string;
};

/**
 * Results gallery with a compliance toggle for before/after photos.
 * Clinical before/after pairs stay hidden behind a calm placeholder until the visitor turns
 * the switch on (mode "hidden"), as many medical advertising rules expect. Ordinary photos
 * (rooms, equipment) always show. With mode "off" pairs are removed and the switch is not rendered.
 */
export function ResultsGallery({ items, mode, labels, sampleLabel, serviceNames, filters = false, lite = false, disclaimer }: ResultsGalleryProps) {
  const [show, setShow] = useState(mode === "shown");
  const [filter, setFilter] = useState<string>("");
  const switchId = useId();

  const visible = useMemo(() => items.filter((i) => mode !== "off" || i.kind === "photo"), [items, mode]);
  const services = useMemo(
    () => [...new Set(visible.map((i) => i.service).filter((s): s is string => !!s && !!serviceNames[s]))],
    [visible, serviceNames],
  );
  const shown = filter ? visible.filter((i) => i.service === filter) : visible;
  const hasPairs = visible.some((i) => i.kind === "beforeAfter");

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {filters && services.length > 1 ? (
          <div role="group" aria-label={labels.filterLabel} className="flex flex-wrap gap-2">
            {[{ slug: "", name: labels.filterAll }, ...services.map((s) => ({ slug: s, name: serviceNames[s] ?? s }))].map((s) => (
              <button
                key={s.slug || "all"}
                type="button"
                aria-pressed={filter === s.slug}
                onClick={() => setFilter(s.slug)}
                className="h-10 rounded-full border px-4 text-sm font-medium transition-colors duration-300 hover:bg-accent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {s.name}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        {hasPairs && mode !== "off" ? (
          <label htmlFor={switchId} className="flex min-h-10 cursor-pointer items-center gap-3 self-start rounded-full border bg-card py-1.5 pr-4 pl-1.5 text-sm font-medium shadow-sm sm:self-auto">
            <button
              id={switchId}
              type="button"
              role="switch"
              aria-checked={show}
              onClick={() => setShow((v) => !v)}
              className={cn(
                "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-500 ease-brand",
                show ? "bg-primary" : "bg-muted-foreground/30",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1 left-1 size-5 rounded-full bg-background shadow-sm transition-transform duration-500 ease-brand",
                  show && "translate-x-5",
                )}
              />
            </button>
            {labels.toggle}
          </label>
        ) : null}
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((item) => (
          <li key={item.slug} className="flex flex-col gap-3">
            <div className="relative">
              {item.kind === "photo" ? (
                <Image
                  image={item.image}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                  className="aspect-[4/3] h-auto w-full rounded-3xl border object-cover"
                />
              ) : show ? (
                lite ? (
                  <div className="grid grid-cols-2 gap-1 overflow-hidden rounded-3xl border">
                    {([["before", item.before], ["after", item.after]] as const).map(([k, img]) => (
                      <figure key={k} className="relative">
                        <Image image={img} sizes="(min-width: 1024px) 15vw, 46vw" className="aspect-[3/4] h-auto w-full object-cover" />
                        <figcaption className="absolute top-2 left-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold">
                          {labels[k]}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                ) : (
                  <BeforeAfterSlider
                    before={item.before}
                    after={item.after}
                    labels={{ label: labels.sliderLabel, before: labels.before, after: labels.after }}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                  />
                )
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed bg-gradient-to-br from-hero-from to-hero-to p-6 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-background/80 text-primary">
                    <EyeOff className="size-5" aria-hidden="true" />
                  </span>
                  <p className="font-medium">{labels.hiddenTitle}</p>
                  <p className="max-w-xs text-sm text-muted-foreground">{labels.hiddenMessage}</p>
                  <button
                    type="button"
                    onClick={() => setShow(true)}
                    className="h-10 rounded-full border bg-background px-4 text-sm font-medium transition-colors hover:bg-accent"
                  >
                    {labels.show}
                    <span className="sr-only">: {item.title}</span>
                  </button>
                </div>
              )}
              {item.sample ? (
                <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-background/90 px-2.5 py-0.5 text-xs font-medium">
                  {sampleLabel}
                </span>
              ) : null}
            </div>
            <div>
              <p className="font-heading text-lg font-semibold">{item.title}</p>
              {item.caption ? <p className="text-sm text-muted-foreground">{item.caption}</p> : null}
            </div>
          </li>
        ))}
      </ul>
      {disclaimer ? <p className="text-center text-xs text-muted-foreground">{disclaimer}</p> : null}
    </div>
  );
}
