import { Reveal } from "@/components/motion/reveal";
import { Button, Icon, Image, Section, SectionHeading, SmartLink } from "@/components/primitives";
import type { Blocks } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

/** Welcome / about block: soft-framed photo beside a short story and key points (site.json blocks.about). */
export function AboutSection({ copy, externalLabel, tone, id }: SectionBaseProps & { copy: Blocks["about"]; externalLabel: string }) {
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {copy.image ? (
          <Reveal className="relative">
            <span aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[3rem] bg-gradient-to-br from-blob-1/60 to-blob-2/50 blur-xl" />
            <Image
              image={copy.image}
              sizes="(min-width: 1024px) 40vw, 92vw"
              className="aspect-[4/3] h-auto w-full rounded-[2.5rem_5rem_2.5rem_5rem] border-4 border-background object-cover shadow-md"
            />
          </Reveal>
        ) : null}
        <div>
          <SectionHeading id={id} eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} align="left" className="mb-6 lg:mb-6" />
          <div className="grid gap-4 text-lg leading-relaxed text-muted-foreground">
            {copy.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {copy.points.length ? (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {copy.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                    <Icon name="check" className="size-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          ) : null}
          {copy.link ? (
            <Button asChild variant="outline" size="lg" className="mt-8 h-12">
              <SmartLink href={copy.link.href} externalLabel={externalLabel}>
                {copy.link.label}
                <Icon name="arrow-right" className="size-4" />
              </SmartLink>
            </Button>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
