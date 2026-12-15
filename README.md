# wt-clinic-calm

Web Tattva foundation template for **Clinics, Salons & Appointment Businesses** in the **Calm Wellness** style (pastels, soft gradients, slow breathing hero shapes, gentle slot picker).
Demo niche: **Dentists** — *Muskaan Dental Studio* (Indiranagar, Bengaluru · INR pricing).

- **Stack:** Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui · next/font · zod · react-hook-form · motion · pnpm
- **Output:** static export (`out/`) that runs on Vercel or any static host. An opt-in server build (`WT_OUTPUT=server`) is available when a backend replaces `src/lib/data.ts`.
- **Content:** all text and lists live in `content/*.json` and `data/*.json`, validated by zod. Components contain no business text.
- **Built in:** soft gradient hero with CSS breathing shapes (`HeavyEffect`), 5-step appointment booking flow with gentle slot picker and `.ics` calendar export, treatments index + detail pages, team profiles, pricing & packages, compliance-aware before/after results gallery, reviews with rating breakdown, blog list + articles, live "Open now" hours widget, sticky Book bar, floating WhatsApp button, click-to-load Google Map, light/dark mode, 3 colour presets (`aqua`, `lavender`, `peach`), 2 font pairings (`serene`, `friendly`), and `features.lite` mode.

## Screenshots

| Desktop (1440x900) | Mobile (360x800) |
| --- | --- |
| ![Desktop view](docs/screenshots/desktop.png) | ![Mobile view](docs/screenshots/mobile.png) |

### Key interaction: 5-step booking flow & gentle slot picker

![Booking flow slot picker](docs/screenshots/interaction.png)

Rules for working in this repo (for people and AI agents) are in [CLAUDE.md](CLAUDE.md).

## Requirements

- Node.js 22 or newer
- pnpm (pinned in `package.json` → `packageManager`; run `corepack enable` once, or `npm i -g pnpm`)

## Create a new site from this template

```bash
gh repo create Web-Tattva/<new-repo> --template Web-Tattva/wt-clinic-calm --public --clone
cd <new-repo>
pnpm install
pnpm dev
```

Open http://localhost:3000.

### Adapt to your clinic / salon / appointment niche

| File | What goes in it |
| --- | --- |
| `content/site.json` | Business name, tagline, category, contact, opening hours, nav, footer, SEO defaults, compliance (`beforeAfter`, `resultsDisclaimer`), feature flags, `theme.colorPreset` (`aqua` \| `lavender` \| `peach`), `blocks`, `pages`, `ui` |
| `content/legal.json` | Privacy, terms, refund and shipping templates (`{{placeholders}}` filled from `site.json`) |
| `data/services.json` | Treatments / services (each gets `/services/<slug>/`) |
| `data/team.json` | Specialists / staff profiles (each gets `/team/<slug>/`) |
| `data/availability.json` | Weekly shifts, slot grid, horizon, and mock busy ratio for the slot picker |
| `data/packages.json` | Care plans and packages |
| `data/payments.json` | Payment methods, UPI, EMI and insurance options |
| `data/gallery.json` | Studio photos and before/after pairs |
| `data/testimonials.json`, `data/stats.json`, `data/faqs.json`, `data/process.json`, `data/trust-badges.json`, `data/posts.json` | Reviews, stats, FAQs, visit steps, trust strip, blog articles |
| `public/images/` | WebP images (see `images.md` and `docs/CREDITS.md`; drop JPG/PNG in and run `pnpm images`) |
| `src/theme/tokens.ts`, `src/theme/fonts.ts` | 3 colour presets (`aqua`, `lavender`, `peach`) and 2 font pairings (`serene`, `friendly`) |

Run `pnpm validate` after editing to verify all schemas, internal links, images, slugs and hours.

### Go live checklist

- [ ] `url` is the real domain (no trailing slash)
- [ ] `demoBadge.enabled: false` (turns on strict live-site validation)
- [ ] `seo.noindex: false`
- [ ] No `"sample": true` items left; no `example.com` email or sample phone number
- [ ] `compliance` reviewed: legal pages, `jurisdiction`, `registration`, `gstin`, `beforeAfter`, `legalLastUpdated`
- [ ] `forms.endpoint` set to a form-handling HTTPS endpoint, or leave empty to rely on phone/WhatsApp
- [ ] `pnpm check && pnpm build` pass
- [ ] Lighthouse mobile is 85+ (90+ with `features.lite: true`)

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm validate` | Validate all content (also runs before every build) |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Generate route types + `tsc --noEmit` |
| `pnpm check` | validate + lint + typecheck |
| `pnpm build` | Validate, then static export to `out/` |
| `pnpm build:server` | Validate, then a regular Next.js server build (`WT_OUTPUT=server`) |
| `pnpm preview` | Serve `out/` locally after a build |
| `pnpm images` | Convert JPG/PNG in `public/images` to optimised WebP |

## Deploy

Run `pnpm build` and deploy `out/` to Vercel or any static host (every page is a folder with `index.html`, `trailingSlash: true`). Serve `404.html` as the not-found page.

## Credits

- Photos: [Unsplash](https://unsplash.com) (see `docs/CREDITS.md`)
- Brand icons: [Simple Icons](https://simpleicons.org) (CC0-1.0) and [Bootstrap Icons](https://icons.getbootstrap.com) (MIT)
- UI icons: [Lucide](https://lucide.dev) (ISC)
