import { BookingFlow } from "@/components/features/booking-flow";
import { Section } from "@/components/primitives";

import type { SectionBaseProps } from "./types";

/** Booking page body: the multi-step booking flow with the gentle slot picker. */
export function BookingSection({ flow, tone }: SectionBaseProps & { flow: React.ComponentProps<typeof BookingFlow> }) {
  return (
    <Section tone={tone} size="sm">
      <BookingFlow {...flow} />
    </Section>
  );
}
