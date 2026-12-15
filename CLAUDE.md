# wt-clinic-calm: Web Tattva Calm Wellness Foundation Template

Reusable foundation template for the **Clinics, Salons & Appointment Businesses** family in the **Calm Wellness** visual style (pastels, soft gradients, slow breathing shapes, gentle slot picker).
Demo niche: **Dentists** (`Muskaan Dental Studio`, Indiranagar, Bengaluru, INR pricing).
Frontend only for now. A backend will replace the data layer (`src/lib/data.ts` + `src/lib/forms.ts`) later.

Also read `AGENTS.md`: this project uses Next.js 16, which differs from older Next.js. Check `node_modules/next/dist/docs/` before using an API you are unsure of.

## Stack

Next.js 16 (App Router, static export by default) · React 19 · TypeScript strict · Tailwind CSS 4 · shadcn/ui (Radix) · next/font · zod 4 · react-hook-form · motion (LazyMotion) · Lenis (optional) · pnpm.

## Niches this template suits (44 categories)

Designed for appointment-led clinics, wellness practices, beauty studios, and service bays:

- **Medical & Dental:** Dentists, Dental hospitals, General physicians, Multispeciality hospitals, Diagnostic laboratories, Pathology laboratories, Physiotherapy centres, Eye hospitals and optical stores, Dermatologists, Skin clinics, Hair transplant clinics, Fertility centres, IVF clinics, Paediatric clinics, Orthopaedic clinics, Veterinary clinics, Veterinary hospitals
- **Wellness & Holistic:** Ayurveda centres, Homeopathy clinics, Wellness centres, Nutritionists and dieticians, Counselling centres, Mental wellness professionals, Spas
- **Beauty, Grooming & Fitness:** Beauty salons, Hair salons, Barbershops, Nail studios, Skin and beauty clinics, Bridal makeup artists, Mehendi artists, Personal trainers, Nutrition and fitness consultants, Pet grooming centres, Pet training services
- **Local Appointment Services:** Automobile garages, Car service centres, Car washing centres, Car detailing studios, Bike repair shops, Driving schools, Tailors, Laundry services, Dry cleaners

## Rules (do not break these)

1. **No business text inside components.** Every word a visitor can read comes from JSON (`content/*.json` and `data/*.json`). If you need a new string, add it to JSON **and** to `src/lib/schema.ts`, then pass it in as a prop.
2. **All data access goes through `src/lib/data.ts`.** Pages and components never import JSON directly and never `fetch` content. `data.ts` is server-only. Client forms use `submitForm()` in `src/lib/forms.ts`.
3. **Every content file has a strict zod schema** in `src/lib/schema.ts`. Unknown keys are errors. `pnpm validate` must pass.
4. **Visual values live in `src/theme/tokens.ts` and `src/theme/fonts.ts`.** Never hard-code brand colours in components; use Tailwind utilities mapped in `src/app/globals.css`.
5. **Static-export safe.** No cookies/headers/request-time APIs, no server actions, no API routes. Every dynamic route has `generateStaticParams` and `dynamicParams = false`.
6. **Performance budget: Lighthouse mobile 85+ (90+ in lite mode).** No `<Reveal>` on above-the-fold content. Never use `backdrop-blur`/`backdrop-filter` on fixed or sticky elements. Heavy effects use `HeavyEffect` with static/poster fallbacks and turn off when `features.lite` or `prefers-reduced-motion` is on. All images are WebP under `public/images/` (<= 200 KB each).
7. **Accessibility.** One `<h1>` per page (`HeroSection` or `PageHeader`). Icons are decorative unless given a label. Interactive controls >= 40px. External links include `ui.externalLinkSuffix`.
8. **Honest content.** Sample testimonials, team members, gallery items, payments and stats carry `"sample": true` and show a visible "Sample" badge. Sample reviews are never emitted as structured data. `pnpm validate` blocks a live site (`demoBadge.enabled: false`) that still has sample items or placeholder values.

