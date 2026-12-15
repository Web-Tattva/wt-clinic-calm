import type { Metadata } from "next";

import { HeroSection } from "@/components/sections/hero-section";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.home;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: "/" });
}

export default async function HomePage() {
  const [site, shared] = await Promise.all([getSite(), sharedSections()]);
  const page = site.pages.home;

  return (
    <SectionList
      order={page.sections}
      sections={{
        ...shared,
        hero: () => <HeroSection hero={page.hero} externalLabel={site.ui.externalLinkSuffix} />,
      }}
    />
  );
}
