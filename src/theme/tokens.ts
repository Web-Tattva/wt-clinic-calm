/**
 * Design tokens: the single source of the visual identity.
 *
 * tokensToCss() turns these into CSS custom properties (:root and .dark) that are
 * inlined in <head> by the root layout. Tailwind utilities (bg-primary, rounded-lg,
 * shadow-md, font-heading, py-section, bg-blob-1, from-hero-from...) read those variables
 * via the @theme block in src/app/globals.css.
 *
 * "Calm Wellness" style: soft off-white base, pastel surfaces, one calm accent colour,
 * large radii, soft shadows and slow "breathing" shapes.
 * - `tokens.colors` holds the neutral base (off-white, slate text, borders).
 * - COLOR_PRESETS hold the pastel set. Pick one in site.json `theme.colorPreset`
 *   (aqua | lavender | peach). A preset overrides only the accent/pastel variables.
 * - Fonts: src/theme/fonts.ts.
 *
 * To add a preset: add its name to ./presets.ts and an entry to COLOR_PRESETS below.
 * Colours use OKLCH. Keep foreground/background pairs at WCAG AA contrast (4.5:1):
 * primary-foreground on primary, accent-foreground on accent, muted-foreground on surface.
 */
import type { ColorPresetName } from "./presets";

type ColorScale = {
  background: string;
  foreground: string;
  card: string;
  "card-foreground": string;
  popover: string;
  "popover-foreground": string;
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  muted: string;
  "muted-foreground": string;
  accent: string;
  "accent-foreground": string;
  destructive: string;
  "destructive-foreground": string;
  success: string;
  border: string;
  input: string;
  ring: string;
  /** Brand highlight used for eyebrows, stars, small accents. */
  highlight: string;
  /** Pastel tinted surface for alternating sections. */
  surface: string;
  /** The three pastel colours of the breathing hero shapes and decorative blobs. */
  "blob-1": string;
  "blob-2": string;
  "blob-3": string;
  /** Soft gradient behind the hero and page headers (from -> to). */
  "hero-from": string;
  "hero-to": string;
  /** WhatsApp button background + text/icon colour (keep 4.5:1 contrast: white text sits on it). */
  whatsapp: string;
  "whatsapp-foreground": string;
};

/** The accent/pastel variables a colour preset sets. */
type AccentKeys =
  | "primary"
  | "primary-foreground"
  | "accent"
  | "accent-foreground"
  | "ring"
  | "highlight"
  | "surface"
  | "blob-1"
  | "blob-2"
  | "blob-3"
  | "hero-from"
  | "hero-to";

export type ColorPreset = {
  light: Pick<ColorScale, AccentKeys>;
  dark: Pick<ColorScale, AccentKeys>;
  og: Tokens["og"];
};

export type Tokens = {
  colors: { light: ColorScale; dark: ColorScale };
  radius: string;
  shadow: { light: Record<"sm" | "md" | "lg", string>; dark: Record<"sm" | "md" | "lg", string> };
  spacing: {
    /** Tailwind spacing unit (p-1 = 1 unit). */
    unit: string;
    /** Vertical padding of a default <Section>. */
    section: string;
    /** Vertical padding of a compact <Section size="sm">. */
    sectionSm: string;
    /** Max width of <Container>. */
    container: string;
    /** Horizontal padding of <Container>. */
    gutter: string;
    /** Height of the sticky header (used for scroll offsets). */
    header: string;
  };
  /** Social share image colours (hex/rgb only: the OG renderer has no oklch support). */
  og: { from: string; to: string; text: string };
  motion: {
    durationFast: string;
    durationBase: string;
    /** Slow transitions (cards, step changes). */
    durationSlow: string;
    /** One full in-out "breath" of the hero shapes. */
    breathe: string;
    easing: string;
  };
};

