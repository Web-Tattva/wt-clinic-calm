import { ResultsGallery } from "@/components/features/results-gallery";
import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy } from "@/lib/schema";

import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type ResultsSectionProps = SectionBaseProps & {
  /** Omit on the gallery page (the page header is the heading). */
  copy?: SectionCopy;
  gallery: React.ComponentProps<typeof ResultsGallery>;
  viewAll?: ViewAllLink;
};

/** Results gallery section (photos + before/after pairs behind the compliance toggle). */
export function ResultsSection({ copy, gallery, viewAll, tone, id }: ResultsSectionProps) {
  if (gallery.items.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={copy ? id : undefined}>
      {copy ? <SectionHeading id={id} {...copy} /> : null}
      <ResultsGallery {...gallery} />
      <ViewAll link={viewAll} />
    </Section>
  );
}
