import { PaymentLogos } from "@/components/features/payment-logos";
import { Section, SectionHeading } from "@/components/primitives";
import type { PaymentOption, SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

/** Insurance and payment options row. */
export function PaymentsSection({ copy, options, sampleLabel, tone, id }: SectionBaseProps & { copy: SectionCopy; options: PaymentOption[]; sampleLabel: string }) {
  if (options.length === 0) return null;
  return (
    <Section tone={tone} size="sm" aria-labelledby={id}>
      <SectionHeading id={id} {...copy} className="mb-8 lg:mb-8" />
      <PaymentLogos options={options} sampleLabel={sampleLabel} />
    </Section>
  );
}