export const tokens: Tokens = {
  colors: {
    light: {
      background: "oklch(0.99 0.004 200)",
      foreground: "oklch(0.27 0.035 235)",
      card: "oklch(1 0 0)",
      "card-foreground": "oklch(0.27 0.035 235)",
      popover: "oklch(1 0 0)",
      "popover-foreground": "oklch(0.27 0.035 235)",
      primary: "oklch(0.47 0.085 205)",
      "primary-foreground": "oklch(0.99 0 0)",
      secondary: "oklch(0.96 0.012 220)",
      "secondary-foreground": "oklch(0.3 0.04 235)",
      muted: "oklch(0.96 0.008 220)",
      "muted-foreground": "oklch(0.46 0.03 232)",
      accent: "oklch(0.95 0.03 195)",
      "accent-foreground": "oklch(0.3 0.05 210)",
      destructive: "oklch(0.53 0.19 25)",
      "destructive-foreground": "oklch(0.99 0 0)",
      success: "oklch(0.5 0.11 160)",
      border: "oklch(0.915 0.012 215)",
      input: "oklch(0.87 0.015 215)",
      ring: "oklch(0.55 0.09 205)",
      highlight: "oklch(0.47 0.085 200)",
      surface: "oklch(0.975 0.012 195)",
      "blob-1": "oklch(0.9 0.06 190)",
      "blob-2": "oklch(0.9 0.05 255)",
      "blob-3": "oklch(0.93 0.05 155)",
      "hero-from": "oklch(0.975 0.022 195)",
      "hero-to": "oklch(0.965 0.028 250)",
      whatsapp: "oklch(0.5 0.13 150)",
      "whatsapp-foreground": "oklch(1 0 0)",
    },
    dark: {
      background: "oklch(0.19 0.02 230)",
      foreground: "oklch(0.95 0.008 210)",
      card: "oklch(0.23 0.022 230)",
      "card-foreground": "oklch(0.95 0.008 210)",
      popover: "oklch(0.23 0.022 230)",
      "popover-foreground": "oklch(0.95 0.008 210)",
      primary: "oklch(0.8 0.08 195)",
      "primary-foreground": "oklch(0.22 0.04 220)",
      secondary: "oklch(0.28 0.025 230)",
      "secondary-foreground": "oklch(0.95 0.008 210)",
      muted: "oklch(0.26 0.02 230)",
      "muted-foreground": "oklch(0.76 0.02 215)",
      accent: "oklch(0.3 0.035 210)",
      "accent-foreground": "oklch(0.95 0.008 210)",
      destructive: "oklch(0.7 0.17 22)",
      "destructive-foreground": "oklch(0.2 0.04 230)",
      success: "oklch(0.75 0.12 160)",
      border: "oklch(1 0 0 / 0.1)",
      input: "oklch(1 0 0 / 0.16)",
      ring: "oklch(0.8 0.08 195)",
      highlight: "oklch(0.82 0.08 195)",
      surface: "oklch(0.215 0.022 225)",
      "blob-1": "oklch(0.32 0.05 195)",
      "blob-2": "oklch(0.3 0.05 255)",
      "blob-3": "oklch(0.31 0.045 160)",
      "hero-from": "oklch(0.22 0.025 210)",
      "hero-to": "oklch(0.21 0.03 250)",
      whatsapp: "oklch(0.5 0.13 150)",
      "whatsapp-foreground": "oklch(1 0 0)",
    },
  },
  radius: "1.1rem",
  shadow: {
    light: {
      sm: "0 1px 3px 0 oklch(0.35 0.04 230 / 0.06)",
      md: "0 8px 24px -8px oklch(0.35 0.05 230 / 0.12), 0 2px 6px -2px oklch(0.35 0.04 230 / 0.05)",
      lg: "0 24px 60px -16px oklch(0.35 0.05 230 / 0.18), 0 6px 14px -6px oklch(0.35 0.04 230 / 0.06)",
    },
    dark: {
      sm: "0 1px 3px 0 oklch(0 0 0 / 0.3)",
      md: "0 8px 24px -8px oklch(0 0 0 / 0.45)",
      lg: "0 24px 60px -16px oklch(0 0 0 / 0.55)",
    },
  },
  spacing: {
    unit: "0.25rem",
    section: "clamp(4rem, 9vw, 7rem)",
    sectionSm: "clamp(2.75rem, 6vw, 4.5rem)",
    container: "76rem",
    gutter: "clamp(1rem, 4vw, 2rem)",
    header: "4.25rem",
  },
  og: { from: "#d8f3f0", to: "#dfe6fb", text: "#1f3a4d" },
  motion: {
    durationFast: "200ms",
    durationBase: "450ms",
    durationSlow: "800ms",
    breathe: "14s",
    easing: "cubic-bezier(0.33, 1, 0.68, 1)",
  },
};

