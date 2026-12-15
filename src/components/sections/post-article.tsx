import Link from "next/link";

import { Icon, Image, Section } from "@/components/primitives";
import type { Post } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type PostArticleProps = SectionBaseProps & {
  post: Post;
  disclaimer?: string;
  backLabel: string;
};

/** Blog post body: cover image, rendered blocks (p, h2, ul, quote) and a disclaimer. */
export function PostArticle({ post, disclaimer, backLabel, tone }: PostArticleProps) {
  return (
    <Section tone={tone} containerSize="narrow">
      <article className="flex flex-col gap-6">
        <Image
          image={post.image}
          preload
          sizes="(min-width: 768px) 48rem, 92vw"
          className="aspect-[16/10] h-auto w-full rounded-[2rem] border object-cover shadow-sm"
        />
        <div className="grid gap-5 text-lg leading-relaxed">
          {post.body.map((block, i) => {
            switch (block.type) {
              case "h2":
                return (
                  <h2 key={i} className="mt-4 font-heading text-2xl font-medium">
                    {block.text}
                  </h2>
                );
              case "ul":
                return (
                  <ul key={i} className="grid gap-2 pl-1">
                    {block.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-muted-foreground">
                        <span aria-hidden="true" className="mt-2.5 size-2 shrink-0 rounded-full bg-blob-1 ring-4 ring-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                );
              case "quote":
                return (
                  <blockquote key={i} className="rounded-3xl bg-gradient-to-br from-hero-from to-hero-to p-6 font-heading text-xl leading-snug">
                    {block.text}
                  </blockquote>
                );
              default:
                return (
                  <p key={i} className="text-muted-foreground">
                    {block.text}
                  </p>
                );
            }
          })}
        </div>
        {disclaimer ? <p className="rounded-2xl border bg-surface p-4 text-sm text-muted-foreground">{disclaimer}</p> : null}
        <Link href="/blog" className="inline-flex items-center gap-2 self-start text-sm font-medium text-primary hover:underline">
          <Icon name="arrow-right" className="size-4 rotate-180" />
          {backLabel}
        </Link>
      </article>
    </Section>
  );
}
