import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { PostArticle } from "@/components/sections/post-article";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getItem, getPosts, getServices, getSite } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { postPath, slugParams } from "@/lib/routes";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { fillTemplate } from "@/lib/template";

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return slugParams(posts.map((post) => post.slug));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [site, post] = await Promise.all([getSite(), getItem("posts", slug)]);
  if (!post) return {};
  return pageMetadata(site, {
    title: post.seo?.title ?? post.title,
    description: post.seo?.description ?? post.excerpt,
    path: postPath(post.slug),
  });
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [site, post, services] = await Promise.all([getSite(), getItem("posts", slug), getServices()]);
  if (!post) notFound();

  const relatedService = post.services?.[0] ? services.find((s) => s.slug === post.services?.[0]) : undefined;
  const shared = await sharedSections({ service: relatedService });
  const { ui } = site;
  const page = site.pages.blog;
  const path = postPath(post.slug);
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: "/blog" },
    { name: post.title, path },
  ];
  const meta = `${formatDate(post.date, site.locale, { day: "numeric", month: "short", year: "numeric" })} · ${fillTemplate(ui.blog.readingTime, { minutes: String(post.readingMinutes) })} · ${ui.blog.by} ${post.author}`;

  return (
    <>
      <PageHeader title={post.title} subtitle={meta} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.post.sections}
        sections={{
          ...shared,
          post: (ctx) => (
            <PostArticle
              {...ctx}
              post={post}
              disclaimer={page.post.disclaimer}
              backLabel={ui.blog.backToBlog}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
