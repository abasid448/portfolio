<div align="center">

# Abdul Basid

**Android developer: native apps in Kotlin and Jetpack Compose, from the architecture up.**

A personal portfolio built as a statically generated Nuxt site: no server, no database, no CMS.
Typed content, a small design system in CSS tokens, and an end-to-end suite that keeps it honest.

[![Nuxt](https://img.shields.io/badge/Nuxt-4.5-00DC82?logo=nuxtdotjs&logoColor=white)](https://nuxt.com)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Static](https://img.shields.io/badge/deploy-static-c6a46c)](#deployment)

</div>

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3002
```

Requires **Node 22.19+ or 24.11+** (Nuxt 4's engine range). End-to-end tests use the locally
installed **Google Chrome**; no browser download is needed.

## Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Dev server with HMR on port 3002 (set in `nuxt.config.ts`). Drafts are visible here |
| `npm run generate` | Prerenders the site to `.output/public`. Drafts are excluded |
| `npm run serve` | Serves `.output/public` on port 4173, with gzip (`BASE_PATH=/portfolio/` mounts it under a sub-path) |
| `npm run typecheck` | `vue-tsc` over components, composables, data and config |
| `npm run lint` | ESLint (via `@nuxt/eslint`) |
| `npm run check:contrast` | Checks every documented text/background token pair is at least 4.5:1, in both themes |
| `npm run test:e2e` | Generates, then runs the Playwright suite (layout, accessibility, navigation, contact form) |
| `npm run test:e2e:base` | Generates under `/portfolio/` and runs the smoke, navigation and graph tests there |
| `npm run brand:assets` | Re-renders `favicon.ico`, `apple-touch-icon.png` and the social cards in `public/og/` |
| `npm run resume` | Builds `public/Abdul_Basid_Resume.pdf` from `resume/resume.html` (one page, tagged, ATS-friendly) |

Don't run `dev` and `generate` at the same time: they share the `.nuxt` build directory.

## How it's put together

```
app/
├── app.vue                 NuxtLayout + NuxtPage
├── layouts/default.vue     Skip link, header, footer, command palette, announcers
├── pages/                  index · lab/exeglyph · work/[slug] · notes/[slug]
├── error.vue               The 404 / error page, in the same layout
├── assets/
│   ├── css/                tokens · fonts · base · utilities · motion (main.css imports them)
│   └── fonts/              Geist and Geist Mono, variable, Latin subset (OFL)
├── components/
│   ├── layout/             TheHeader, TheFooter, MobileMenu, SkipLink
│   ├── home/               One component per home section
│   ├── lab/                LabInstrument, DependencyGraph, TraceWaterfall
│   └── ui/                 Small reusable pieces: PageSection, SpecTable, StatusMark, CommandPalette…
├── composables/            One behaviour per file: theme, scroll spy, palette, contact form, SEO…
├── data/                   All content, typed: site, projects, experience, skills, lab, notes, case studies
├── types/                  Content and UI types
└── utils/                  publicPath, cloudinary, formatDate, search, loadScript
modules/sitemap.ts          Writes sitemap.xml from the routes that were actually prerendered
scripts/                    serve-static, check-contrast, brand-assets
tests/e2e/                  Playwright specs
public/                     Résumé PDF, icons, social cards, Exeglyph screenshots, robots.txt
```

**Content is data.** Everything on the site lives in typed files in `app/data/`. Components never
repeat an email address or a URL; they read `data/site.ts`.

**Facts only.** Statuses, roles and claims come from published copy or are left out. Sample
datasets in `data/samples.ts` are fictional and every figure that uses them says so.

**Drafts never ship.** Case studies and notes carry a `draft` flag. Drafts render during
`npm run dev` (with a banner) and are excluded from `npm run generate`, the navigation, the
command palette and the sitemap. The e2e suite checks that drafts return 404 in the built site.

### Adding content

- **A project:** add an entry to `app/data/projects.ts`. Set `status` only if a published source states it.
- **A case study:** add an entry to `app/data/case-studies.ts`, keyed by the project's slug. A section
  renders only when it has blocks. Set `draft: false` when it's ready.
- **A note:** add an entry to `app/data/notes.ts`. The Notes section and its navigation entry appear
  once one note isn't a draft.
- **The résumé:** edit `resume/resume.html`, run `npm run resume`, then set `site.resume.detail` in
  `app/data/site.ts` to the size it prints. The build fails if the résumé grows past one page, and
  the e2e suite fails if the size label on the site no longer matches the file.

## Design system

Tokens live in `app/assets/css/tokens.css` in three layers: primitives → semantic tokens (switched
per theme) → Tailwind utilities via `@theme inline`. Components use `bg-bg`, `text-muted`,
`border-line` and so on, never raw colours or `dark:` variants.

| Token | Dark | Light | Use |
| :--- | :--- | :--- | :--- |
| `--bg` | `#111110` | `#f3f1eb` | Page |
| `--surface` | `#211f1b` | `#e8e5dc` | Raised panels |
| `--fg` | `#f0eee8` | `#161513` | Text |
| `--fg-muted` | `#a19f96` | `#5e5c55` | Secondary text |
| `--fg-faint` | `#86847c` | `#6b6960` | Metadata, on `--bg` only |
| `--accent` | `#c6a46c` | `#7a5a22` | Signal only: status, focus, active state |

Rules worth knowing:

- **One accent**, used as a signal. No gradients, glows or decorative shadows.
- **Type:** Geist for text, Geist Mono for metadata (dates, indices, status, captions).
  The fluid type scale is in `tokens.css` (`text-display` … `text-meta`).
- **Grid:** 4 / 8 / 12 columns (`page-grid`), max content width 1440px (`page-container`).
  Home sections put a numbered index rail in columns 1–2 and content from column 3.
- **No literals at call sites:** sizes, colours and durations come from tokens. Arbitrary Tailwind
  values are for grid placement only.
- **Status** is a shape plus a word (`StatusMark`): ● production, ◐ ongoing, ■ completed, ○ experimental.

## Accessibility and motion

- Every text pair meets WCAG AA (`npm run check:contrast`). The e2e suite runs axe (WCAG 2.2 A/AA)
  on every page in both themes, including the open command palette and mobile menu.
- Overlays (mobile menu, command palette) are native modal `<dialog>`s: focus is contained,
  Escape closes, the page behind is inert, and focus returns to the opener.
- The command palette (⌘K / Ctrl K, or `/`) follows the WAI-ARIA combobox pattern. The Lab tabs
  and the dependency graph are fully keyboard-operable; the graph also has a table view.
- Motion is progressive: page transitions use the View Transitions API, section reveals use CSS
  scroll-driven animations. `prefers-reduced-motion: reduce` turns all of it off, and nothing is
  hidden while waiting for JavaScript.

## Deployment

**Vercel is the primary host**, connected through its GitHub integration. Every push to `master`
deploys to production; other branches get preview URLs. Project settings:

| Setting | Value |
| :--- | :--- |
| Framework Preset | Nuxt.js |
| Build Command | `npm run generate` |
| Output Directory | default |

`npm run generate` keeps the deploy static (Nitro's `vercel-static` preset, no functions).

**GitHub Pages is a mirror** at `/portfolio/`. `.github/workflows/static.yml` builds with
`NUXT_APP_BASE_URL=/portfolio/` and uploads `.output/public`. Every internal link and public file
goes through the router or `publicPath()`, so the same code works under any base path
(`npm run test:e2e:base` checks it).

**Canonical URLs, social cards and the sitemap** need the site's origin:

- On Vercel it comes from `VERCEL_PROJECT_PRODUCTION_URL` automatically.
- Anywhere else, set `NUXT_PUBLIC_SITE_URL` (e.g. `https://example.com`). The Pages workflow reads
  the `SITE_URL` repository variable.
- Without either, absolute URLs and `sitemap.xml` are omitted rather than guessed.

## Contact form

Messages go through **EmailJS** from the browser: no backend. One submit sends two emails, a
notification and an auto-reply. The SDK loads only when someone focuses the form. If EmailJS is
unreachable, the form opens the visitor's mail app with the message filled in.

Config lives at the top of `app/composables/useContactForm.ts`. To point it at another account:

1. Create a service at [emailjs.com](https://www.emailjs.com) → note the **Service ID**.
2. Create two templates, notification and auto-reply → note both **Template IDs**. Each should
   reference `{{name}}`, `{{email}}`, `{{message}}`, `{{reply_to}}`, `{{to_email}}`, `{{title}}`.
3. Copy the **Public Key** from Account → General.
4. Update `EMAILJS_CONFIG` with those values.
5. Under Account → Security, add your domains to **Allowed Origins** and turn on rate limiting.

> The EmailJS public key is meant to be public; that's how their browser SDK works. The allowlist
> in step 5 is what stops it being used elsewhere, so don't skip it.

## Credits

Geist and Geist Mono © The Geist Project Authors, SIL Open Font License 1.1
(`app/assets/fonts/OFL.txt`). Exeglyph screenshots are from the Exeglyph repository.

---

<div align="center">

**[theabdulbasid@gmail.com](mailto:theabdulbasid@gmail.com)** · [LinkedIn](https://www.linkedin.com/in/abdul-bazzi) · [GitHub](https://github.com/abasid448)

<sub>Built in Kerala.</sub>

</div>