/**
 * Pastel colour presets ("Calm Wellness").
 * - aqua:     mint + sea blue. Dentists, clinics, diagnostics, physio, eye care, car care.
 * - lavender: lilac + rose. Counselling, wellness, spas, ayurveda, fertility, homeopathy.
 * - peach:    apricot + rose + butter. Salons, bridal, skin clinics, kids and pet care.
 */
export const COLOR_PRESETS: Record<ColorPresetName, ColorPreset> = {
  aqua: {
    light: {
      primary: "oklch(0.47 0.085 205)",
      "primary-foreground": "oklch(0.99 0 0)",
      accent: "oklch(0.95 0.03 195)",
      "accent-foreground": "oklch(0.3 0.05 210)",
      ring: "oklch(0.55 0.09 205)",
      highlight: "oklch(0.47 0.085 200)",
      surface: "oklch(0.975 0.012 195)",
      "blob-1": "oklch(0.9 0.06 190)",
      "blob-2": "oklch(0.9 0.05 255)",
      "blob-3": "oklch(0.93 0.05 155)",
      "hero-from": "oklch(0.975 0.022 195)",
      "hero-to": "oklch(0.965 0.028 250)",
    },
    dark: {
      primary: "oklch(0.8 0.08 195)",
      "primary-foreground": "oklch(0.22 0.04 220)",
      accent: "oklch(0.3 0.035 210)",
      "accent-foreground": "oklch(0.95 0.008 210)",
      ring: "oklch(0.8 0.08 195)",
      highlight: "oklch(0.82 0.08 195)",
      surface: "oklch(0.215 0.022 225)",
      "blob-1": "oklch(0.32 0.05 195)",
      "blob-2": "oklch(0.3 0.05 255)",
      "blob-3": "oklch(0.31 0.045 160)",
      "hero-from": "oklch(0.22 0.025 210)",
      "hero-to": "oklch(0.21 0.03 250)",
    },
    og: { from: "#d8f3f0", to: "#dfe6fb", text: "#1f3a4d" },
  },
  lavender: {
    light: {
      primary: "oklch(0.48 0.1 295)",
      "primary-foreground": "oklch(0.99 0 0)",
      accent: "oklch(0.955 0.03 300)",
      "accent-foreground": "oklch(0.32 0.07 295)",
      ring: "oklch(0.56 0.1 295)",
      highlight: "oklch(0.48 0.1 300)",
      surface: "oklch(0.977 0.012 300)",
      "blob-1": "oklch(0.9 0.06 300)",
      "blob-2": "oklch(0.91 0.05 345)",
      "blob-3": "oklch(0.92 0.045 250)",
      "hero-from": "oklch(0.975 0.022 300)",
      "hero-to": "oklch(0.965 0.028 345)",
    },
    dark: {
      primary: "oklch(0.8 0.09 300)",
      "primary-foreground": "oklch(0.22 0.05 295)",
      accent: "oklch(0.3 0.04 300)",
      "accent-foreground": "oklch(0.95 0.01 300)",
      ring: "oklch(0.8 0.09 300)",
      highlight: "oklch(0.83 0.08 300)",
      surface: "oklch(0.215 0.022 295)",
      "blob-1": "oklch(0.32 0.06 300)",
      "blob-2": "oklch(0.31 0.05 345)",
      "blob-3": "oklch(0.3 0.045 250)",
      "hero-from": "oklch(0.22 0.03 300)",
      "hero-to": "oklch(0.21 0.03 340)",
    },
    og: { from: "#ece4fb", to: "#f9e3ee", text: "#3a2c55" },
  },
  peach: {
    light: {
      primary: "oklch(0.5 0.11 35)",
      "primary-foreground": "oklch(0.99 0 0)",
      accent: "oklch(0.96 0.03 50)",
      "accent-foreground": "oklch(0.34 0.07 40)",
      ring: "oklch(0.6 0.11 40)",
      highlight: "oklch(0.5 0.11 35)",
      surface: "oklch(0.98 0.012 60)",
      "blob-1": "oklch(0.91 0.06 50)",
      "blob-2": "oklch(0.92 0.05 15)",
      "blob-3": "oklch(0.94 0.05 95)",
      "hero-from": "oklch(0.978 0.022 60)",
      "hero-to": "oklch(0.965 0.028 20)",
    },
    dark: {
      primary: "oklch(0.82 0.09 50)",
      "primary-foreground": "oklch(0.24 0.05 40)",
      accent: "oklch(0.31 0.04 45)",
      "accent-foreground": "oklch(0.96 0.01 60)",
      ring: "oklch(0.82 0.09 50)",
      highlight: "oklch(0.84 0.08 55)",
      surface: "oklch(0.22 0.02 45)",
      "blob-1": "oklch(0.33 0.06 50)",
      "blob-2": "oklch(0.31 0.05 15)",
      "blob-3": "oklch(0.32 0.045 95)",
      "hero-from": "oklch(0.23 0.025 50)",
      "hero-to": "oklch(0.21 0.03 20)",
    },
    og: { from: "#fde9dc", to: "#fbe1e4", text: "#5a2e22" },
  },
};