## How to switch colour & font presets

### Colour presets (`content/site.json` → `theme.colorPreset`)
Defined in `src/theme/presets.ts` and `src/theme/tokens.ts`:
- `aqua` *(default)* — calm teal-mint & seafoam pastels (ideal for dentists, clinics, diagnostic labs, wellness)
- `lavender` — soft lavender & dusty lilac pastels (ideal for counselling, dermatology, spas, salons, IVF/fertility)
- `peach` — warm terracotta-peach & sand pastels (ideal for Ayurveda, bridal makeup, pet care, fitness, garages)

Switch by changing `"colorPreset": "aqua" | "lavender" | "peach"` in `content/site.json`.

### Font pairings (`src/theme/fonts.ts`)
Defined in `src/theme/font-pairings/`:
- `serene` *(default)* — `Fraunces` (heading) + `Manrope` (body) — editorial, calm clinic/wellness feel
- `friendly` — `Outfit` (heading) + `Nunito Sans` (body) — rounded, approachable salon/kids/fitness/garage feel

Switch by changing the import in `src/theme/fonts.ts`:
```ts
import { pairing } from "./font-pairings/friendly"; // or ./font-pairings/serene
```
*(An explicit import ensures `next/font` only preloads the active pairing's two fonts.)*

## Sections & their props

Sections live in `src/components/sections/` and are registered in `src/components/sections/registry.tsx`. Pages reorder sections via `site.json` → `pages.<page>.sections`. Every section accepts `tone?: "default" | "surface" | "primary"` and `id?: string`.

### Shared sections (`SHARED_SECTION_KEYS` — usable on any page)

| Key | Component | Key props |
| --- | --- | --- |
| `about` | `AboutSection` | `copy: Blocks["about"]`, `externalLabel` |
| `trustBadges` | `TrustBadges` | `copy: SectionCopy`, `badges: TrustBadge[]` |
| `services` | `ServicesSection` | `copy: SectionCopy`, `services: ServiceCardData[]`, `learnMoreLabel`, `viewAll?` |
| `team` | `TeamSection` | `copy: SectionCopy`, `team: TeamMember[]`, `labels`, `service?`, `viewAll?` |
| `process` | `ProcessSteps` | `copy: SectionCopy`, `steps: ProcessStep[]` |
| `packages` | `PackagesSection` | `copy: SectionCopy`, `packages: (Package & { priceLabel, href })[]`, `labels` |
| `results` | `ResultsSection` | `copy?: SectionCopy`, `gallery: ResultsGalleryProps`, `viewAll?` |
| `stats` | `StatsSection` | `copy: SectionCopy`, `stats: Stat[]` |
| `reviews` | `ReviewsSection` | `copy?: SectionCopy`, `reviews: Testimonial[]`, `sampleLabel`, `limit?`, `viewAll?`, `serviceNames?` |
| `payments` | `PaymentsSection` | `copy: SectionCopy`, `options: PaymentOption[]`, `sampleLabel` |
| `hours` | `HoursSection` | `copy: SectionCopy`, `site: Site` |
| `faq` | `FaqSection` | `copy?: SectionCopy`, `faqs: Faq[]`, `limit?`, `viewAll?` |
| `blog` | `BlogSection` | `copy?: SectionCopy`, `posts: { post: Post; meta: string }[]`, `viewAll?` |
| `cta` | `CtaSection` | `copy: Blocks["cta"]`, `externalLabel` |

### Page-specific sections (`PAGE_SECTION_KEYS`)

| Key | Page | Component | Key props |
| --- | --- | --- | --- |
| `hero` | `home` | `HeroSection` | `hero: Site["pages"]["home"]["hero"]`, `externalLabel` |
| `detail` | `services/[slug]` | `ServiceDetail` | `service: Service`, `copy: Site["pages"]["services"]["detail"]`, `site: Site` |
| `profile` | `team/[slug]` | `TeamProfile` | `member: TeamMember`, `services`, `labels`, `aboutTitle` |
| `booking` | `book` | `BookingSection` | `flow: BookingFlowProps` |
| `priceList` | `pricing` | `PriceListSection` | `copy: SectionCopy`, `groups`, `labels`, `note?` |
| `galleryGrid` | `gallery` | `ResultsSection` | `gallery: ResultsGalleryProps` (with `filters: true`) |
| `reviewSummary` | `reviews` | `ReviewSummary` | `reviews`, `labels`, `writeReview?`, `externalLabel` |
| `reviewList` | `reviews` | `ReviewsSection` | `reviews`, `sampleLabel`, `serviceNames` |
| `faqList` | `faq` | `FaqSection` | `faqs: Faq[]` |
| `postList` | `blog` | `BlogSection` | `posts: { post: Post; meta: string }[]` |
| `post` | `blog/[slug]` | `PostArticle` | `post: Post`, `disclaimer?`, `backLabel` |
| `contactMain` | `contact` | `ContactMain` | `site: Site`, `services`, `privacyHref` |
| `map` | `contact` | `MapSection` | `copy`, `embed` |

### Family UI blocks (`src/components/features/`)
- `OpenNow` — live open/closed status from `contact.hours` + `contact.timeZone`
- `StickyBook` — mobile bottom bar (Book + Call) + desktop scroll-triggered pill (`features.stickyBook`)
- `BookingFlow` — 5-step appointment flow (Treatment → Specialist/Any → Date → Time slot → Details → Confirmation + `.ics` calendar download)
- `StaffCard`, `PackageCard`, `PaymentLogos`, `ResultsGallery` (with `BeforeAfterSlider` and medical compliance hide/show toggle)

## JSON files to edit when adapting to a new niche

| File | Purpose |
| --- | --- |
| `content/site.json` | Business details, category, contact, hours, nav, footer, SEO, compliance (`beforeAfter`, `resultsDisclaimer`), feature flags, theme (`colorPreset`), `blocks`, `pages`, `ui` |
| `content/legal.json` | Privacy, terms, refund, shipping templates with `{{placeholders}}` |
| `data/services.json` | Treatments/services (with `durationMinutes`, `price`, `priceFrom`, `featured`, `category`) |
| `data/team.json` | Specialists/staff profiles (`services`, `qualifications`, `experience`, `languages`, `specialties`, `sample`) |
| `data/availability.json` | Weekly shifts, slot step, booking horizon, and mock blocked slots for the slot picker |
| `data/packages.json` | Care plans & treatment packages (`price`, `period`, `service`, `popular`, `includes`) |
| `data/payments.json` | Accepted payment methods, UPI, EMI, and insurance partners (`sample`) |
| `data/gallery.json` | Studio photos (`kind: "photo"`) and before/after pairs (`kind: "beforeAfter"`, `sample`) |
| `data/testimonials.json` | Patient/client reviews (`rating`, `service`, `staff`, `sample`) |
| `data/faqs.json` | Frequently asked questions (`services` tags for per-treatment filtering) |
| `data/posts.json` | Blog articles (`body` blocks: `p`, `h2`, `ul`, `quote`; `services` tags) |
| `data/process.json` | "How it works" numbered steps |
| `data/stats.json` | Highlighted clinic/business numbers (`sample`) |
| `data/trust-badges.json` | Compact trust signals strip below the hero |

Also replace images in `public/images/` (see `images.md` and `docs/CREDITS.md`) and `src/app/icon.svg`.

## Commands

```bash
pnpm dev          # local dev server
pnpm validate     # validate all content (runs automatically before build)
pnpm lint         # ESLint
pnpm typecheck    # route types + tsc --noEmit
pnpm check        # validate + lint + typecheck
pnpm build        # validate + static export to out/
pnpm preview      # serve out/ locally (after build)
pnpm images       # convert public/images/*.jpg|png to optimised WebP
```

Before finishing any change: `pnpm check && pnpm build` must pass.
