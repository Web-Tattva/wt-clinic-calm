import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy } from "@/lib/schema";

import { ServicesGrid, type ServiceCardData } from "./services-grid";
import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type ServicesSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  services: ServiceCardData[];
  learnMoreLabel: string;
  viewAll?: ViewAllLink;
};

export function ServicesSection({ copy, services, learnMoreLabel, viewAll, tone, id }: ServicesSectionProps) {
  if (services.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ServicesGrid services={services} learnMoreLabel={learnMoreLabel} />
      <ViewAll link={viewAll} />
    </Section>
  );
}
