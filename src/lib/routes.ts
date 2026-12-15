/**
 * Static (non-dynamic) routes of the site. Used by the sitemap and by `pnpm validate`
 * to check that nav/footer links point at real pages.
 * When a niche adds a page (e.g. src/app/menu/page.tsx), add "/menu" here.
 */
export const STATIC_ROUTES = [
  "/",
  "/services",
  "/team",
  "/book",
  "/pricing",
  "/gallery",
  "/reviews",
  "/faq",
  "/blog",
  "/contact",
] as const;

/** Generated pages. */
export const servicePath = (slug: string) => `/services/${slug}`;
export const teamPath = (slug: string) => `/team/${slug}`;
export const postPath = (slug: string) => `/blog/${slug}`;
/** Booking link with the treatment and/or specialist preselected. */
export const bookPath = (options: { service?: string; staff?: string } = {}) => {
  const query = new URLSearchParams(Object.entries(options).filter(([, v]) => v) as [string, string][]).toString();
  return query ? `/book?${query}` : "/book";
};

/**
 * Static export refuses a dynamic route whose generateStaticParams() returns [].
 * When a list is empty (e.g. a site with no services) we emit this one placeholder
 * slug instead; the page calls notFound() for it and scripts/postbuild.ts deletes
 * the generated folder, so nothing is published.
 */
export const EMPTY_STATIC_PARAM = "__empty";

export function slugParams(slugs: string[]): { slug: string }[] {
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: EMPTY_STATIC_PARAM }];
}
