# Modern Engineering Portfolio — Implementation Plan

> **For agentic workers:** executed inline in the approving session (superpowers:executing-plans).
> Steps use checkbox (`- [x]`) syntax for tracking. Code is written directly during execution;
> this plan fixes files, interfaces and verification, and the spec fixes the design.

**Goal:** Rebuild the portfolio's presentation layer and information architecture to the approved
spec, `docs/superpowers/specs/2026-11-30-modern-engineering-portfolio-redesign.md`.

**Architecture:** Nuxt 4 static site. Pages for home, case study, Lab and notes, all sharing a
default layout. Content is typed TS in `app/data`. Semantic tokens in CSS are mapped into
Tailwind v4 with `@theme inline`. Overlays are native `<dialog>`. No runtime dependencies are added.

**Tech stack:** Nuxt 4.5, Vue 3.5, Tailwind 4.3, TypeScript 5.9; dev: Playwright 1.65,
@axe-core/playwright, @nuxt/eslint + ESLint.

## Global constraints

Copied from the spec. Every task includes these.

- Approved defaults (§20): Vercel stays production; base-path-safe build; Pages workflow builds
  `.output/public`. No published Deelo case study: a draft only, from existing copy. Statuses
  appear only where existing copy states them. Exeglyph shows only; its screenshots are cropped
  so no local path appears. Notes are ADR-based drafts, and the Notes section is hidden in
  production. Facebook and Instagram are dropped; the phone number stays. Geist + Geist Mono.
  **No commits.**
- Never invent facts, metrics, statuses, links or capabilities. Sample data is labelled "Sample data".
- No literals at call sites: colours, sizes and durations come from tokens. Arbitrary Tailwind
  values only for grid placement.
- One accent (`--accent`), used only as a signal. No gradients, glows or shadows except `--shadow-overlay`.
- `--text-faint` only on `--bg`. Every documented contrast pair ≥ 4.5:1 (script-checked).
- Motion: UI ≤ 240ms, pages ≤ 400ms, nothing loops, everything collapses under
  `prefers-reduced-motion`.
- All internal links via `NuxtLink`; public files via `publicPath()`.
- Hero and all text are visible in the static HTML (no opacity gates).

---

### Task 1: Foundations

**Files:** create `app/assets/css/{tokens,fonts,base,utilities,motion}.css`,
`app/assets/fonts/*` (done), `app/data/site.ts`, `app/data/navigation.ts`,
`app/types/content.ts`, `app/utils/{publicPath,cloudinary}.ts`, `scripts/check-contrast.mjs`,
`eslint.config.mjs`; modify `app/assets/css/main.css`, `nuxt.config.ts`, `package.json`,
`.gitignore`; delete the effect composables and `CustomCursor`, `BackToTop`, `SectionHeading`.

**Produces:** Tailwind utilities `bg-bg bg-surface text-fg text-muted text-faint text-accent
border-line border-line-strong`; `text-display|title|section|heading|lead|body|small|meta`;
`page-container`, `page-grid`, `section-space`, `rail-label`, `measure`;
`site` (identity), `homeSections`/`navSections`; `publicPath(path: string): string`;
`cloudinarySrcset(id: string, widths: number[]): string`.

- [x] Tokens (both themes), fonts with metric fallbacks, base and utilities CSS
- [x] `nuxt.config.ts`: lang, viewTransition, theme-init script, runtimeConfig `siteUrl`, eslint module; remove Google Fonts and the eager EmailJS script
- [x] Scripts: `typecheck`, `lint`, `check:contrast`, `serve`, `test:e2e`, `test:e2e:base`
- [x] Verify: `npm run check:contrast` passes; generate + typecheck pass

### Task 2: Shell

**Files:** `app/app.vue`, `app/layouts/default.vue`, `app/error.vue`,
`app/components/layout/{TheHeader,TheFooter,MobileMenu,SkipLink}.vue`,
`app/components/ui/{Wordmark,ThemeToggle,ArrowLink,IconSprite,LiveAnnouncer}.vue`,
`app/composables/{useTheme,useScrollSpy,useAnnouncer,useShortcutLabel}.ts`,
`app/pages/index.vue`, `app/composables/usePageSeo.ts`.

