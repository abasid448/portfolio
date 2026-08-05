# Nuxt Migration Design

## Goal

Migrate the existing vanilla HTML/CSS/JS single-page portfolio (`index.html`, `assets/css/style.css`, `assets/js/main.js`) to a Nuxt project, following current industry-standard Nuxt conventions and clean-code practices. This is a **guided, teaching migration**: each phase is implemented and explained step by step rather than generated all at once, so the site's owner understands the resulting codebase, not just inherits it.

## Tech Stack

- **Nuxt 4** (4.5.1, latest stable) using the `app/` source-directory convention
- **TypeScript** throughout — components, composables, and data files
- **Tailwind CSS v4** via `@nuxtjs/tailwindcss` (6.x) — CSS-first theming (`@theme` in CSS), no `tailwind.config.js`
- **Static generation** (`nuxi generate`) — deploys to any static host (Netlify/Vercel/GitHub Pages), matching the current static-site deployment model; no Node server required
- **EmailJS** — kept exactly as in the current site (client-side, public key), wrapped in a composable rather than moved to a server API route

## Project Structure

```
app/
  components/
    layout/
      TheHeader.vue        # nav, logo, mobile menu, scroll-progress bar
      TheFooter.vue
    sections/
      HeroSection.vue       # typed role text, headline, CTA
      AboutSection.vue
      SkillsSection.vue     # tabbed panels (android/web/backend/cross/data/concepts)
      ExperienceSection.vue
      ProjectsSection.vue   # tilt cards
      ContactSection.vue    # form + EmailJS
    ui/
      IconSprite.vue        # inline SVG <symbol> sprite, mounted once, globally
      CustomCursor.vue      # desktop-only cursor dot/ring
  composables/
    useScrollReveal.ts       # IntersectionObserver reveal-on-scroll
    useScrollSpy.ts           # active nav link tracking
    useScrollProgress.ts      # top progress bar
    useTypedText.ts            # hero role typewriter
    useCountUp.ts               # stat counters
    useTiltEffect.ts             # project card tilt
    useMagnetic.ts                 # magnetic buttons
    useCustomCursor.ts               # cursor-follow behavior (desktop only)
    useContactForm.ts                 # EmailJS submit + mailto fallback
  data/
    skills.ts       # typed arrays for the skills tab panels
    experience.ts
    projects.ts
  app.vue            # mounts header/main/footer, guards prefers-reduced-motion
  assets/css/
    main.css          # @import "tailwindcss" + @theme tokens + custom keyframes
public/
  Abdul_Basid_Resume.pdf
  img/                 (moved from assets/img)
nuxt.config.ts
```

Each section component owns its template and a scoped `<style>` block for anything too bespoke for Tailwind utilities (hero blob/parallax background, custom cursor ring). Composables hold no markup — only reusable browser-interaction logic invoked from `onMounted()` in the components that need it.

## Content & Data

Content currently hand-written into `index.html` (skills panels, experience entries, project cards) moves into typed TypeScript data files under `app/data/`, rendered via `v-for`. Adding or editing a project/skill/experience entry becomes a data change, not HTML surgery.

## Contact Form

`useContactForm.ts` ports the existing EmailJS logic 1:1: same two-template flow (notification to owner, auto-reply to visitor), same `mailto:` fallback when EmailJS isn't configured, same `EMAILJS_CONFIG` shape. No new backend infrastructure.

## Migration Phases

Implemented one phase at a time, each explained before being written, each leaving the site in a visually-checkable state:

1. **Scaffold** — `nuxi init`, install Tailwind module, verify a blank page runs (`npm run dev`)
2. **Static shell** — header + footer + Hero section end-to-end, establishing the data → component → composable → Tailwind pattern once
3. **Remaining sections** — About → Skills → Experience → Projects → Contact, one at a time, reusing the same pattern
4. **Composables sweep** — port cursor/tilt/magnetic/reveal/spy/progress behaviors as their own composables, wired into the sections using them
5. **Contact form** — EmailJS composable using the existing template IDs
6. **Polish & verify** — `nuxi generate`, visual diff against the live site, check `prefers-reduced-motion`, mobile nav, resume download link

## Explicitly Out of Scope

- No new pages, blog, or CMS — this is a 1:1 structural migration of the existing single-page site
- No server API routes — EmailJS stays client-side as it is today
- No `@nuxt/image` or Nuxt Content — nothing in the current site needs them; adding them now would be scope creep beyond what the current site does
