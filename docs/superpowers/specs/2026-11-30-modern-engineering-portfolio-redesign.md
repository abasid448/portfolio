# Portfolio Redesign — Audit, Art Direction and Implementation Plan

> **Status:** approved 2026-11-30 with the §20 defaults, and implemented on this branch
> (uncommitted). §21 records where the build differs from this plan.
> **Branch:** `redesign/modern-engineering-portfolio`, cut from `Develop` at `ba20631`.
> Local only. Nothing is pushed, merged or deployed.

---

## 0. Summary

- The site is a single-page Nuxt 4 static build with clean bones: typed content, one composable
  per behaviour, tokens in one CSS file. The **presentation layer** is the problem, and so is part
  of the **deployment story**. The architecture underneath is fine.
- **The GitHub Pages URL is dead.** `https://abasid448.github.io/portfolio/` returns 404. Since the
  Nuxt cutover, the Pages workflow uploads raw source with no build step. Production actually runs
  on **Vercel** from `master`.
- Almost every item on the brief's "AI aesthetic" list is present: gradient text and buttons,
  ambient glows, a typewriter, a terminal card, count-up counters, a custom cursor, tilt and
  magnetic effects, a scroll indicator, reveal-on-everything, and an illustrated emblem logo.
- **Art direction:** "a spec sheet, set like an editorial." The type and layout borrow from
  technical documentation (index numbers, figure captions, mono metadata, spec tables, hairline
  rules) and set it with editorial scale and asymmetry. Palette: **refined brass on warm graphite**
  (chosen over Graphite/green, reasoning in §2.3). Type: **Geist + Geist Mono**, self-hosted.
- **The biggest risk is content, not code.** Case studies, app screenshots and engineering notes
  don't exist yet, and the brief forbids inventing them. The plan builds every structure, ships
  only verified content, and lists exactly what's needed from you (§20).

---

## 1. Audit

### 1.1 What exists

| Area | Current state |
| :--- | :--- |
| Stack | Nuxt 4.5.1, Vue 3.5, Tailwind CSS 4.3 (CSS-first `@theme`), TypeScript 5.9, vue-tsc |
| Rendering | `nuxt generate`, fully static. One route (`/`) plus `200.html` and `404.html` |
| Structure | `app.vue` → 6 section components, 9 composables, 3 typed data files, inline SVG icon sprite |
| Runtime deps | `nuxt`, `vue`, `vue-router`, `tailwindcss`, `@tailwindcss/vite`. No extras. Good |
| Third-party at runtime | Google Fonts CSS (Inter, Space Grotesk), EmailJS SDK from jsDelivr, Cloudinary (portrait, logo) |
| Content | Hero, About (+ code card + 4 counters), Skills (6 tabbed groups, 45 items with tooltips), Experience (2 jobs, 2 education entries), Projects (6 cards), Contact (details + EmailJS form) |
| Tooling | No lint, no tests, no `typecheck` script. `npx nuxi typecheck` passes with no errors |
| Docs | README (accurate except where noted below), Nuxt migration spec + 7 phase plans in `docs/superpowers/` |

### 1.2 Measured baseline

`npm run generate` → served with `python3 -m http.server` (**no compression, no caching**, so
performance is understated relative to Vercel) → Lighthouse CLI, Chrome, 2026-11-30.

| | Performance | Accessibility | Best Practices | SEO | LCP | FCP | CLS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Mobile | 88 | 93 | 100 | 83 | 3.7 s | 1.9 s | 0 |
| Desktop | 98 | 89 | 100 | 83 | 1.0 s | 0.6 s | 0.04 |

Failing audits: `document-title`, `html-has-lang`, `meta-description`, `render-blocking`,
`unsized-images`, `color-contrast` (desktop), `lcp-discovery`, `image-delivery`.
Build output: 4 prerendered routes, ~185 KB raw JS (Vue + Nuxt runtime), 28 KB CSS.

### 1.3 Deployment findings

| # | Finding | Evidence |
| :--- | :--- | :--- |
| D1 | GitHub Pages serves a 404 | `.github/workflows/static.yml` uploads `path: '.'` with no `npm ci`/`generate`, so there is no `index.html` at the artifact root. The last `github-pages` deployment ran from `master` on 2026-11-30 |
| D2 | Production is Vercel | GitHub deployments API: environment `Production`, ref `5f4cf45` (= `origin/master`), success. README documents Vercel. The repo's `homepage` field still points at the dead Pages URL |
| D3 | The build is not base-path safe | `href="/Abdul_Basid_Resume.pdf"` is absolute, and `app.baseURL` isn't set. Under `/portfolio/` the résumé link breaks. Nuxt reads `NUXT_APP_BASE_URL` at build time, so this is fixable without code forks |
| D4 | Two hosts, no canonical | If both hosts work, neither declares a canonical URL, so search engines see duplicate content |

### 1.4 Patterns that read as generated

| Pattern | Where | Fate |
| :--- | :--- | :--- |
| Ambient radial glows | `body::before` (3 gradients), hero blob | Remove |
| Gold→silver gradient on text, buttons, progress bar, FAB, counters | 10 inline copies of the same `linear-gradient` across 5 files | Remove. Brass is a flat signal colour only |
| Typewriter role rotator | `useTypedText`, hero | Remove |
| Terminal/code-card intro (`Developer.kt`, traffic-light dots) | About | Remove |
| Count-up counters (2+, 6+, 4, 15+) | About | Remove. They're also inaccurate (§1.6) |
| Custom cursor, tilt cards, magnetic buttons | `useCustomCursor`, `useTiltEffect`, `useMagnetic` | Remove. The cursor runs a permanent rAF loop and hides the native cursor |
| Reveal-on-scroll on nearly every element, staggered | `.reveal` + `data-delay` everywhere | Replace with CSS-only, progressive, on section-level elements only |
| Scroll mouse indicator, scroll progress bar, back-to-top FAB | Hero, header, `BackToTop` | Remove. The footer gets a plain "Back to top" link |
| Pill badge "Available for opportunities" | Hero | Keep the information, change the form (§2.6) |
| Identical rounded cards (18px radius) | Projects, form, code card | Replace with editorial index rows + one feature |
| Icon tile per contact line, icon per skill group | Contact, Skills | Remove. Text labels carry the meaning |
| Same centered "label → big title → blurb" heading on every section | `SectionHeading` | Replace with the index rail (§2.5) |
| Illustrated emblem logo (portrait inside gold/silver "AB", small-caps name, rule, mini monogram) | Header, footer (Cloudinary PNG) | Replace with a typographic wordmark |
| Portrait dissolved into the background with warm glow | Hero `portrait-x/y` masks | Replace with a framed editorial photograph (§2.7) |
| Hover tooltips on 45 skills | Skills | Remove. Definitions of "Kotlin" don't help a hiring engineer |

