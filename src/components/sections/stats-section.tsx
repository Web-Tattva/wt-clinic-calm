import { Section } from "@/components/primitives";
import type { SectionCopy, Stat } from "@/lib/schema";

import { StatsBand } from "./stats-band";
import type { SectionBaseProps } from "./types";

/** Numbers band in the accent colour. Ignores `tone`: it is always the primary colour. */
export function StatsSection({ copy, stats }: SectionBaseProps & { copy: SectionCopy; stats: Stat[] }) {
  if (stats.length === 0) return null;
  return (
    <Section tone="primary" size="sm">
      <StatsBand stats={stats} title={copy.title} />
    </Section>
  );
}
