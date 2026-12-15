import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { PriceListSection } from "@/components/sections/price-list-section";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getServices, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { durationLabel, servicePrice } from "@/lib/site-utils";

const PATH = "/pricing";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.pricing;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function PricingPage() {
  const [site, services, shared] = await Promise.all([getSite(), getServices(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.pricing;
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];

  const categories = [...new Set(services.map((s) => s.category))];
  const groups = categories.map((category) => ({
    category,
    rows: services
      .filter((s) => s.category === category)
      .map((s) => ({
        slug: s.slug,
        title: s.title,
        duration: durationLabel(site, s.durationMinutes),
        price: servicePrice(site, s),
      })),
  }));

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          priceList: (ctx) => (
            <PriceListSection
              {...ctx}
              copy={page.priceList}
              groups={groups}
              labels={{
                treatment: ui.pricing.treatment,
                duration: ui.pricing.duration,
                price: ui.pricing.price,
              }}
              note={page.note}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
