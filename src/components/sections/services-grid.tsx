import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Grid, Icon, Image } from "@/components/primitives";

export type ServiceCardData = {
  slug: string;
  title: string;
  summary: string;
  icon: import("@/lib/schema").Service["icon"];
  image?: import("@/lib/schema").ImageData;
  /** Formatted price ("From ₹6,500"). */
  price?: string;
  /** Formatted duration ("45 min"). */
  duration: string;
};

type ServicesGridProps = {
  services: ServiceCardData[];
  learnMoreLabel: string;
  headingLevel?: 2 | 3;
  hrefFor?: (slug: string) => string;
};

/** Treatment cards: photo, icon, title, summary, duration and price. The whole card is one link. */
export function ServicesGrid({ services, learnMoreLabel, headingLevel = 3, hrefFor = (slug) => `/services/${slug}` }: ServicesGridProps) {
  const Title = `h${headingLevel}` as const;
  return (
    <Grid cols={3}>
      {services.map((service) => (
        <Reveal key={service.slug} className="h-full">
          <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-shadow duration-500 hover:shadow-md">
            {service.image ? (
              <div className="overflow-hidden">
                <Image
                  image={service.image}
                  sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 92vw"
                  className="aspect-[3/2] h-auto w-full object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.04]"
                />
              </div>
            ) : null}
            <div className="relative flex flex-1 flex-col gap-3 p-6">
              <span className="-mt-12 flex size-12 items-center justify-center rounded-2xl border-4 border-card bg-accent text-primary">
                <Icon name={service.icon} className="size-5" />
              </span>
              <Title className="font-heading text-xl font-semibold">
                <Link href={hrefFor(service.slug)} className="after:absolute after:inset-0 after:rounded-3xl">
                  {service.title}
                </Link>
              </Title>
              <p className="text-muted-foreground">{service.summary}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3 text-sm">
                <span className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Icon name="clock" className="size-4" />
                    {service.duration}
                  </span>
                  {service.price ? <span className="font-semibold">{service.price}</span> : null}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-primary" aria-hidden="true">
                  {learnMoreLabel}
                  <Icon name="arrow-right" className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </article>
        </Reveal>
      ))}
    </Grid>
  );
}
