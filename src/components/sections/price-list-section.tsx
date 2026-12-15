import Link from "next/link";

import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type PriceListSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  /** Rows grouped by category. */
  groups: { category: string; rows: { slug: string; title: string; duration: string; price?: string }[] }[];
  labels: { treatment: string; duration: string; price: string };
  note?: string;
};

/** Full price list of treatments, grouped by category, as accessible tables. */
export function PriceListSection({ copy, groups, labels, note, tone, id }: PriceListSectionProps) {
  if (groups.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id} containerSize="narrow">
      <SectionHeading id={id} {...copy} />
      <div className="grid gap-8">
        {groups.map((g) => (
          <div key={g.category} className="overflow-hidden rounded-3xl border bg-card shadow-sm">
            <table className="w-full text-left text-sm sm:text-base">
              <caption className="bg-accent/60 px-5 py-3 text-left font-heading text-lg font-semibold">{g.category}</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">{labels.treatment}</th>
                  <th scope="col">{labels.duration}</th>
                  <th scope="col">{labels.price}</th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.slug} className="border-t">
                    <th scope="row" className="px-5 py-4 font-medium">
                      <Link href={`/services/${r.slug}`} className="hover:text-primary">
                        {r.title}
                      </Link>
                    </th>
                    <td className="px-2 py-4 text-muted-foreground">{r.duration}</td>
                    <td className="px-5 py-4 text-right font-semibold whitespace-nowrap">{r.price ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        {note ? <p className="text-center text-sm text-muted-foreground">{note}</p> : null}
      </div>
    </Section>
  );
}
