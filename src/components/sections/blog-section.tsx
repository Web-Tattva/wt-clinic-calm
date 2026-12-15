import { Reveal } from "@/components/motion/reveal";
import { Grid, Section, SectionHeading } from "@/components/primitives";
import type { Post, SectionCopy } from "@/lib/schema";

import { PostCard } from "./post-card";
import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type BlogSectionProps = SectionBaseProps & {
  /** Omit on the blog index (the page header is the heading). */
  copy?: SectionCopy;
  posts: { post: Post; meta: string }[];
  viewAll?: ViewAllLink;
};

/** Latest posts (home) or the full post list (blog index). */
export function BlogSection({ copy, posts, viewAll, tone, id }: BlogSectionProps) {
  if (posts.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={copy ? id : undefined}>
      {copy ? <SectionHeading id={id} {...copy} /> : null}
      <Grid cols={3}>
        {posts.map(({ post, meta }) => (
          <Reveal key={post.slug} className="h-full">
            <PostCard post={post} meta={meta} headingLevel={copy ? 3 : 2} />
          </Reveal>
        ))}
      </Grid>
      <ViewAll link={viewAll} />
    </Section>
  );
}
