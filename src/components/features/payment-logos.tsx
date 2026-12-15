import { Badge, Icon, Image } from "@/components/primitives";
import type { PaymentOption } from "@/lib/schema";

/**
 * Insurance / payment options row. Shows a logo when one is given (only logos you may use),
 * otherwise a calm icon chip with the name. Sample items show a "Sample" badge.
 */
export function PaymentLogos({ options, sampleLabel }: { options: PaymentOption[]; sampleLabel: string }) {
  return (
    <ul className="flex flex-wrap justify-center gap-3">
      {options.map((o) => (
        <li
          key={o.name}
          className="flex min-h-12 items-center gap-2.5 rounded-full border border-border/70 bg-card py-2 pr-4 pl-2 text-sm font-medium shadow-sm"
        >
          {o.logo ? (
            <Image image={o.logo} noPlaceholder sizes="6rem" className="h-7 w-auto object-contain" />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-full bg-accent text-primary">
              <Icon name={o.icon} className="size-4" />
            </span>
          )}
          {o.name}
          {o.sample ? (
            <Badge variant="secondary" className="ml-1">
              {sampleLabel}
            </Badge>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