**Produces:** `useTheme(): { theme, toggle }`; `useActiveSection(): Ref<string>`;
`useScrollSpy(ids: string[])`; `useAnnouncer(): { announce(msg) }`;
`usePageSeo({ title?, description, path, image?, type? })`.

- [x] Layout with skip link, sticky header (sentinel hairline), footer, announcer
- [x] Mobile menu as a native modal `<dialog>` with a disclosure button
- [x] Verify: generate; keyboard pass on header and menu at 390 and 1440

### Task 3: Hero

**Files:** `app/components/home/HomeHero.vue`, `app/components/ui/{LocalTime,StatusMark}.vue`,
`app/composables/useLocalTime.ts`.

- [x] Plate composition per spec §4.1; portrait `srcset`; local time on the client only
- [x] Verify: screenshots at 360/390/768/1024/1440/1920, no overflow

### Task 4: Work

**Files:** `app/data/projects.ts` (restructured), `app/components/home/{WorkSection,WorkFeature,WorkIndex}.vue`,
`app/components/ui/{PageSection,SpecTable,LayerDiagram}.vue`.

- [x] Feature plate (Deelo Android + Fig. 2.1 layering schematic from stated stack only)
- [x] Index rows as native `<details>`; existing descriptions preserved; statuses only where stated

### Task 5: Case study (draft)

**Files:** `app/data/case-studies.ts`, `app/pages/work/[slug].vue`,
`app/components/ui/ContentBlocks.vue`, `app/components/case/CaseToc.vue`.

- [x] Draft Deelo Android study from existing copy only; 404 in production; draft banner in dev

### Task 6: Lab

**Files:** `app/data/lab.ts`, `app/data/samples/{dependency-graph,trace}.ts`,
`app/components/home/LabSection.vue`, `app/components/lab/{LabInstrument,DependencyGraph,TraceWaterfall}.vue`,
`app/pages/lab/exeglyph.vue`, `public/media/exeglyph/*.webp`.

- [x] Tabs (APG), graph with keyboard and a table fallback, waterfall, both labelled sample data
- [x] Exeglyph page; every claim checked against the Exeglyph README, CLAUDE.md and ADRs

### Task 7: Notes (drafts)

**Files:** `app/data/notes.ts`, `app/components/home/NotesSection.vue`, `app/pages/notes/[slug].vue`.

- [x] Two ADR-based drafts; section, nav entry, palette entries and sitemap exclude drafts in production

### Task 8: About + Contact

**Files:** `app/data/{experience,skills}.ts` (restructured),
`app/components/home/{AboutSection,ContactSection}.vue`, `app/components/ui/CopyButton.vue`,
`app/composables/useContactForm.ts`, `app/utils/loadScript.ts`.

- [x] Lazy EmailJS on first form focus; field errors; live status; `mailto:` fallback kept

### Task 9: Command palette

**Files:** `app/components/ui/CommandPalette.vue`,
`app/composables/{useCommandPalette,usePaletteItems}.ts`, `app/utils/search.ts`.

- [x] ⌘K/Ctrl+K and `/`; combobox + listbox; groups; lazy-loaded

### Task 10: Motion pass

- [x] View transitions (Exeglyph frame ↔ page header shared name), scroll-driven reveals for rails
  and figures, hover states, `@starting-style` dialog entry; reduced-motion audit

### Task 11: SEO and brand assets

**Files:** `modules/sitemap.ts`, `scripts/brand-assets.mjs`, `public/favicon.svg`,
`public/favicon.ico`, `public/apple-touch-icon.png`, `public/og/*.png`.

- [x] Sitemap and robots `Sitemap:` line from prerendered routes when `siteUrl` is set; JSON-LD Person

### Task 12: Deployment and docs

**Files:** `.github/workflows/static.yml`, `README.md`.

### Task 13: Validation

**Files:** `playwright.config.ts`, `scripts/serve-static.mjs`,
`tests/e2e/{routes,smoke,layout,a11y,navigation,contact}.spec.ts`.

- [x] generate, typecheck, lint, contrast, e2e (default and base path), Lighthouse ×2 setups,
  screenshots at six widths in both themes; final report