### 1.5 UX and accessibility issues

- `--color-faint` `#6f6b62` on `#0a0a0c` is **3.56:1**, failing AA for the small text it's used on:
  labels, section numbers, tech tags, form hint, scroll indicator.
- Hero, section headings and project cards are `opacity: 0` in the prerendered HTML until JS
  hydrates and an IntersectionObserver fires. Without JS, or with slow JS, the hero is invisible.
  That's also why mobile LCP is 3.7 s. The baseline screenshot caught the headline mid-fade.
- Mobile menu: the toggle has no `aria-expanded`/`aria-controls`, its label is a `☰`/`×` glyph,
  and there's no Escape handling, focus management or background inerting. Two
  `<nav aria-label="Primary">` landmarks exist at once.
- Skills: `role="tab"` without `tabpanel`, `aria-controls` or arrow-key support. Tooltips are hover-only.
- Contact form: the status note isn't an `aria-live` region, and errors aren't tied to fields
  (`aria-invalid`, `aria-describedby`).
- No skip link. No `lang`. No `<title>`.
- Kept: global `prefers-reduced-motion` handling, pointer-type checks in composables, visible focus ring.

### 1.6 Content issues

- **Experience length contradicts itself:** About copy says "1+ year", the code card says
  `years = 1`, and the counter says "2+". The dates (Deelo since Mar 2024) are the only reliable
  source, so the redesign states dates and no year counts.
- "6+ Projects shipped" isn't supported: the flagship is "in active development". "4 App roles
  built" and "15+ Technologies" are the meaningless counters the brief names.
- The typewriter's "Full-Stack Mobile Engineer" overstates the brief's positioning (Android first,
  backend still being learned).
- Clichés: "Turning ideas into shippable apps.", "Let's build something together.", "I'd love to
  hear from you", "Built from scratch, now on Nuxt."
- Projects: status is buried in the role string ("Sole Developer · In active development"). No
  dates, links or visuals, and all six use the same card shape whatever their weight.
- Social links include Facebook and Instagram next to professional channels.

### 1.7 Code and architecture issues

- Literals at call sites despite the token file: the gradient is repeated 10×, `rgba(198,161,91,…)`
  inline, `max-w-[1160px] mx-auto px-6` repeated in every section, and dozens of arbitrary
  `[0.72rem]`/`[26px]` values. `useContactForm` holds its own colour hexes.
- **Identity data is duplicated:** the email appears in 6 places, social URLs in 3 components, and
  section ids in both `app.vue`'s scroll-spy list and the header's nav list.
- Single page only. There's no `pages/` directory, so case-study routes can't exist yet.
- The EmailJS SDK loads render-blocking on every visit, although only form submitters need it.
- `body { overflow-x: hidden }` would hide horizontal-overflow bugs instead of exposing them.

### 1.8 Worth keeping

Typed content files; one-behaviour-per-composable with cleanup; Tailwind v4 CSS-first tokens;
static generation; the EmailJS flow with honeypot and `mailto:` fallback; reduced-motion
discipline; the résumé PDF; the Search Console verification file; the existing portrait.

---

## 2. Art direction

### 2.1 Concept: a spec sheet, set like an editorial

An Android developer's work is invisible: architecture, modules, state, threading. The site
shouldn't decorate that with glow. It should **document** it the way good engineering documentation
does: numbered sections, figures with captions, spec tables, precise metadata. Then it sets that
documentation with editorial confidence: oversized type, an asymmetric grid, real whitespace.
The personality comes from precision and scale, not ornament.

### 2.2 How each reference is used

| Reference | Principle taken | Not taken |
| :--- | :--- | :--- |
| Linear | Restraint. One accent, hairline borders, crisp states, fast UI motion | Purple gradients, glow hero |
| Nothing | Industrial metadata, a signal dot as brand device, mono labels | Dot-matrix type (too derivative) |
| Apple | Product-first presentation: one large visual per project, motion that explains continuity (shared-element page transitions) | Scroll-jacked cinematics |
| Vercel | Developer-tool clarity: ⌘K palette, mono metadata, honest status | Pure black/white palette |
| Swiss editorial | Strong grid, asymmetric composition, type as the main image, flush-left ragged-right | Red-and-black pastiche |

### 2.3 Colour: Brass, not Graphite

**Decision: refined brass on warm graphite.** Both candidates pass contrast. Brass wins on fit:

1. **The portrait is warm.** It's rim-lit in amber, and brass agrees with it. Pale green would fight it.
2. **Projects keep their own colours.** Deelo's UI uses lime (`#A6F219`, services) and purple
   (delivery), and Exeglyph uses indigo/violet. A green accent (`#B9E99A`) would blur into Deelo
   screenshots. Brass stays distinct, so products read as products on a neutral stage.
3. **Continuity.** Visitors who know the current gold site still recognise it. The gradients,
   silver and luxury connotations are what get removed.
4. Pale green on near-black is the "terminal developer" cliché the brief warns against.

Tokens (semantic; theme switches by swapping values, never by `dark:` variants at call sites):

| Token | Dark (default) | Contrast on `bg` | Light | Contrast on `bg` |
| :--- | :--- | :---: | :--- | :---: |
| `--bg` | `#111110` | | `#F3F1EB` | |
| `--surface` | `#211F1B` | | `#E8E5DC` | |
| `--text` | `#F0EEE8` | 16.28 | `#161513` | 16.16 |
| `--text-muted` | `#A19F96` | 7.12 | `#5E5C55` | 5.93 |
| `--text-faint` | `#86847C` | 5.04 | `#6B6960` | 4.87 |
| `--accent` | `#C6A46C` | 8.03 | `#7A5A22` | 5.61 |
| `--line` | `rgb(240 238 232 / 0.10)` | — | `rgb(22 21 19 / 0.12)` | — |
| `--line-strong` | `rgb(240 238 232 / 0.18)` | — | `rgb(22 21 19 / 0.22)` | — |

Rules:
- **One accent.** Brass marks state and signal only: the status dot, active nav, focus ring, link
  hover, the selected palette row, the primary submit. Never a gradient, never a large background
  fill, never decorative.
- `--text-faint` is used **only on `--bg`**. On `--surface` it drops to 4.39:1, so metadata there
  uses `--text-muted`. A small script asserts every documented pair at ≥ 4.5:1.
- Status is never colour-only. It's always a shape plus a text label (§2.6).

### 2.4 Typography

**Decision: Geist (display + text) and Geist Mono (metadata), self-hosted variable WOFF2,
Latin subset, SIL OFL.** One superfamily with a true mono sibling, so headlines and metadata share
a skeleton. That cohesion is what makes the spec-sheet idea work. Space Grotesk is retired: on this
site it's tied to the gradient look, and it's the default display face of a generation of dev
portfolios. The risk is a Vercel association. The warm palette and editorial layout are the
counterweight. (Alternative if you prefer: keep Space Grotesk for display only.)

