import Link from "next/link";

import { Badge, Icon, Image } from "@/components/primitives";
import type { TeamMember } from "@/lib/schema";

type StaffCardProps = {
  member: TeamMember;
  /** Profile page link (usually /team/<slug>). */
  href: string;
  /** Booking link with this person preselected; omit to hide the button. */
  bookHref?: string;
  labels: { viewProfile: string; bookWith: string; experience: string; sample: string };
  headingLevel?: 2 | 3;
};

/**
 * Doctor / stylist / mechanic card: portrait in a soft arch, name, role, qualifications,
 * experience, specialties, and "Book with" + "View profile" actions.
 */
export function StaffCard({ member, href, bookHref, labels, headingLevel = 3 }: StaffCardProps) {
  const Title = `h${headingLevel}` as const;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-shadow duration-500 hover:shadow-md">
      <div className="relative overflow-hidden bg-accent">
        {member.image ? (
          <Image
            image={member.image}
            sizes="(min-width: 1024px) 18rem, (min-width: 640px) 45vw, 92vw"
            className="aspect-[4/5] h-auto w-full object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center text-primary">
            <Icon name="user-round" className="size-16" />
          </div>
        )}
        {member.sample ? <Badge variant="secondary" className="absolute top-3 right-3">{labels.sample}</Badge> : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <Title className="font-heading text-xl font-semibold">
            <Link href={href} className="hover:text-primary">
              {member.name}
            </Link>
          </Title>
          <p className="text-sm font-medium text-highlight">{member.role}</p>
          {member.qualifications ? <p className="mt-1 text-sm text-muted-foreground">{member.qualifications}</p> : null}
        </div>
        {member.experience ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon name="award" className="size-4 text-primary" />
            {labels.experience}: {member.experience}
          </p>
        ) : null}
        {member.specialties.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {member.specialties.map((s) => (
              <li key={s} className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                {s}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {bookHref ? (
            <Link
              href={bookHref}
              prefetch={false}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Icon name="calendar-check" className="size-4" />
              {labels.bookWith.replace("{name}", member.name.split(" ").slice(0, 2).join(" "))}
            </Link>
          ) : null}
          <Link
            href={href}
            className="inline-flex h-10 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors hover:bg-accent"
          >
            {labels.viewProfile}
            <span className="sr-only">: {member.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
