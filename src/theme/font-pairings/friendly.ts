import { Nunito_Sans, Outfit } from "next/font/google";

/** "friendly": Outfit (rounded geometric) headings + Nunito Sans body. Salons, kids and pet care, garages, fitness. */
const body = Nunito_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--wt-font-body",
});

const heading = Outfit({
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
  variable: "--wt-font-heading",
});

export const pairing = { name: "friendly", body, heading } as const;