| Token | Use | Size | Leading | Tracking | Weight |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `--text-display` | Hero name | `clamp(3.75rem, 1.2rem + 10.5vw, 11.5rem)` | 0.86 | −0.055em | 600 |
| `--text-title` | Case-study / note title | `clamp(2.5rem, 1.5rem + 4.4vw, 6rem)` | 0.95 | −0.045em | 600 |
| `--text-section` | Section titles | `clamp(2rem, 1.35rem + 2.8vw, 3.75rem)` | 1.0 | −0.035em | 600 |
| `--text-heading` | Project titles, h3 | `clamp(1.5rem, 1.15rem + 1.5vw, 2.5rem)` | 1.1 | −0.025em | 550 |
| `--text-lead` | Hero statement, standfirsts | `clamp(1.25rem, 1.05rem + 0.9vw, 1.75rem)` | 1.35 | −0.015em | 450 |
| `--text-body` | Body | `clamp(1rem, 0.96rem + 0.18vw, 1.0625rem)` | 1.6 | −0.005em | 400 |
| `--text-small` | Secondary | `0.875rem` | 1.5 | 0 | 400 |
| `--text-meta` | Mono metadata | `0.75rem` | 1.4 | 0.02em | 450 |

Rules: body measure ≤ 64ch; tabular figures for every date and number; mono is for metadata only
(dates, indices, status, stack, captions), never paragraphs. Uppercase only for rail labels, with
modest tracking, not the wide-spaced caps used now. Fonts load with `font-display: swap` plus
metric-matched fallbacks (`size-adjust`, `ascent-override`) so the swap doesn't shift layout.

### 2.5 Layout

- **Grid:** 4 columns < 768px, 8 columns 768–1023px, 12 columns ≥ 1024px.
  Gutter `clamp(1rem, 0.6rem + 1.4vw, 2rem)`, page margin `clamp(1.25rem, 0.5rem + 4vw, 5rem)`,
  content max **1440px**. Hairlines and full-bleed media may run edge to edge.
- **The index rail.** On desktop, columns 1–2 of every section hold a mono label (`02 — Work`).
  Content starts at column 3 or later and is never centred. This is the recurring Swiss device,
  and it replaces the repeated centred heading block. On mobile the rail collapses into a label
  line above the section.
- **Asymmetry rule:** primary content spans 3–9 or 5–12, never a symmetric 3–10. Figures may break
  out to 3–12. Text never exceeds its measure even when the columns allow it.
- **Spacing:** 4px base. `--space-1…11` = 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
  Section padding `clamp(6rem, 4rem + 8vw, 12rem)`.
- **Radii:** 0 for images and layout blocks; 2px for inputs, buttons and tags; 6px for overlays
  (palette, menu). Device frames use the device's own corner geometry.
- **Borders and shadows:** 1px hairlines divide content. The only shadow is `--shadow-overlay`, on
  the palette and mobile menu.
- **No call-site literals:** sizes, colours and durations come from tokens. Arbitrary Tailwind
  values are allowed only for grid placement.

### 2.6 Brand system

- **Wordmark:** "Abdul Basid." in Geist 600 at −0.03em, with a brass full stop. Header, footer, OG images.
- **Monogram:** "ab." in lowercase with the brass dot. Favicon (SVG with a light/dark media query,
  plus regenerated `.ico`), apple-touch-icon, compact mobile header.
