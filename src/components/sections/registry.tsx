/**
 * Section registry: lets site.json reorder sections per page.
 *
 * Every page lists its sections, in order, in site.json `pages.<page>.sections`
 * (allowed keys are validated in src/lib/schema.ts: SHARED_SECTION_KEYS + PAGE_SECTION_KEYS).
 * A page builds a map of key -> render function and hands it to <SectionList>:
 *
 *   const shared = await sharedSections({ service });
 *   <SectionList order={page.sections} sections={{ ...shared, detail: (ctx) => <ServiceDetail {...ctx} ... /> }} />
 *
 * SectionList alternates the background tone (default / surface) by position, so any order
 * looks right. Sections with no data render nothing.
 */
import { Fragment, type ReactNode } from "react";

import {
  getFaqs,
  getFeaturedServices,
  getGallery,
  getPackages,
  getPaymentOptions,
  getPosts,
  getProcessSteps,
  getServices,
  getSite,
  getStats,
  getTeam,
  getTestimonials,
  getTrustBadges,
} from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";
import { bookPath } from "@/lib/routes";
import type { Package, Post, Service, SharedSectionKey, Site, TeamMember } from "@/lib/schema";
import { durationLabel, servicePrice } from "@/lib/site-utils";
import { fillTemplate } from "@/lib/template";

import { AboutSection } from "./about-section";
import { BlogSection } from "./blog-section";
import { CtaSection } from "./cta-section";
import { FaqSection } from "./faq-section";
import { HoursSection } from "./hours-section";
import { PackagesSection } from "./packages-section";
import { PaymentsSection } from "./payments-section";
import { ProcessSteps } from "./process-steps";
import { ResultsSection } from "./results-section";
import { ReviewsSection } from "./reviews-section";
import type { ServiceCardData } from "./services-grid";
import { ServicesSection } from "./services-section";
import { StatsSection } from "./stats-section";
import { TeamSection } from "./team-section";
import { TrustBadges } from "./trust-badges";
import type { SectionTone } from "./types";

export type SectionContext = { tone: SectionTone; id: string };
export type SectionRender = (ctx: SectionContext) => ReactNode;

/** Renders sections in the order given by site.json. */
export function SectionList<K extends string>({ order, sections }: { order: readonly K[]; sections: Record<K, SectionRender> }) {
  return (
    <>
      {order.map((key, i) => (
        <Fragment key={key}>{sections[key]({ tone: i % 2 === 1 ? "surface" : "default", id: `section-${key}` })}</Fragment>
      ))}
    </>
  );
}

/** Lookup map used by reviews and gallery captions. */
export function nameMaps(services: Service[]) {
  return {
    serviceNames: Object.fromEntries(services.map((s) => [s.slug, s.title])),
  };
}

export function serviceCards(site: Site, services: Service[]): ServiceCardData[] {
  return services.map((s) => ({
    slug: s.slug,
    title: s.title,
    summary: s.summary,
    icon: s.icon,
    image: s.image,
    price: servicePrice(site, s),
    duration: durationLabel(site, s.durationMinutes),
  }));
}

export function packageCards(site: Site, packages: Package[]): (Package & { priceLabel: string; href: string })[] {
  return packages.map((pkg) => {
    const formatted = formatMoney(pkg.price, site.locale, site.currency);
    return {
      ...pkg,
      priceLabel: pkg.period ? `${formatted} / ${pkg.period}` : formatted,
      href: bookPath({ service: pkg.service }),
    };
  });
}

export function postCards(site: Site, posts: Post[]): { post: Post; meta: string }[] {
  return posts.map((post) => {
    const date = formatDate(post.date, site.locale, { day: "numeric", month: "short", year: "numeric" });
    const reading = fillTemplate(site.ui.blog.readingTime, { minutes: String(post.readingMinutes) });
    return { post, meta: `${date} · ${reading}` };
  });
}

type SharedOptions = {
  /** Service page context: filters team, results, reviews, FAQs and preselects service in team book links. */
  service?: Service;
  /** Team member context: filters reviews to this specialist. */
  teamMember?: TeamMember;
  /** Show every service instead of featured ones (services index page). */
  allServices?: boolean;
  /** Show every team member. */
  allTeam?: boolean;
};

