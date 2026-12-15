import { cn } from "@/lib/utils";

type BreathingShapesProps = {
  /** "hero": three large shapes; "header": two smaller ones for page headers and panels. */
  variant?: "hero" | "header";
  className?: string;
};

/**
 * Soft pastel shapes that slowly "breathe" (scale + morph) behind content: the Calm Wellness
 * signature. Pure CSS keyframes (globals.css: [data-breathe]), compositor-only, no JavaScript.
 * Static in lite mode and with prefers-reduced-motion. Decorative: hidden from screen readers.
 * Colours come from the active preset (blob-1/2/3 tokens).
 */
export function BreathingShapes({ variant = "hero", className }: BreathingShapesProps) {
  if (variant === "header") {
    return (
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
        <span data-breathe="" className="absolute -top-24 -right-16 size-72 bg-blob-1/80 blur-2xl sm:size-96" />
        <span data-breathe="slow" className="absolute -bottom-32 left-[8%] size-64 bg-blob-2/70 blur-2xl sm:size-80" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      <span data-breathe="" className="absolute -top-28 -left-24 size-80 bg-blob-1 opacity-90 blur-2xl sm:size-[28rem]" />
      <span data-breathe="slow" className="absolute top-1/3 -right-28 size-72 bg-blob-2 opacity-80 blur-2xl sm:size-[26rem]" />
      <span data-breathe="drift" className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-blob-3 opacity-80 blur-2xl sm:size-96" />
    </div>
  );
}
