import { PackageCard } from "@/components/features/package-card";
import { Reveal } from "@/components/motion/reveal";
import { Section, SectionHeading } from "@/components/primitives";
import type { Package, SectionCopy } from "@/lib/schema";
import { cn } from "@/lib/utils";

import type { SectionBaseProps } from "./types";

type PackagesSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  packages: (Package & { priceLabel: string; href: string })[];
  labels: { popular: string; choose: string; includes: string };
};

/** Pricing packages / plans in cards. */
export function PackagesSection({ copy, packages, labels, tone, id }: PackagesSectionProps) {
  if (packages.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <div className={cn("grid items-stretch gap-6 pt-3", packages.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {packages.map((pkg) => (
          <Reveal key={pkg.slug} className="h-full">
            <PackageCard pkg={pkg} price={pkg.priceLabel} href={pkg.href} labels={labels} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