- **The full stop is the system.** The brass dot ends the name, marks availability ("● Open to
  opportunities"), and anchors the status vocabulary:

  | Status | Mark | Meaning |
  | :--- | :--- | :--- |
  | `production` | ● filled | Live and used |
  | `ongoing` | ◐ half | Actively being built |
  | `completed` | ■ square | Finished, not maintained as a product |
  | `experimental` | ○ ring | Prototype or study |

  Marks are inline SVG (consistent rendering) and always paired with the text label.
- **Numbering:** sections `01–06`; projects `02.1, 02.2…`; figures `Fig. 2.1`. Spec-sheet logic
  across the whole site.
- **Social preview:** 1200×630 PNG with the wordmark, the one-line role, and a mono footer with the
  URL. One per case study (title + status). Rendered once at authoring time from an HTML template
  with the local Chrome (`scripts/og-images.mjs`, no package dependency) and committed.
- **Retired:** the emblem logo PNG. It stays on Cloudinary, unused.

### 2.7 Imagery

- **Portrait:** your existing photo, unaltered. No masks, glow or tint. It sits in a crisp 4:5
  frame with a hairline edge and a mono caption (`Fig. 1 — Abdul Basid, Kottayam`). The frame
  makes it work in both themes, which the current background-dissolve can't. Served from
  Cloudinary with `srcset` (360–1200w), `sizes`, and explicit dimensions.
- **Project visuals:** real screenshots only, in device frames built in CSS/SVG (no stock
  mockups). A project without screenshots shows an architecture figure built from stated facts,
  or nothing. Never a fake UI.
- **Diagrams:** inline SVG, drawn from the same tokens, themable, with text alternatives.
- **Formats:** committed media as AVIF/WebP at 2–3 widths, converted once at authoring time.

### 2.8 Voice and copy

Write like a careful engineer's README: specific nouns, dates, plain verbs. No superlatives, no
"passionate", no "crafting", no promises about response times. Every claim must trace to existing
content or to you. Drafts below; anything marked ⚠ depends on an answer in §20.

- **Hero:**
  - Name: "Abdul Basid."
  - Statement: "Android developer building native apps with Kotlin and Jetpack Compose, from
    module architecture to ⚠release."
  - **Now:** "Sole Android developer at Deelo, building a multi-module Clean Architecture app.
    On the side: Exeglyph, a local-first codebase visualizer, in development."
- **Section standfirsts:**
  - Work: "Android first, with the web consoles and API work that grew around it."
  - Lab: "Tools and experiments outside the day job. Status is stated plainly: most of it is unfinished."
  - Notes: "Write-ups of technical decisions, mostly from my own projects."
- **About:** "I'm an Android developer in Kottayam, Kerala. Since March 2024 I've been the sole
  Android developer at Deelo, an early-stage startup… I've also shipped the Next.js admin and
  onboarding consoles and contributed to the Node.js GraphQL backend the apps talk to. Backend is
  where most of my learning time goes now. Before Deelo, I trained in Android development at
  Brototype (Sep 2022 – Dec 2023), after a B.Sc. in Computer Science from IHRD Puthuppally."
- **Contact:** "Email is the quickest way to reach me. The form sends to the same inbox."
- **Footer colophon:** "Set in Geist and Geist Mono. Built with Nuxt, statically generated."

### 2.9 The 80/20 ledger

The **20% experimentation** is deliberately limited to six places:

1. The hero plate: monumental name, framed photograph and figure caption, with the name allowed to
   meet the photo's edge.
2. The full-stop system: brand dot = availability light = status vocabulary.
3. Index rail, spec tables and figure numbering as a site-wide documentation language.
4. The Lab "instrument": a working sample-data dependency graph and trace waterfall.
5. ⌘K as a first-class way to get around, with a visible hint (not a hidden trick).
6. Live local time and a colophon in the footer.

Everything else is restrained: plain labels, hairlines, whitespace.

---

## 3. Information architecture

### 3.1 Routes

| Route | Purpose | Notes |
| :--- | :--- | :--- |
| `/` | Home: 01 Index (hero) → 02 Work → 03 Lab → 04 Notes → 05 About → 06 Contact | One long, sectioned page; section anchors stay stable |
| `/work/[slug]` | Case studies | Only for projects with approved case-study content. First: Deelo Android ⚠ |
| `/lab/exeglyph` | Exeglyph showcase | Bespoke page; content verified against the Exeglyph repo docs |
| `/notes/[slug]` | Engineering notes | Drafts excluded from production builds |
| `/sitemap.xml` | Generated from content data | Nitro server route, prerendered to a static file |
| 404 | `error.vue` in the site's own design | Links back to Work, Lab, ⌘K |

No `/work`, `/lab`, `/notes` or `/about` index pages: with this much content the home sections are
the indexes. Add them when a collection outgrows its section.

### 3.2 Navigation

- **Desktop header:** wordmark · Work · Lab · Notes · About · Contact · `Search ⌘K` button ·
  theme toggle. Sticky. A hairline appears once the page has scrolled (sentinel
  IntersectionObserver, no scroll listener). Active link via scroll-spy on `/` and via route
  elsewhere, exposed with `aria-current`.
- **Mobile header:** monogram/wordmark · `⌘K` icon button · "Menu" text button. The menu is a
  full-height sheet: large numbered links, résumé, email, theme toggle. It's a proper disclosure
  (`aria-expanded`, `aria-controls`), with focus moved in and trapped, Escape to close, focus
  restored, and the page behind made `inert`.
- **Command palette:** §10.
- One `nav` landmark per menu, each with a distinct label.

### 3.3 Section ids

A single `data/navigation.ts` defines `{ id, label, index }` for all six sections. The header,
mobile menu, scroll-spy and palette all read it, which removes the current duplication.

---

## 4. Section-by-section design

### 4.1 01 — Index (hero)

Desktop (≥ 1024, 12 columns):

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Abdul Basid.        Work   Lab   Notes   About   Contact     Search ⌘K    ◐  │
├──────────────────────────────────────────────────────────────────────────────┤
│ 01 — INDEX │ Android developer     Kottayam, Kerala · 14:32 IST              │
│            │                                     ● Open to opportunities    │
│            │                                                                │
│            │ Abdul                                       ┌──────────────┐   │
│            │ Basid.                                      │   portrait   │   │
│            │                                             │     4:5      │   │
│            │ (cols 3–10, display size)                   │  cols 10–12  │   │
│            │                                             └──────────────┘   │
│            │                                             Fig. 1 — Kottayam  │
│            │ ─────────────────────────────────────────────────────────────  │
│            │ Android developer building native     NOW                      │
│            │ apps with Kotlin and Jetpack          Sole Android developer   │
│            │ Compose, from module architecture     at Deelo — multi-module  │
│            │ to release.                           Clean Architecture.      │
│            │                                       Side: Exeglyph (◐) →     │
│            │ → Selected work   ↓ Résumé (PDF, 293 KB)                       │
│            │ GitHub ↗   LinkedIn ↗   Email                                  │
└──────────────────────────────────────────────────────────────────────────────┘
```

Mobile (390):

```
┌─────────────────────────┐
│ Abdul Basid.   ⌘K  Menu │
├─────────────────────────┤
│ 01 — INDEX              │
│ Android developer       │
│ Kottayam · 14:32 IST    │
│ ● Open to opportunities │
│                         │
│ Abdul                   │
│ Basid.                  │
│                         │
│ Android developer       │
│ building native apps…   │
│                         │
│ NOW — Sole Android dev… │
│                         │
│ → Selected work         │
│ ↓ Résumé (PDF, 293 KB)  │
│ GitHub  LinkedIn  Email │
│ ┌─────────────────────┐ │
│ │ portrait 4:5 (top-  │ │
│ │ anchored 1:1 crop)  │ │
│ └─────────────────────┘ │
│ Fig. 1 — Kottayam       │
└─────────────────────────┘
```

- Content leads on mobile and the photograph closes the hero, so recruiters see role and links first.
- Fully visible in the static HTML. No entrance animation on the name or statement, which keeps
  LCP free.
- Local time renders on the client after mount (the static HTML shows "IST, UTC+5:30") to avoid a
  hydration mismatch.
- Professional links only: GitHub, LinkedIn, email. ⚠ Facebook and Instagram dropped.

### 4.2 02 — Selected work (home)

```
02 — WORK │ Selected work
          │ Android first, with the web consoles and API work that grew around it.
          │ ┌─────────────────────────────────────────┬──────────────────────────┐
          │ │                                         │ 02.1                      │
          │ │  FEATURE VISUAL                         │ Deelo — Android           │
          │ │  device frames with real screenshots ⚠  │ Role    Sole Android dev  │
          │ │  — or Fig. 2.1 architecture figure      │ Period  Mar 2024 — now    │
          │ │                                         │ Status  ◐ ongoing ⚠       │
          │ │                                         │ Stack   Kotlin, Compose…  │
          │ │                                         │ Read the case study →     │
          │ └─────────────────────────────────────────┴──────────────────────────┘
          │ ──────────────────────────────────────────────────────────────────────
          │ 02.2  Connect — social app      Kotlin · Compose · Ktor   ■ completed⚠ +
          │ ──────────────────────────────────────────────────────────────────────
          │ 02.3  Agent Admin Dashboard     Next.js · Apollo · ws     ● production  +
          │ ──────────────────────────────────────────────────────────────────────
          │ 02.4  Onboarding portal & landing  Next.js · GSAP         ● production  +
          │ 02.5  Deelo — React Native      Expo · Apollo             ⚠            +
          │ 02.6  Deelo backend API         Node · Apollo · Mongo     ● production  +
```

- **One feature, then an index.** The flagship gets a full-width plate. The other projects are
  rows, ordered Android → web → cross-platform → backend.
- Rows are disclosures (`button` + `aria-expanded`). Expanding shows the description, full stack,
  your role and links. When a project gains screenshots or a case study, the row gains a preview
  image and a "Read" link. There are no dead links and no empty hover previews.
- Hover (fine pointer only): the title shifts 8px, an arrow appears and the row rule turns brass
  (160ms).
- Existing descriptions and stacks are kept verbatim except for the status, which moves into its
  own field.

### 4.3 Case study template (`/work/[slug]`)

```
02 — WORK / DEELO ANDROID
Deelo — Android                                   (title size)
One-line summary
┌ Role ┬ Period ┬ Status ┬ Platform ┬ Stack ┬ Links ┐   (spec table)
[ Hero visual — shared-element target from the home feature ]
┌ rail: sticky TOC ┐  Overview · Problem · Role · Architecture · Technology choices ·
│ (scroll-spy)     │  Implementation · Challenges · Trade-offs · Outcomes · Lessons
└──────────────────┘  body at 64ch; figures break out to cols 3–12
Next: <next project> →
```

- The ten sections the brief lists are the schema. **A section renders only if it has approved
  content.** Nothing marked draft, TODO or lorem ever reaches a production build: a build-time
  check fails the generate if a non-draft study contains an empty section marker.
- Architecture figures are SVG, built from facts you confirm. Module names appear only if you
  approve them.

### 4.4 03 — Lab (home) and `/lab/exeglyph`

Home section, designed as a tool rather than a dashboard:

```
03 — LAB │ Lab
         │ Tools and experiments outside the day job. Status is stated plainly.
         │ ┌ exeglyph ───────────────────────────── ◐ ongoing · phase 1 complete ┐
         │ │ Overview │ Graph (sample) │ Trace (sample) │ Screens               │
         │ ├──────────────────────────────────────────────────────────────────────┤
         │ │  active panel                                                       │
         │ └ SAMPLE DATA — illustrative, not Exeglyph output ────────────────────┘
         │ Codebase intelligence & runtime visualizer.   Works today │ Planned
         │ Read about Exeglyph →                 More experiments on GitHub ↗
```

- **Overview panel:** what works today, verified against the Exeglyph README: import a local
  repository, index statistics, file tree, read-only source viewer, ⌘K palette and ⌘P find file.
  What's planned is labelled "planned": static analysis, module/file graphs, API explorer, OTLP
  trace receiver, span-to-code correlation.
- **Graph (sample):** a small dependency graph in inline SVG, no library. Focusing or hovering a
  node highlights its upstream and downstream paths, and edges carry Exeglyph's real vocabulary:
  `confirmed`, `inferred`, `unresolved`. Keyboard: arrow keys move between nodes, Enter pins the
  selection. The data is a fictional module set in `data/samples/`, and the caption says so.
- **Trace (sample):** a request waterfall, `POST /graphql → resolver → service → repository → db`,
  with sample timings. The caption says it's sample data.
- **Screens:** the real Exeglyph screenshots (welcome, overview, explorer, palette), optimized.
  ⚠ The current captures show a local filesystem path in the UI and need recapturing or cropping.
- Tabs are a real tablist (arrow keys, `aria-controls`). Graph and trace hydrate only when visible
  (`hydrate-on-visible`), so the home page doesn't pay for them up front.
- **Data-driven:** `DependencyGraph` and `TraceWaterfall` take typed datasets, so a future
  Exeglyph JSON export can replace the samples without touching the components.

`/lab/exeglyph` page: problem and users, principles (local-first, read-only, never executes
imported code), monorepo architecture (contracts / indexer / analyzer / server / web), an ADR digest
(one line per decision), the confirmed/inferred/unresolved limitation model, status and roadmap,
screenshots. Every statement is checked against the Exeglyph repo docs at implementation time.
Material about third-party or employer codebases is excluded.

### 4.5 04 — Notes

- Home: a plain list. Mono date · title · one-line summary · reading time. Three most recent, plus
  "All notes" if more than three exist.
- Note page: title, date and updated date, tags, 64ch body, figures, mono code blocks (no syntax
  highlighter dependency), and a link to the related project.
- Drafts (`draft: true`) render in dev, are excluded from the generated site, and never appear in
  the palette or sitemap.
- ⚠ **Initial content** decides whether the section ships at launch (§20).

### 4.6 05 — About

- Columns 3–7: the bio (§2.8). Columns 9–12: a **timeline spec table** (Period · Role · Org) for
  Deelo, Brototype and the B.Sc. No dots, gradient line or icons.
- **Toolbox:** three honest groups instead of 6 tabbed groups with tooltips. ⚠ The final grouping
  is yours to confirm:
  - **Daily:** Kotlin, Jetpack Compose, Material 3, Hilt, Coroutines & Flow, Room, DataStore,
    Navigation Compose, Coil, Maps Compose, Apollo (Android).
  - **Shipped with:** React, Next.js, TypeScript, Tailwind, shadcn/ui, Apollo Client, graphql-ws,
    React Native, Expo.
  - **Working knowledge, learning:** Node.js, Express, Apollo Server, MongoDB/Mongoose, Redis, AWS
    S3, Ktor, JWT/RBAC.
- **Interests:** Android architecture and modularization, real-time GraphQL, developer tooling.
- No counters, code card or portrait repeat.

### 4.7 06 — Contact

- The email address set large as the primary action (`mailto:`), with a Copy button that confirms
  in an `aria-live` region. Sized with `clamp` so it fits at 360px without overflowing.
- A secondary spec list: LinkedIn, GitHub, phone ⚠, location + local time, résumé.
- The form keeps EmailJS, the honeypot and the `mailto:` fallback. Changes: the SDK loads lazily
  on first focus of the form (a ~10-line `loadScript` util; Nuxt's built-in `useScript` is a stub
  without `@nuxt/scripts`); field-level errors with `aria-invalid`/`aria-describedby`; the status
  message in `aria-live`; colours from tokens.

### 4.8 Footer and 404

- **Footer:** wordmark · "Kottayam, Kerala · local time" · GitHub, LinkedIn, Email, Résumé ·
  "Back to top" · "Press ⌘K to jump anywhere" · colophon · ©.
- **404:** "Nothing at this address." Links to Work and Lab, and a ⌘K hint. Same shell.

---

## 5. Content model (`app/types/content.ts`)

```ts
type ProjectStatus = 'production' | 'ongoing' | 'completed' | 'experimental'
type ProjectKind = 'android' | 'web' | 'cross-platform' | 'backend'

interface Project {
  slug: string
  title: string
  kind: ProjectKind
  status: ProjectStatus
  involvement: string            // "Sole Android developer", "Contributor"
  period?: { start: string; end?: string } // 'YYYY-MM'; omitted when unknown
  summary: string                // one line
  description: string            // existing copy, preserved
  stack: string[]
  links?: Link[]
  media?: Media[]                // real screenshots only
  featured?: boolean
}

interface CaseStudy {
  projectSlug: string
  draft: boolean
  sections: Partial<Record<CaseSectionId, Block[]>> // brief's 10 sections
}

interface Note {
  slug: string; title: string; summary: string
  published: string; updated?: string; tags: string[]
  draft: boolean; related?: string; blocks: Block[]
}

type Block =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'figure'; figure: FigureRef; caption: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'quote'; text: string }
```

Content stays in typed `.ts` files, consistent with the README's "content is data" principle. No
Markdown pipeline or Nuxt Content: with fewer than ten long-form pieces, a dependency isn't
justified. If notes grow past roughly ten, `@nuxt/content` is the upgrade path.

`data/site.ts` becomes the single source for identity: name, role, location, timezone, email,
phone, links, résumé path and size, availability, canonical URL.

---

## 6. Component architecture

```
app.vue                      Shell: SkipLink, TheHeader, <NuxtPage>, TheFooter, LazyCommandPalette, IconSprite
error.vue                    404/500
pages/
  index.vue                  Composes home sections; sets page SEO
  work/[slug].vue            Case study, 404s for unknown/draft slugs
  lab/exeglyph.vue
  notes/[slug].vue
