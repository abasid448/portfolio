# Projects Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Note for this project specifically:** guided, teaching migration — see `docs/superpowers/specs/2026-08-05-nuxt-migration-design.md`. Explain each step before running it.

**Goal:** Port the Projects section (`index.html:366-454`) — a grid of six project cards.

**Architecture:** A `projects.ts` data file drives the grid via `v-for`. Same data-to-markup pattern as Skills/Experience. The 3D tilt-on-hover effect (`assets/js/main.js:194-214`, applied to `.tilt` cards) stays deferred, same call as Hero's portrait parallax and About's code card — it's tracked as one combined follow-up, not repeated per section.

**Tech Stack:** No new dependencies.

## Global Constraints

- Same constraints as prior plans: Nuxt 4 `app/` convention, TypeScript throughout, Tailwind v4 CSS-first, static generation target, no server routes.
- Testing = `npx nuxi typecheck` + manual browser check against the current live site.

---

### Task 1: `projects.ts` data file

**Files:**
- Create: `app/data/projects.ts`

**Interfaces:**
- Produces: `interface Project { tag: string; title: string; note?: string; role: string; description: string; stack: string[] }`, `export const projects: Project[]` — consumed by `ProjectsSection.vue` in Task 2.
- Ports the six project cards verbatim from `index.html:376-450`. `note` covers the one case with a dimmed suffix next to the title (`Deelo Backend API (mumu-apis)`).

- [ ] **Step 1: Write the data file**

```ts
// app/data/projects.ts
export interface Project {
  tag: string
  title: string
  note?: string
  role: string
  description: string
  stack: string[]
}

export const projects: Project[] = [
  {
    tag: 'Android · Native',
    title: 'Deelo Android App',
    role: 'Sole Developer · In active development',
    description:
      'Multi-role Android app (customer, agent, freelancer, shop) with real-time orders, maps and payments — architected end-to-end on a scalable multi-module Clean Architecture.',
    stack: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Hilt', 'Apollo GraphQL', 'Coroutines', 'Room', 'Maps Compose', 'Firebase'],
  },
  {
    tag: 'Web · Console',
    title: 'Deelo Agent Admin Dashboard',
    role: 'Frontend Developer',
    description:
      'Real-time operations dashboard with data tables, analytics charts and interactive maps for agent management.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Apollo Client', 'graphql-ws', 'shadcn/ui', 'TanStack Table', 'Recharts', 'Leaflet'],
  },
  {
    tag: 'Mobile · React Native',
    title: 'Deelo Android — React Native',
    role: 'Contributor',
    description:
      'The React Native & Expo build of the Deelo Android app — with in-app payments, live location and push notifications.',
    stack: ['React Native', 'Expo', 'Apollo Client', 'GraphQL', 'Reanimated', 'Razorpay', 'Cashfree'],
  },
  {
    tag: 'Backend · GraphQL',
    title: 'Deelo Backend API',
    note: '(mumu-apis)',
    role: 'Contributor',
    description:
      'Modular GraphQL API powering the entire Deelo platform — real-time subscriptions, auth, payments and notifications.',
    stack: ['Node.js', 'Express', 'Apollo Server', 'MongoDB', 'Mongoose', 'Redis', 'AWS S3', 'JWT · RBAC'],
  },
  {
    tag: 'Web · Marketing',
    title: 'Onboarding Portal & Landing',
    role: 'Frontend Developer',
    description:
      'Merchant onboarding flow plus an SEO-optimized marketing site with rich animation and motion design.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Framer Motion', 'GSAP', 'Lottie'],
  },
  {
    tag: 'Personal',
    title: 'Connect — Social App',
    role: 'Personal Project',
    description:
      'Social networking app that lets users connect through posts and direct messaging, with real-time interaction.',
    stack: ['Kotlin', 'Jetpack Compose', 'Ktor', 'MongoDB'],
  },
]
```

- [ ] **Step 2: Verify with typecheck**

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 3: Commit**

```bash
git add app/data/projects.ts
git commit -m "Add projects data file"
```

---

### Task 2: `ProjectsSection.vue`

**Files:**
- Create: `app/components/sections/ProjectsSection.vue`
- Modify: `app/app.vue`

**Interfaces:**
- Consumes: `projects` (Task 1), `SectionHeading` (existing), `useScrollReveal` (existing).
- Ports `index.html:367-454` and the card styling from `assets/css/style.css:682-718`.

- [ ] **Step 1: Write `ProjectsSection.vue`**

```vue
<script setup lang="ts">
import { projects } from '~/data/projects'

const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
</script>

<template>
  <section id="projects" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6">
      <SectionHeading
        number="04"
        label="Selected work"
        title="Projects"
        description="From a multi-role native Android app to real-time dashboards and a GraphQL backend."
      />

      <div class="grid md:grid-cols-2 gap-[22px]">
        <article
          v-for="project in projects"
          :key="project.title"
          class="reveal relative bg-surface border border-border rounded-[18px] p-[30px] overflow-hidden transition-colors hover:border-gold-line"
        >
          <div class="flex items-center justify-between mb-4">
            <span class="text-[0.72rem] uppercase tracking-[0.12em] text-gold font-display border border-gold-line rounded-full px-[11px] py-1">
              {{ project.tag }}
            </span>
          </div>
          <h3 class="font-display text-[1.3rem] mb-1.5">
            {{ project.title }}
            <span v-if="project.note" class="opacity-50 text-[1.1rem]">{{ project.note }}</span>
          </h3>
          <p class="text-[0.8rem] text-gold-deep mb-3 font-medium">{{ project.role }}</p>
          <p class="text-muted text-[0.94rem] mb-[18px]">{{ project.description }}</p>
          <div class="flex flex-wrap gap-[7px]">
            <span
              v-for="tech in project.stack"
              :key="tech"
              class="text-[0.76rem] text-faint border border-border rounded-md px-[9px] py-[3px]"
            >
              {{ tech }}
            </span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
```

The hover glow (`.project::before` radial gradient overlay + `.project:hover::before { opacity: 1 }` in `assets/css/style.css:694-700`) is folded into a plain `hover:border-gold-line` treatment here rather than ported as a separate pseudo-element overlay — a simpler CSS approach to the same "card lights up on hover" effect. Flag if you want the exact original gradient-overlay-on-hover behavior instead; it's a small addition if so.

- [ ] **Step 2: Wire into `app.vue`**

```vue
<main>
  <HeroSection />
  <AboutSection />
  <SkillsSection />
  <ExperienceSection />
  <ProjectsSection />
</main>
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, open `http://localhost:3000`, scroll to Projects.

Check against the current live site:
- [ ] Six project cards in a 2-column grid (1 column on narrow viewports)
- [ ] Each card: category tag, title (with the dimmed "(mumu-apis)" note on the Backend API card), role, description, tech-stack chips
- [ ] Hovering a card shows a visible border/highlight change

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add app/components/sections/ProjectsSection.vue app/app.vue
git commit -m "Add Projects section"
```

---

## What's next

Contact is last of the content sections: the info list, the form, and the `useContactForm` composable wrapping your existing EmailJS setup (same service ID, template IDs, and mailto fallback as today — just moved into a composable). After that: the deferred-effects sweep (cursor, tilt, magnetic, parallax) and a final polish/verify pass.
