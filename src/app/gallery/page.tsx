import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { nameMaps, SectionList, sharedSections } from "@/components/sections/registry";
import { ResultsSection } from "@/components/sections/results-section";
import { getGallery, getServices, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/gallery";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.gallery;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function GalleryPage() {
  const [site, items, services, shared] = await Promise.all([
    getSite(),
    getGallery(),
    getServices(),
    sharedSections(),
  ]);
  const { ui, features } = site;
  const page = site.pages.gallery;
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          galleryGrid: (ctx) => (
            <ResultsSection
              {...ctx}
              gallery={{
                items,
                mode: site.compliance.beforeAfter,
                labels: ui.gallery,
                sampleLabel: ui.sampleBadge,
                serviceNames: nameMaps(services).serviceNames,
                filters: true,
                lite: features.lite,
                disclaimer: site.compliance.resultsDisclaimer,
              }}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
