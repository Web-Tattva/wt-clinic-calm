import Link from "next/link";

import { Badge, Button, Heading, Icon, Image, Section } from "@/components/primitives";
import { bookPath, servicePath } from "@/lib/routes";
import type { TeamMember, UiStrings } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type TeamProfileProps = SectionBaseProps & {
  member: TeamMember;
  /** Treatments this person can be booked for: slug + title. */
  services: { slug: string; title: string }[];
  labels: UiStrings["team"] & { sample: string };
  aboutTitle: string;
};

/** Team member profile: portrait, credentials, bio, treatments and a "Book with" button. */
export function TeamProfile({ member, services, labels, aboutTitle, tone, id }: TeamProfileProps) {
  const facts = [
    [labels.qualifications, member.qualifications],
    [labels.experience, member.experience],
    [labels.languages, member.languages.join(", ")],
    [labels.specialties, member.specialties.join(", ")],
  ].filter((row): row is [string, string] => !!row[1]);

  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid gap-10 lg:grid-cols-[22rem_1fr] lg:gap-16">
        <div className="relative h-fit lg:sticky lg:top-[calc(var(--wt-header)+1.5rem)]">
          {member.image ? (
            <Image
              image={member.image}
              preload
              sizes="(min-width: 1024px) 22rem, 92vw"
              className="aspect-[4/5] h-auto w-full rounded-[2rem_4rem_2rem_4rem] border-4 border-background object-cover shadow-md"
            />
          ) : null}
          {member.sample ? <Badge variant="secondary" className="absolute top-4 right-4">{labels.sample}</Badge> : null}
          {services.length ? (
            <Button asChild size="lg" className="mt-6 h-12 w-full">
              <Link href={bookPath({ staff: member.slug })} prefetch={false}>
                <Icon name="calendar-check" className="size-5" />
                {labels.bookWith.replace("{name}", member.name)}
              </Link>
            </Button>
          ) : null}
        </div>
        <div className="flex flex-col gap-8">
          <dl className="grid gap-4 rounded-3xl border bg-card p-6 sm:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <Heading id={id} level={2} size="lg" className="mb-4">
              {aboutTitle}
            </Heading>
            <div className="grid gap-4 text-lg leading-relaxed text-muted-foreground">
              {member.bio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          {services.length ? (
            <div>
              <Heading level={2} size="md" className="mb-4">
                {labels.treatments}
              </Heading>
              <ul className="flex flex-wrap gap-2">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={servicePath(s.slug)} className="inline-flex h-10 items-center rounded-full border bg-card px-4 text-sm font-medium transition-colors hover:bg-accent">
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <Link href="/team" className="inline-flex items-center gap-2 self-start text-sm font-medium text-primary hover:underline">
            <Icon name="arrow-right" className="size-4 rotate-180" />
            {labels.backToTeam}
          </Link>
        </div>
      </div>
    </Section>
  );
}
