import Link from "next/link";

import { Icon } from "@/components/primitives";
import type { Package } from "@/lib/schema";
import { cn } from "@/lib/utils";

type PackageCardProps = {
  pkg: Package;
  /** Formatted price, e.g. "₹2,999". */
  price: string;
  /** Booking link (service preselected). */
  href: string;
  labels: { popular: string; choose: string; includes: string };
};

/** Pricing package / plan card. `highlighted` packages get a soft gradient and a "Most popular" pill. */
export function PackageCard({ pkg, price, href, labels }: PackageCardProps) {
  return (
    <article
      className={cn(
        "relative flex h-full flex-col gap-5 rounded-3xl border p-6 shadow-sm sm:p-7",
        pkg.highlighted
          ? "border-primary/30 bg-gradient-to-b from-accent to-card shadow-md lg:-my-3 lg:py-10"
          : "border-border/70 bg-card",
      )}
    >
      {pkg.highlighted ? (
        <p className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          {labels.popular}
        </p>
      ) : null}
      <div>
        <h3 className="font-heading text-xl font-semibold">{pkg.name}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{pkg.description}</p>
      </div>
      <p className="flex items-baseline gap-2">
        <span className="font-heading text-4xl font-semibold tracking-tight">{price}</span>
        <span className="text-sm text-muted-foreground">{pkg.period}</span>
      </p>
      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{labels.includes}</p>
        <ul className="grid gap-2.5">
          {pkg.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon name="check" className="size-3.5" />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>
      {pkg.note ? <p className="text-xs text-muted-foreground">{pkg.note}</p> : null}
      <Link
        href={href}
        prefetch={false}
        className={cn(
          "mt-auto inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition-colors",
          pkg.highlighted ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border bg-background hover:bg-accent",
        )}
      >
        {labels.choose}
        <span className="sr-only">: {pkg.name}</span>
      </Link>
    </article>
  );
}
