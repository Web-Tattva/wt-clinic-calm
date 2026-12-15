import { Fraunces, Manrope } from "next/font/google";

/** "serene": Fraunces (soft serif) headings + Manrope body. Clinics, wellness, spas, counselling. */
const body = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--wt-font-body",
});

const heading = Fraunces({
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600"],
  variable: "--wt-font-heading",
});

export const pairing = { name: "serene", body, heading } as const;