/** Render functions for every shared section, with data loaded from src/lib/data.ts. */
export async function sharedSections(options: SharedOptions = {}): Promise<Record<SharedSectionKey, SectionRender>> {
  const { service, teamMember, allServices, allTeam } = options;
  const [site, services, featured, team, badges, steps, packages, gallery, stats, allReviews, payments, allFaqs, posts] =
    await Promise.all([
      getSite(),
      getServices(),
      getFeaturedServices(),
      getTeam(),
      getTrustBadges(),
      getProcessSteps(),
      getPackages(),
      getGallery(),
      getStats(),
      getTestimonials(),
      getPaymentOptions(),
      getFaqs(),
      getPosts(),
    ]);
  const { ui, blocks, features } = site;
  const { serviceNames } = nameMaps(services);

  // Context filters fall back to the full list, so a section is never empty just because
  // nothing is tagged for this service or team member yet.
  const pick = <T,>(all: T[], filtered: T[]) => (filtered.length ? filtered : all);

  const shownServices = allServices ? services : featured.length ? featured : services;
  const shownTeam = service
    ? pick(team, team.filter((m) => m.services.includes(service.slug)))
    : allTeam
      ? team
      : team;
  const shownGallery = service ? pick(gallery, gallery.filter((g) => g.service === service.slug)) : gallery;
  const reviews =
    service || teamMember
      ? pick(
          allReviews,
          allReviews.filter(
            (r) => (!service || r.service === service.slug) && (!teamMember || r.staff === teamMember.slug),
          ),
        )
      : allReviews;
  const faqs = service ? pick(allFaqs, allFaqs.filter((f) => f.services?.includes(service.slug))) : allFaqs;

  return {
    about: (ctx) => <AboutSection {...ctx} copy={blocks.about} externalLabel={ui.externalLinkSuffix} />,
    trustBadges: (ctx) => <TrustBadges {...ctx} copy={blocks.trustBadges} badges={badges} />,
    services: (ctx) => (
      <ServicesSection
        {...ctx}
        copy={blocks.services}
        services={serviceCards(
          site,
          shownServices.filter((s) => s.slug !== service?.slug),
        )}
        learnMoreLabel={ui.learnMore}
        viewAll={shownServices.length < services.length ? { label: ui.viewAll, href: "/services" } : undefined}
      />
    ),
    team: (ctx) => (
      <TeamSection
        {...ctx}
        copy={blocks.team}
        team={shownTeam}
        labels={{
          viewProfile: ui.team.viewProfile,
          bookWith: ui.team.bookWith,
          experience: ui.team.experience,
          sample: ui.sampleBadge,
        }}
        service={service?.slug}
        viewAll={shownTeam.length < team.length ? { label: ui.viewAll, href: "/team" } : undefined}
      />
    ),
    process: (ctx) => <ProcessSteps {...ctx} copy={blocks.process} steps={steps} />,
    packages: (ctx) => (
      <PackagesSection
        {...ctx}
        copy={blocks.packages}
        packages={packageCards(site, packages)}
        labels={{ popular: ui.pricing.popular, choose: ui.pricing.choose, includes: ui.pricing.includes }}
      />
    ),
    results: (ctx) => (
      <ResultsSection
        {...ctx}
        copy={blocks.results}
        gallery={{
          items: shownGallery.slice(0, 6),
          mode: site.compliance.beforeAfter,
          labels: ui.gallery,
          sampleLabel: ui.sampleBadge,
          serviceNames,
          lite: features.lite,
          disclaimer: site.compliance.resultsDisclaimer,
        }}
        viewAll={shownGallery.length > 0 ? { label: ui.viewAll, href: "/gallery" } : undefined}
      />
    ),
    stats: (ctx) => <StatsSection {...ctx} copy={blocks.stats} stats={stats} />,
    reviews: (ctx) => (
      <ReviewsSection
        {...ctx}
        copy={blocks.reviews}
        reviews={reviews}
        sampleLabel={ui.sampleBadge}
        serviceNames={serviceNames}
        limit={6}
        viewAll={{ label: ui.viewAll, href: "/reviews" }}
      />
    ),
    payments: (ctx) => (
      <PaymentsSection {...ctx} copy={blocks.payments} options={payments} sampleLabel={ui.sampleBadge} />
    ),
    hours: (ctx) => <HoursSection {...ctx} copy={blocks.hours} site={site} />,
    faq: (ctx) => (
      <FaqSection
        {...ctx}
        copy={blocks.faq}
        faqs={faqs}
        limit={service ? undefined : 6}
        viewAll={service ? undefined : { label: ui.viewAll, href: "/faq" }}
      />
    ),
    blog: (ctx) => (
      <BlogSection
        {...ctx}
        copy={blocks.blog}
        posts={postCards(site, posts.slice(0, 3))}
        viewAll={posts.length > 3 ? { label: ui.viewAll, href: "/blog" } : undefined}
      />
    ),
    cta: (ctx) => <CtaSection {...ctx} copy={blocks.cta} externalLabel={ui.externalLinkSuffix} />,
  };
}
