/**
 * pnpm validate
 *
 * Validates content/*.json and data/*.json against the zod schemas in src/lib/schema.ts,
 * then runs cross-file checks. Exits with code 1 on any error. Runs before every build.
 *
 * "Live mode" = demoBadge.enabled is false (a real client site). Live mode adds checks
 * that block shipping placeholder content (sample reviews, example.com, ...).
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { postPath, servicePath, STATIC_ROUTES, teamPath } from "../src/lib/routes";
import {
  availabilitySchema,
  faqsSchema,
  gallerySchema,
  legalSchema,
  packagesSchema,
  paymentsSchema,
  postsSchema,
  processSchema,
  servicesSchema,
  siteSchema,
  statsSchema,
  teamSchema,
  testimonialsSchema,
  trustBadgesSchema,
  type ImageData,
} from "../src/lib/schema";
import { fillTemplate } from "../src/lib/template";

const root = process.cwd();
const errors: string[] = [];
const warnings: string[] = [];

function load<T extends z.ZodType>(file: string, schema: T): z.output<T> | undefined {
  const path = join(root, file);
  if (!existsSync(path)) {
    errors.push(`${file}: file is missing`);
    return undefined;
  }
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    errors.push(`${file}: invalid JSON: ${(error as Error).message}`);
    return undefined;
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    errors.push(`${file}:\n${z.prettifyError(result.error)}`);
    return undefined;
  }
  return result.data;
}

const site = load("content/site.json", siteSchema);
const legal = load("content/legal.json", legalSchema);
const services = load("data/services.json", servicesSchema);
const team = load("data/team.json", teamSchema);
const testimonials = load("data/testimonials.json", testimonialsSchema);
const faqs = load("data/faqs.json", faqsSchema);
const stats = load("data/stats.json", statsSchema);
const badges = load("data/trust-badges.json", trustBadgesSchema);
const process_ = load("data/process.json", processSchema);
const packages = load("data/packages.json", packagesSchema);
const payments = load("data/payments.json", paymentsSchema);
const gallery = load("data/gallery.json", gallerySchema);
const availability = load("data/availability.json", availabilitySchema);
const posts = load("data/posts.json", postsSchema);

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

function checkImage(file: string, image: ImageData | undefined) {
  if (!image || !image.src.startsWith("/")) return;
  if (!existsSync(join(root, "public", image.src))) {
    errors.push(`${file}: image not found in /public: ${image.src}`);
  }
}

if (
  site && legal && services && team && testimonials && faqs && stats && badges && process_ &&
  packages && payments && gallery && availability && posts
) {
  const live = !site.demoBadge.enabled;

  // Slugs and uniqueness
  const unique = (file: string, slugs: string[]) => {
    for (const slug of duplicates(slugs)) errors.push(`${file}: duplicate slug "${slug}"`);
  };
  unique("data/services.json", services.map((s) => s.slug));
  unique("data/team.json", team.map((t) => t.slug));
  unique("data/packages.json", packages.map((p) => p.slug));
  unique("data/gallery.json", gallery.map((g) => g.slug));
  unique("data/posts.json", posts.map((p) => p.slug));
  unique("content/legal.json", legal.pages.map((p) => p.slug));
  for (const q of duplicates(faqs.map((f) => f.question))) {
    errors.push(`data/faqs.json: duplicate question "${q}"`);
  }

  // Cross-references between data files
  const serviceSlugs = new Set(services.map((s) => s.slug));
  const teamSlugs = new Set(team.map((t) => t.slug));
  const ref = (file: string, kind: "service" | "team member", value: string | undefined) => {
    if (value === undefined) return;
    const known = kind === "service" ? serviceSlugs : teamSlugs;
    if (!known.has(value)) errors.push(`${file}: unknown ${kind} slug "${value}"`);
  };
  team.forEach((t) => t.services.forEach((s) => ref(`data/team.json (${t.slug}).services`, "service", s)));
  testimonials.forEach((t) => {
    ref(`data/testimonials.json (${t.name})`, "service", t.service);
    ref(`data/testimonials.json (${t.name})`, "team member", t.staff);
  });
  faqs.forEach((f) => f.services?.forEach((s) => ref(`data/faqs.json ("${f.question}")`, "service", s)));
  packages.forEach((p) => ref(`data/packages.json (${p.slug})`, "service", p.service));
  gallery.forEach((g) => ref(`data/gallery.json (${g.slug})`, "service", g.service));
  posts.forEach((p) => {
    ref(`data/posts.json (${p.slug}).author`, "team member", p.author);
    p.services.forEach((s) => ref(`data/posts.json (${p.slug}).services`, "service", s));
  });

  // Booking: every bookable service needs someone who can do it and who has shifts
  availability.staff.forEach((a) => ref("data/availability.json staff", "team member", a.staff));
  for (const s of services.filter((x) => x.bookable)) {
    const people = team.filter((t) => t.services.includes(s.slug));
    if (people.length === 0) {
      errors.push(`data/services.json (${s.slug}): bookable, but no team member lists it in data/team.json services`);
    } else if (!people.some((p) => availability.staff.some((a) => a.staff === p.slug))) {
      errors.push(`data/services.json (${s.slug}): bookable, but none of its team members has shifts in data/availability.json`);
    }
  }
  for (const a of availability.staff) {
    for (const [i, shift] of a.shifts.entries()) {
      if (shift.start >= shift.end) errors.push(`data/availability.json (${a.staff}).shifts[${i}]: start must be before end`);
    }
    for (const [i, br] of a.breaks.entries()) {
      if (br.start >= br.end) errors.push(`data/availability.json (${a.staff}).breaks[${i}]: start must be before end`);
    }
  }

  // Internal links must point at real pages
  const enabledLegal = legal.pages.filter((p) => site.compliance.legalPages[p.key]);
  const knownRoutes = new Set<string>([
    ...STATIC_ROUTES,
    ...services.map((s) => servicePath(s.slug)),
    ...team.map((t) => teamPath(t.slug)),
    ...posts.map((p) => postPath(p.slug)),
    ...enabledLegal.map((p) => `/legal/${p.slug}`),
  ]);
  const normalize = (href: string) => {
    const path = href.split(/[?#]/)[0] ?? "/";
    return path === "/" ? "/" : path.replace(/\/+$/, "");
  };
  const links = [
    ...site.nav.main.map((l) => ["nav.main", l.href] as const),
    ["nav.cta", site.nav.cta.href] as const,
    ...site.footer.columns.flatMap((c) => c.links.map((l) => [`footer.columns "${c.title}"`, l.href] as const)),
    ["pages.home.hero.primaryCta", site.pages.home.hero.primaryCta.href] as const,
    ...(site.pages.home.hero.secondaryCta
      ? [["pages.home.hero.secondaryCta", site.pages.home.hero.secondaryCta.href] as const]
      : []),
    ...(site.blocks.about.link ? [["blocks.about.link", site.blocks.about.link.href] as const] : []),
    ["blocks.cta.primary", site.blocks.cta.primary.href] as const,
    ...(site.blocks.cta.secondary ? [["blocks.cta.secondary", site.blocks.cta.secondary.href] as const] : []),
    ...(site.pages.reviews.writeReview ? [["pages.reviews.writeReview", site.pages.reviews.writeReview.href] as const] : []),
  ];
  for (const [where, href] of links) {
    if (href.startsWith("/") && !knownRoutes.has(normalize(href))) {
      errors.push(
        `content/site.json ${where}: "${href}" is not a page. Known pages: ${[...knownRoutes].join(", ")} (add new pages to src/lib/routes.ts)`,
      );
    }
  }

  // Legal placeholders must all resolve
  const a = site.contact.address;
  const vars: Record<string, string> = {
    url: site.url,
    year: "2000",
    name: site.business.name,
    "business.name": site.business.name,
    "business.legalName": site.business.legalName,
    "contact.email": site.contact.email,
    "contact.phone": site.contact.phone,
    address: [a.street, a.locality, a.city].join(", "),
    "compliance.jurisdiction": site.compliance.jurisdiction,
    "grievance.name": "x",
    "grievance.email": "x",
  };
  for (const page of legal.pages) {
    const texts = [
      page.title,
      page.description,
      ...page.intro,
      ...page.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...s.list]),
    ];
    for (const text of texts) {
      try {
        fillTemplate(text, vars, `content/legal.json (${page.key})`);
      } catch (error) {
        errors.push((error as Error).message);
      }
    }
  }

  // Images exist in /public
  checkImage("content/site.json business.logo", site.business.logo);
  checkImage("content/site.json pages.home.hero.image", site.pages.home.hero.image);
  checkImage("content/site.json blocks.about.image", site.blocks.about.image);
  services.forEach((s) => checkImage(`data/services.json (${s.slug})`, s.image));
  team.forEach((t) => checkImage(`data/team.json (${t.slug})`, t.image));
  posts.forEach((p) => checkImage(`data/posts.json (${p.slug})`, p.image));
  payments.forEach((p) => checkImage(`data/payments.json (${p.name})`, p.logo));
  gallery.forEach((g) => {
    if (g.kind === "photo") {
      checkImage(`data/gallery.json (${g.slug})`, g.image);
    } else {
      checkImage(`data/gallery.json (${g.slug}).before`, g.before);
      checkImage(`data/gallery.json (${g.slug}).after`, g.after);
    }
  });

  // Opening hours sanity (closing after midnight, e.g. 18:00-02:00, is allowed but flagged)
  site.contact.hours.forEach((h, i) => {
    if (h.opens === h.closes) {
      errors.push(`content/site.json contact.hours[${i}]: opens and closes are both ${h.opens}`);
    } else if (h.opens > h.closes) {
      warnings.push(`content/site.json contact.hours[${i}]: closes (${h.closes}) before opens (${h.opens}); treated as closing after midnight.`);
    }
  });

  // SEO length hints (warnings only)
  const seoPages = [
    ["seo", site.seo.defaultTitle, site.seo.description],
    ...Object.entries(site.pages).map(([key, p]) => [`pages.${key}.seo`, p.seo.title, p.seo.description]),
  ] as const;
  for (const [where, title, description] of seoPages) {
    if (title.length > 60) warnings.push(`content/site.json ${where}: title is ${title.length} chars (aim for <= 60)`);
    if (description.length > 160) {
      warnings.push(`content/site.json ${where}: description is ${description.length} chars (aim for <= 160)`);
    }
  }

  // Live-site guard rails
  const samples = [
    ...testimonials.filter((t) => t.sample).map((t) => `testimonial "${t.name}"`),
    ...team.filter((t) => t.sample).map((t) => `team member "${t.name}"`),
    ...stats.filter((s) => s.sample).map((s) => `stat "${s.label}"`),
    ...gallery.filter((g) => g.sample).map((g) => `gallery item "${g.title}"`),
    ...payments.filter((p) => p.sample).map((p) => `payment option "${p.name}"`),
  ];
  const placeholders = [
    site.url.includes("example.com") && "url uses example.com",
    site.contact.email.endsWith("@example.com") && "contact.email uses example.com",
    site.contact.phone.includes("98765 43210") && "contact.phone is the sample number",
    JSON.stringify(site).includes("919876543210") && "a link still uses the sample number (tel:/WhatsApp)",
    JSON.stringify(site).includes("(sample)") && "a site.json text still says \"(sample)\" (hero badge, registration...)",
  ].filter(Boolean) as string[];

  if (live) {
    for (const s of samples) errors.push(`Live site (demoBadge.enabled=false) still has sample ${s}. Replace it or remove it.`);
    for (const p of placeholders) errors.push(`Live site (demoBadge.enabled=false): ${p}.`);
    if (site.seo.noindex) warnings.push("Live site has seo.noindex=true: search engines will not index it.");
  } else if (samples.length || placeholders.length) {
    warnings.push(
      `Demo mode: ${samples.length} sample item(s) and ${placeholders.length} placeholder value(s) present. They become errors when demoBadge.enabled is false.`,
    );
  }
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✖ ${e}`);
  console.error(`\nContent validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`✔ Content is valid${warnings.length ? ` (${warnings.length} warning(s))` : ""}.`);
