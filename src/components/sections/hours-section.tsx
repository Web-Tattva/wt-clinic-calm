import { OpenNow } from "@/components/features/open-now";
import { Button, Icon, Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy, Site } from "@/lib/schema";
import { directionsHref, formatAddress, hoursRows, telHref } from "@/lib/site-utils";

import type { SectionBaseProps } from "./types";

/** Opening hours with the live "Open now" status, address and quick actions. */
export function HoursSection({ copy, site, tone, id }: SectionBaseProps & { copy: SectionCopy; site: Site }) {
  const { ui, contact } = site;
  const rows = hoursRows(site, ui);
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading id={id} {...copy} align="left" className="mb-6 lg:mb-6" />
          <OpenNow
            hours={contact.hours}
            timeZone={contact.timeZone}
            locale={site.locale}
            labels={ui.openNow}
            dayNames={ui.days}
            className="rounded-full border bg-card px-4 py-2.5 shadow-sm"
          />
          <address className="mt-6 flex items-start gap-3 not-italic text-muted-foreground">
            <Icon name="map-pin" className="mt-0.5 text-primary" />
            {formatAddress(site)}
          </address>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12">
              <a href={directionsHref(site)} target="_blank" rel="noopener noreferrer">
                <Icon name="navigation" className="size-4" />
                {ui.getDirections}
                <span className="sr-only"> {ui.externalLinkSuffix}</span>
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12">
              <a href={telHref(contact.phone)}>
                <Icon name="phone" className="size-4" />
                {contact.phone}
              </a>
            </Button>
          </div>
        </div>
        <div className="rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
          <table className="w-full text-sm sm:text-base">
            <caption className="sr-only">{ui.contactInfo.hours}</caption>
            <tbody>
              {rows.map((row) => (
                <tr key={row.day} className="border-b border-border/70 last:border-0">
                  <th scope="row" className="py-3 pr-4 text-left font-medium">
                    {row.label}
                  </th>
                  <td className={row.closed ? "py-3 text-right text-muted-foreground" : "py-3 text-right"}>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {contact.hoursNote ? <p className="mt-4 text-sm text-muted-foreground">{contact.hoursNote}</p> : null}
        </div>
      </div>
    </Section>
  );
}
