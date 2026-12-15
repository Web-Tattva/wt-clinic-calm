import { StaffCard } from "@/components/features/staff-card";
import { Reveal } from "@/components/motion/reveal";
import { Section, SectionHeading } from "@/components/primitives";
import { bookPath, teamPath } from "@/lib/routes";
import type { SectionCopy, TeamMember } from "@/lib/schema";
import { cn } from "@/lib/utils";

import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type TeamSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  team: TeamMember[];
  labels: { viewProfile: string; bookWith: string; experience: string; sample: string };
  /** Treatment context: "Book with" preselects this service too. */
  service?: string;
  viewAll?: ViewAllLink;
};

/** Grid of StaffCards (doctors / stylists / mechanics) with "Book with" links. */
export function TeamSection({ copy, team, labels, service, viewAll, tone, id }: TeamSectionProps) {
  if (team.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <div className={cn("grid gap-6 sm:grid-cols-2", team.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {team.map((member) => (
          <Reveal key={member.slug} className="h-full">
            <StaffCard
              member={member}
              href={teamPath(member.slug)}
              bookHref={member.services.length ? bookPath({ service, staff: member.slug }) : undefined}
              labels={labels}
            />
          </Reveal>
        ))}
      </div>
      <ViewAll link={viewAll} />
    </Section>
  );
}