/** Base tokens with a colour preset applied. */
export function withPreset(preset: ColorPresetName, t: Tokens = tokens): Tokens {
  const p = COLOR_PRESETS[preset];
  return {
    ...t,
    colors: { light: { ...t.colors.light, ...p.light }, dark: { ...t.colors.dark, ...p.dark } },
    og: p.og,
  };
}

function declarations(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([name, value]) => `--${name}:${value};`)
    .join("");
}

/** Serialise tokens (with a colour preset) to CSS custom properties for :root (light) and .dark. */
export function tokensToCss(preset: ColorPresetName, base: Tokens = tokens): string {
  const t = withPreset(preset, base);
  const shared = {
    radius: t.radius,
    "wt-spacing": t.spacing.unit,
    "wt-section": t.spacing.section,
    "wt-section-sm": t.spacing.sectionSm,
    "wt-container": t.spacing.container,
    "wt-gutter": t.spacing.gutter,
    "wt-header": t.spacing.header,
    "wt-duration-fast": t.motion.durationFast,
    "wt-duration-base": t.motion.durationBase,
    "wt-duration-slow": t.motion.durationSlow,
    "wt-breathe": t.motion.breathe,
    "wt-easing": t.motion.easing,
  };
  const shadows = (s: Tokens["shadow"]["light"]) => ({
    "wt-shadow-sm": s.sm,
    "wt-shadow-md": s.md,
    "wt-shadow-lg": s.lg,
  });

  return (
    `:root{color-scheme:light;${declarations({ ...shared, ...t.colors.light, ...shadows(t.shadow.light) })}}` +
    `.dark{color-scheme:dark;${declarations({ ...t.colors.dark, ...shadows(t.shadow.dark) })}}`
  );
}
