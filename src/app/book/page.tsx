import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { BookingSection } from "@/components/sections/booking-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getAvailability, getLegalPages, getServices, getSite, getTeam } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatAddress, servicePrice } from "@/lib/site-utils";

const PATH = "/book";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.book;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function BookPage() {
  const [site, services, team, availability, legalPages, shared] = await Promise.all([
    getSite(),
    getServices(),
    getTeam(),
    getAvailability(),
    getLegalPages(),
    sharedSections(),
  ]);
  const { ui, features } = site;
  const page = site.pages.book;
  const privacy = legalPages.find((p) => p.key === "privacy");
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];

  const staffWithShifts = new Set(availability.staff.map((a) => a.staff));
  const bookingServices = services.map((s) => ({
    slug: s.slug,
    title: s.title,
    category: s.category,
    durationMinutes: s.durationMinutes,
    price: servicePrice(site, s),
    staff: team.filter((m) => m.services.includes(s.slug) && staffWithShifts.has(m.slug)).map((m) => m.slug),
  }));

  const bookingStaff = team
    .filter((m) => staffWithShifts.has(m.slug))
    .map((m) => ({ slug: m.slug, name: m.name, role: m.role, image: m.image }));

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          booking: (ctx) => (
            <BookingSection
              {...ctx}
              flow={{
                services: bookingServices,
                staff: bookingStaff,
                availability,
                timeZone: site.contact.timeZone,
                locale: site.locale,
                business: { name: site.business.name, address: formatAddress(site) },
                copy: { booking: ui.booking, form: ui.form, duration: ui.services.duration },
                notes: page.notes,
                privacy: { label: ui.cookie.policyLink, href: privacy ? `/legal/${privacy.slug}` : null },
                endpoint: site.forms.endpoint,
                lite: features.lite,
              }}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