components/
  layout/   TheHeader · TheFooter · MobileMenu · SkipLink
  home/     HomeHero · WorkSection · WorkFeature · WorkIndex · LabSection · NotesSection · AboutSection · ContactSection
  case/     CaseHeader · CaseToc · CaseNext
  lab/      LabInstrument · DependencyGraph · TraceWaterfall · ScreenGallery
  ui/       SectionRail · Wordmark · StatusMark · SpecTable · ArrowLink · DeviceFrame · FigureBlock
            ContentBlocks · ThemeToggle · LocalTime · CopyButton · CommandPalette · IconSprite
composables/
  useScrollSpy (kept, generalised) · useContactForm (refactored) · useTheme · useCommandPalette
  useFocusTrap · useLocalTime · usePageSeo
utils/      loadScript · cloudinary (srcset builder) · publicPath (base-URL-safe public asset links)
data/       site · navigation · projects · experience · skills · lab · notes/* · case-studies/* · samples/*
types/      content.ts
```

Boundaries: **data** has no Vue; **composables** have no markup; **ui/** components are
presentational with typed props and no data imports; **home/**, **case/** and **lab/** compose ui/
with data. Page components own SEO and data lookup only.

---

## 7. Files

**Create:** everything in §6 not listed under Modify, plus:
`app/assets/css/{tokens,base,typography,motion}.css` ·
`public/fonts/{Geist,GeistMono}-Variable.woff2` + `OFL.txt` · `public/favicon.svg` ·
`public/apple-touch-icon.png` · `public/og/*.png` · `public/media/exeglyph/*` ·
`server/routes/sitemap.xml.ts` · `scripts/og-images.mjs` · `scripts/check-contrast.mjs` ·
`tests/e2e/*.spec.ts` + `playwright.config.ts` (if §8 is approved) ·
per-phase plans in `docs/superpowers/plans/`.

**Modify:**
`nuxt.config.ts` (lang, title template, default meta, `app.viewTransition`, font preload, remove
Google Fonts and EmailJS tags, prerender routes) · `app/app.vue` · `app/assets/css/main.css` ·
`app/components/layout/TheHeader.vue`, `TheFooter.vue` (rewritten) ·
`app/components/ui/IconSprite.vue` (trimmed to used icons) · `app/composables/useContactForm.ts` ·
`app/composables/useScrollSpy.ts` · `app/data/{projects,experience,skills}.ts` (restructured,
facts preserved) · `package.json` (scripts; dev deps if approved) · `public/favicon.ico` ·
`README.md` (design system, structure, deployment truth) · `.gitignore` (test artifacts) ·
`.github/workflows/static.yml` (per §16 decision).

**Delete:**
`app/components/sections/*` (6 files; content migrates) ·
`app/components/ui/{CustomCursor,BackToTop,SectionHeading}.vue` ·
`app/composables/{useCountUp,useCustomCursor,useMagnetic,useTiltEffect,useTypedText,useScrollReveal,useScrollState}.ts`.

**Untouched:** `public/Abdul_Basid_Resume.pdf`, `public/google3d0d20d5c11ad22f.html`,
`public/robots.txt` (gains a `Sitemap:` line), `.vscode/` (a leftover from the vanilla site, but
out of scope).

---

## 8. Dependencies

- **Runtime: none added.** Two third-party runtime loads are removed: the Google Fonts CSS
  (self-hosted instead) and the eager EmailJS script (loaded on demand instead).
- **Dev-only, recommended (⚠ your call):**
  - `@playwright/test` + `@axe-core/playwright`: e2e and accessibility suite covering six
    viewports, overflow, keyboard paths, palette, theme, console errors and the base-path build.
    These are what make the brief's validation phase repeatable. No bundle impact.
  - `@nuxt/eslint` + `eslint`: lint, since the repo has none. Optional.
  - Versions are whatever is current at install time, pinned by the lockfile.
- **Authoring-time tools (not installed in the project):** local Chrome for OG rendering; a
  one-off `npx` image converter for AVIF/WebP.

---

## 9. Motion and interaction

**Principles:** motion explains a change of state or place. UI responses take ≤ 240ms and page
transitions ≤ 400ms. Nothing loops, nothing follows the cursor, nothing runs on scroll position
except the scroll-driven reveals below. With `prefers-reduced-motion: reduce`, every transition
collapses to instant and the site loses nothing.

| Interaction | Technique | Duration | Reduced motion |
| :--- | :--- | :--- | :--- |
| Page navigation | View Transitions via `app.viewTransition: true` (Nuxt 4.5 disables it under reduced motion) | 320ms crossfade | Instant |
| Project → case study | Shared element: feature visual and title carry `view-transition-name: project-<slug>` | 400ms morph | Instant |
| Section entrance | CSS `animation-timeline: view()` on rails and figures only, inside `@supports`. Default state is visible | Over entry range | None |
| Work row hover | Title shifts 8px, arrow in, rule to brass | 160ms | Colour only |
| Link hover | Underline grows from the left | 200ms | Instant |
| Lab graph focus | Non-path nodes dim to 30% | 200ms | Instant |
| Trace waterfall | Bars scale in once when first visible, 40ms stagger | ~600ms total | Static |
| Command palette | Fade + 4px rise + 0.98→1 scale | 140ms | Instant |
| Mobile menu | Sheet fade/slide as a whole, no per-link stagger | 220ms | Instant |
| Theme switch | View Transition crossfade where supported | 240ms | Instant |

Tokens: `--ease-out: cubic-bezier(0.2, 0.7, 0.2, 1)`, `--ease-in-out: cubic-bezier(0.6, 0, 0.2, 1)`,
`--dur-fast: 160ms`, `--dur-base: 240ms`, `--dur-slow: 400ms`. **No animation library.**
Browsers without View Transitions or scroll-driven animations get instant, fully visible pages.

---

## 10. Command palette

- **Open:** ⌘K / Ctrl+K, `/` when focus isn't in a field, or the visible header button (so it works
  on touch). **Close:** Escape, backdrop click, or selecting an item.
- **Groups:** Sections (6) · Work (projects and case studies) · Lab · Notes · Actions (Download
  résumé, Copy email, Open GitHub, Open LinkedIn, Switch theme).
- **Search:** token-prefix plus substring scoring over title and keywords. About 40 lines, no
  fuzzy-search library.
- **Accessibility:** `role="dialog"` with `aria-modal` and a label; combobox input with
  `aria-activedescendant` over a `role="listbox"` with grouped options; arrow, Home and End keys;
  Enter to run; focus trapped and restored to the opener; result count announced politely.
- Lazy-loaded on first open, so home-page JS doesn't include it.
- Every item maps to a real destination or action. There are no placeholder commands.

---

## 11. Appearance modes

- Dark is the designed default. The first visit follows `prefers-color-scheme`. The toggle cycles
  dark ↔ light and persists in `localStorage`.
- A tiny inline script in `<head>` sets `data-theme` before first paint, so there's no flash. The
  toggle's icon state is resolved on the client to avoid a hydration mismatch.
- `color-scheme` is set per theme so form controls and scrollbars match.
- Tailwind maps utilities to semantic variables (`@theme inline`), so components never use `dark:`.

---

## 12. Responsive behaviour

| Width | Grid | Hero | Work | Lab | Contact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 360 | 4 col | Name ≈ 60px, 2 lines; photo last, 1:1 crop | Feature stacks (visual → spec); rows: number + title + status | Tabs scroll as a segmented control; graph uses a vertical layout variant | Email ≈ 24px |
| 390 | 4 col | Same | Same | Same | Same |
| 768 | 8 col | Name full width; photo beside the statement | Spec table beside the visual | Graph horizontal layout | Form below details |
| 1024 | 12 col | Desktop composition begins; rail appears | Full feature plate | Full instrument | Two columns |
| 1440 | 12 col, max | Reference composition | Reference | Reference | Reference |
| 1920 | 12 col, centred max 1440 | Name capped at 11.5rem; hairlines run full bleed | Same | Same | Same |

`overflow-x: hidden` on `body` is removed so overflow bugs are visible. The e2e suite asserts
`scrollWidth === clientWidth` at all six widths on every route.

---

## 13. Performance plan and budgets

- Hero text visible in the static HTML (no opacity gate). Expected to remove most of the 3.7 s
  mobile LCP.
- Self-hosted fonts: two variable WOFF2 files, Latin subset, preload the Geist file only, metric
  fallbacks.
- No render-blocking third parties. EmailJS is on demand.
- Portrait: `srcset`/`sizes`, explicit width and height, `fetchpriority="high"`. All other media:
  `loading="lazy"`, `decoding="async"`, AVIF/WebP, explicit dimensions.
- Lazy hydration for the Lab figures; lazy component for the palette.
- Remove seven composables' worth of listeners and the permanent cursor rAF loop.

| Budget (home, measured) | Target |
| :--- | :--- |
| Initial JS (gzip) | ≤ 90 KB |
| CSS (gzip) | ≤ 20 KB |
| Fonts | ≤ 2 files, ≤ 100 KB total |
| LCP (Lighthouse mobile) | ≤ 2.0 s |
| CLS | ≤ 0.02 |
| Lighthouse (mobile + desktop) | 95+ in all four categories, as targets. Actual numbers reported as measured |

Measurement: the same Lighthouse method as the baseline, **plus** a run behind a
compression-capable static server, so both comparisons are fair. Both are reported.

---

## 14. Accessibility plan

WCAG 2.2 AA as the bar. Specifically: skip link; landmarks (`header`, `nav` ×2 with distinct
labels, `main`, `footer`); one `h1` per page and an ordered heading outline; `lang="en"`; visible
2px brass focus ring with offset on every interactive element; 44×44px minimum touch targets;
disclosures, tabs, dialog and combobox per WAI-ARIA APG patterns; `aria-live` for copy and form
status; text alternatives for every figure (graph and trace also get a tabular fallback);
reduced-motion parity; no information by colour alone; contrast pairs verified by script; axe
scans in e2e on every route in both themes.

---

## 15. SEO and sharing

`useSeoMeta` per page: title template (`%s — Abdul Basid`), description, canonical (⚠ production
domain), Open Graph and Twitter card with per-page images. JSON-LD `Person` on home and `Article`
on notes. Prerendered `sitemap.xml` generated from content data, referenced from `robots.txt`.
`theme-color` per scheme. The Search Console verification file stays.

---

## 16. Deployment

⚠ **Decision needed.** Recommended: **Vercel stays production; the build becomes base-path safe;
the Pages workflow is fixed rather than deleted.**

- All internal links use `NuxtLink` or route paths. Public files (résumé, OG images) go through a
  `publicPath()` helper that respects `app.baseURL`.
- `static.yml` gains `setup-node` → `npm ci` → `NUXT_APP_BASE_URL=/portfolio/ npm run generate`
  → upload `.output/public`. It only runs when this reaches `master`, and nothing is deployed from
  this branch.
- Canonical URLs point at the Vercel production domain on both hosts.
- Alternative: delete the Pages workflow and update the repo's `homepage` field (a GitHub setting
  only you can change).
- The e2e suite runs once against a `/portfolio/` base build to prove the base path works.

---

## 17. Validation plan

1. `npm run generate`, `npm run typecheck`, and `npm run lint` (if adopted). Exit codes and errors
   reported as-is.
2. e2e (if adopted), against the generated output: every route loads with zero console errors;
   no horizontal overflow at 360/390/768/1024/1440/1920; header, mobile menu and palette fully
   keyboard-operable; theme persists without a flash; résumé, email and external links resolve;
   contact form validation and fallback (EmailJS mocked, no real emails sent); axe on every route
   in both themes; a base-path build pass.
3. Screenshots of every route at all six widths in both themes, reviewed visually.
4. Link check over the generated HTML (internal links and anchors resolve; external links listed).
5. Lighthouse mobile + desktop on `/`, one case study and the Lab page, reported against the
   baseline in §1.2.

---

## 18. Implementation phases

Each phase leaves the site building and viewable, and ends with generate + typecheck (+ e2e once
it exists) and screenshots at 390 and 1440.

| # | Phase | Delivers | Blocked by |
| :---: | :--- | :--- | :--- |
| 1 | Foundations | Tokens (both themes), fonts, base CSS, `site.ts`, `navigation.ts`, head/SEO defaults, theme init, wordmark + favicon; effects removed | — |
| 2 | Shell | `pages/` routing, TheHeader + MobileMenu, TheFooter, SkipLink, `error.vue`, ThemeToggle | 1 |
| 3 | Hero | HomeHero, LocalTime, portrait srcset | 2 |
| 4 | Work | Content model, WorkFeature, WorkIndex, StatusMark, SpecTable | 2, statuses ⚠ |
| 5 | Case study | Template, TOC, shared-element transition, Deelo Android content | 4, content ⚠ |
| 6 | Lab | LabInstrument, DependencyGraph, TraceWaterfall (sample data), `/lab/exeglyph`, screenshots | 2, screenshots ⚠ |
| 7 | Notes | Model, list, note page, draft gating, first notes | 2, content ⚠ |
| 8 | About + Contact | Bio, timeline, toolbox, contact refactor with lazy EmailJS | 2, toolbox ⚠ |
| 9 | Command palette | Palette, item index, keyboard model | 4–8 |
| 10 | Motion pass | View transitions, scroll-driven reveals, hover states, reduced-motion audit | 3–9 |
| 11 | SEO + assets | OG images, sitemap, JSON-LD, robots | 3–8 |
| 12 | Deployment + docs | Workflow per §16, README rewrite | 1–11 |
| 13 | Validation + report | §17 in full; final report with before/after | all |

Blocked phases go ahead structurally. Their content waits. On approval, each phase gets a
task-level plan in `docs/superpowers/plans/`, following this repo's existing practice.

---

## 19. Risks

| Risk | Mitigation |
| :--- | :--- |
| **Content gaps** (case study facts, screenshots, notes) leave a polished but thin site | Structures ship; content renders only when approved; build check blocks empty non-draft sections. Worst case at launch: home + Lab + Exeglyph page are complete, and case studies follow |
| Employer confidentiality: Deelo screenshots or architecture may not be public | Nothing Deelo-internal beyond existing site copy is published without your explicit OK |
| Exeglyph screenshots expose a local filesystem path | Recapture with a neutral path, or crop |
| Geist reads as "Vercel" | Warm palette and editorial layout carry the identity; Space Grotesk fallback option |
| View Transitions / scroll-driven animations unsupported in some browsers | Progressive enhancement only; default state is complete and visible |
| Lazy EmailJS regresses the form | e2e covers validation, mocked send and `mailto:` fallback |
| Base-path regressions on Pages | Dedicated base-path build in e2e |
| Hydration mismatches (theme, local time) | Client-only rendering for both, with static fallbacks |
| Local Lighthouse ≠ production | Two measurement setups reported; production numbers only after you deploy |
| Scope creep (13 phases) | Phases are independently shippable; you can stop after any phase |

---

## 20. Decisions needed

Defaults are what I'll do if you approve without changes.

1. **Hosting:** keep Vercel as production, make the build base-path safe, fix the Pages workflow.
   *Default: yes.* Also needed: **the production domain**, for canonical and OG URLs.
2. **Deelo Android facts:** is it publicly released (decides "ongoing" vs "production", and the
   hero's "to release" wording)? What may be shown publicly (screenshots, module structure)?
   Where should case-study facts come from: your notes, or (with your OK) a read-only pass over the
   app repo to draft a high-level architecture summary for your review? *Default: no case study
   until you provide or approve facts. The project shows existing copy only.*
3. **Statuses** for Connect, the React Native build, and the web and backend projects. *Default:
   only statuses stated in existing copy; the rest stay unlabelled until confirmed.*
4. **Exeglyph:** OK to show screenshots after recapture/crop? OK to say it isn't public yet?
   *Default: yes to both.*
5. **Notes at launch:** seed with two notes adapted from Exeglyph's ADRs (drafts for your review),
   wait for your own, or hide the section until the first note exists. *Default: two ADR-based
   drafts; the section stays hidden until you approve one.*
6. **Other Lab entries** from your public repos (e.g. `theming-compose`,
   `MVVM-Clean-Architecture-CryptoCurrencyApp`, `NetflixClone-JetackCompose`). *Default: Exeglyph
   only, plus a GitHub link.*
7. **Dev tooling:** Playwright + axe (recommended), `@nuxt/eslint` (optional). *Default: both.*
8. **Social and contact:** drop Facebook and Instagram; keep the phone number on Contact.
   *Default: yes.*
9. **Typeface:** Geist + Geist Mono. *Default: yes.* Alternative: Space Grotesk display.
10. **Commits:** commit per phase on this branch (Conventional Commits, local only, no push)?
    *Default: no commits until you say so.*

---

## 21. Implementation notes: where the build differs from this plan

| Plan | Built | Why |
| :--- | :--- | :--- |
| `useFocusTrap` composable for the menu and palette | Native modal `<dialog>` | The browser provides focus containment, Escape and an inert page; less code to get wrong |
| Custom live-region announcer | Nuxt's built-in `useAnnouncer` + `<NuxtAnnouncer>`, plus `<NuxtRouteAnnouncer>` | Nuxt 4.5 ships both; the route announcer also covers client-side page changes |
| AVIF and WebP media | WebP only | Converted with Chrome's canvas encoder (no image tooling dependency); Chrome cannot encode AVIF |
| `server/routes/sitemap.xml.ts` | `modules/sitemap.ts`, built from Nitro's `prerender:done` routes | The sitemap can't list a draft or miss a page, and needs no content imports on the server |
| Status mark ● for the brand dot | Brass **square** | Geist draws the full stop as a square; the favicon and availability marker follow it |
| Section reveals on rails and figures | As planned, plus `::details-content` height transitions on project rows | Progressive; Chrome only, instant elsewhere |
| Initial JS ≤ 90 KB gzip | **101 KB** (measured) | Vue runtime ≈ 42 KB, Nuxt + router + layout ≈ 23 KB (the router came with multi-page routes), home page ≈ 9 KB. Lighthouse performance is still 99–100 |
| `@types/node` not planned | Added (dev only, types) | `nuxt.config.ts` reads `process.env`; typecheck needs Node's types |

Measured on 2026-11-30, Lighthouse via the same method as §1.2 (Python static server, no
compression): mobile home 99 / 100 / 100 / 100, LCP 1.5 s, CLS 0 (baseline 88 / 93 / 100 / 83,
LCP 3.7 s). With gzip (`npm run serve`): 100 in every category on home and `/lab/exeglyph`,
mobile and desktop.

Bug found during implementation, now fixed structurally: Vue's compiler forces `<svg>` into its
own block so its children are patched in the SVG namespace. But an element placed directly under a
`v-for` over a constant list (a literal array, or a `const` in `<script setup>`) is compiled into a
stable fragment, which strips that block, because the forced block doesn't set `isBlockRequired`.
The SVG's children were then patched as HTML and threw on the first update. This is still present in
Vue 3.5.46, the latest release at the time of writing. The fix: each graph layout is its own
component (`GraphCanvas.vue`) with `<svg>` as its root, and a component root is always its own block.
`tests/e2e/graph.spec.ts` exercises updates in both layouts on both pages and fails on the original
error. It was confirmed red against the broken pattern before the fix. The same pass fixed the
narrow layout's label overflow and the Lab tabs overflowing their frame at 360px.
