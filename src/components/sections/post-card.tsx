import Link from "next/link";

import { Image } from "@/components/primitives";
import { postPath } from "@/lib/routes";
import type { Post } from "@/lib/schema";

/** Blog post card: image, date + reading time, title, excerpt. Whole card is one link. */
export function PostCard({ post, meta, headingLevel = 3 }: { post: Post; meta: string; headingLevel?: 2 | 3 }) {
  const Title = `h${headingLevel}` as const;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-shadow duration-500 hover:shadow-md">
      <div className="overflow-hidden">
        <Image
          image={post.image}
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 92vw"
          className="aspect-[16/10] h-auto w-full object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <p className="text-xs font-medium text-highlight">{meta}</p>
        <Title className="font-heading text-xl leading-snug font-semibold">
          <Link href={postPath(post.slug)} className="after:absolute after:inset-0 after:rounded-3xl">
            {post.title}
          </Link>
        </Title>
        <p className="text-muted-foreground">{post.excerpt}</p>
      </div>
    </article>
  );
}
