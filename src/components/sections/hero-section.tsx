import { BreathingShapes } from "@/components/motion/breathing-shapes";
import { Button, Container, Heading, Icon, Image, SmartLink } from "@/components/primitives";
import type { Site } from "@/lib/schema";

type HeroSectionProps = {
  hero: Site["pages"]["home"]["hero"];
  externalLabel: string;
};

/**
 * Calm Wellness home hero: a soft gradient with slow breathing pastel shapes (CSS only),
 * headline, two CTAs and a photo in a rounded "pebble" frame with a floating note.
 * No JavaScript and no entrance animation, so the headline/photo paint immediately (LCP).
 */
export function HeroSection({ hero, externalLabel }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-gradient-to-br from-hero-from via-background to-hero-to"
    >
      <BreathingShapes />
      <Container className="grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
        <div className="flex flex-col items-start gap-5 sm:gap-6">
          {hero.eyebrow ? (
            <p className="rounded-full border border-primary/15 bg-background/70 px-3.5 py-1.5 text-xs font-semibold text-highlight sm:text-sm">
              {hero.eyebrow}
            </p>
          ) : null}
          <Heading id="hero-title" level={1} className="text-[2.35rem] leading-[1.06] sm:text-5xl lg:text-[3.6rem]">
            {hero.title}
          </Heading>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-xl">{hero.subtitle}</p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base shadow-md">
              <SmartLink href={hero.primaryCta.href} externalLabel={externalLabel} prefetch={false}>
                <Icon name="calendar-check" className="size-5" />
                {hero.primaryCta.label}
              </SmartLink>
            </Button>
            {hero.secondaryCta ? (
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full bg-background/70 px-7 text-base">
                <SmartLink href={hero.secondaryCta.href} externalLabel={externalLabel} prefetch={false}>
                  {hero.secondaryCta.label}
                </SmartLink>
              </Button>
            ) : null}
          </div>

          {hero.highlights.length > 0 ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {hero.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Icon name="circle-check" className="size-4 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {hero.image ? (
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="overflow-hidden rounded-[2.5rem_6rem_2.5rem_6rem] border-4 border-background shadow-lg sm:rounded-[3rem_8rem_3rem_8rem]">
              <Image
                image={hero.image}
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 45vw, (min-width: 640px) 28rem, 92vw"
                className="aspect-[4/3] h-auto w-full object-cover lg:aspect-[5/4]"
              />
            </div>
            {hero.badge ? (
              <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border bg-card/95 px-4 py-3 shadow-md sm:left-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-accent text-highlight">
                  <Icon name="star" className="size-5 fill-current" />
                </span>
                <span className="flex flex-col">
                  <span className="font-heading text-lg leading-tight font-semibold">{hero.badge.title}</span>
                  <span className="text-xs text-muted-foreground">{hero.badge.text}</span>
                </span>
              </div>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
