import type { MetadataRoute } from "next";

import { getLegalPages, getPosts, getServices, getSite, getTeam } from "@/lib/data";
import { postPath, servicePath, STATIC_ROUTES, teamPath } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site-utils";

// Required for output: "export" (metadata routes must be static).
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, services, team, posts, legalPages] = await Promise.all([
    getSite(),
    getServices(),
    getTeam(),
    getPosts(),
    getLegalPages(),
  ]);
  if (site.seo.noindex) return [];

  const lastModified = new Date();
  return [
    ...STATIC_ROUTES.map((path) => ({
      url: absoluteUrl(site, path),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.8,
    })),
    ...services.map((service) => ({
      url: absoluteUrl(site, servicePath(service.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...team.map((member) => ({
      url: absoluteUrl(site, teamPath(member.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(site, postPath(post.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...legalPages.map((page) => ({
      url: absoluteUrl(site, `/legal/${page.slug}`),
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
