import Link from "next/link";

import { Badge, Button, Heading, Icon, Image, Section } from "@/components/primitives";
import { bookPath } from "@/lib/routes";
import type { Service, Site } from "@/lib/schema";
import { durationLabel, servicePrice, telHref } from "@/lib/site-utils";

import type { SectionBaseProps } from "./types";

type ServiceDetailProps = SectionBaseProps & {
  service: Service;
  copy: Site["pages"]["services"]["detail"];
  site: Site;
};

/** Treatment page body: photo, description, what's included, and a booking card with price and duration. */
export function ServiceDetail({ service, copy, site, tone, id }: ServiceDetailProps) {
  const { ui } = site;
  const price = servicePrice(site, service);
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <article className="flex flex-col gap-6">
          {service.image ? (
            <Image
              image={service.image}
              preload
              sizes="(min-width: 1024px) 60vw, 92vw"
              className="h-auto w-full rounded-[2rem] border object-cover shadow-sm"
            />
          ) : null}
          {service.description.map((p) => (
            <p key={p} className="text-lg leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
          {service.features.length > 0 ? (
            <div>
              <Heading id={id} level={2} size="md" className="mb-4">
                {copy.featuresTitle}
              </Heading>
              <ul className="grid gap-3 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                      <Icon name="check" className="size-3.5" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <Link href="/services" className="inline-flex items-center gap-2 self-start text-sm font-medium text-primary hover:underline">
            <Icon name="arrow-right" className="size-4 rotate-180" />
            {ui.backToServices}
          </Link>
        </article>

        <aside className="flex h-fit flex-col gap-5 rounded-[1.75rem] border bg-gradient-to-b from-accent/70 to-card p-6 shadow-sm lg:sticky lg:top-[calc(var(--wt-header)+1.5rem)]">
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm text-muted-foreground">{ui.services.durationTitle}</dt>
              <dd className="mt-1 flex items-center gap-1.5 font-semibold">
                <Icon name="clock" className="size-4 text-primary" />
                {durationLabel(site, service.durationMinutes)}
              </dd>
            </div>
            {price ? (
              <div>
                <dt className="text-sm text-muted-foreground">{ui.services.priceTitle}</dt>
                <dd className="mt-1">
                  <Badge variant="secondary" className="px-3 py-1 text-base font-semibold">
                    {price}
                  </Badge>
                </dd>
              </div>
            ) : null}
          </dl>
          <p className="text-xs text-muted-foreground">{copy.priceNote}</p>
          <div>
            <Heading level={2} size="md">
              {copy.ctaTitle}
            </Heading>
            {copy.ctaSubtitle ? <p className="mt-2 text-muted-foreground">{copy.ctaSubtitle}</p> : null}
          </div>
          <div className="grid gap-3">
            {service.bookable ? (
              <Button asChild size="lg" className="h-12">
                <Link href={bookPath({ service: service.slug })} prefetch={false}>
                  <Icon name="calendar-check" className="size-5" />
                  {site.nav.cta.label}
                </Link>
              </Button>
            ) : null}
            <Button asChild size="lg" variant="outline" className="h-12 bg-background">
              <a href={telHref(site.contact.phone)}>
                <Icon name="phone" className="size-4" />
                {ui.callNow} {site.contact.phone}
              </a>
            </Button>
          </div>
        </aside>
      </div>
    </Section>
  );
}
