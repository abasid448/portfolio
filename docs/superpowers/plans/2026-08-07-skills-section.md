# Skills Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Note for this project specifically:** guided, teaching migration — see `docs/superpowers/specs/2026-08-05-nuxt-migration-design.md`. Explain each step before running it.

**Goal:** Port the Skills section (`index.html:209-306`) — a tabbed showcase of six skill categories, switchable by click or, on desktop, by hover.

**Architecture:** A typed `skills.ts` data file drives the six tab/panel pairs via `v-for`. Unlike Hero/About's browser-API composables, tab switching is plain Vue reactive state local to `SkillsSection.vue` — there's no DOM API to wrap, so no composable is warranted here (introducing one would be an unnecessary abstraction over a single `ref`). This is also the first section to consume `SectionHeading` (built in the About plan), since Skills has a description paragraph under its title.

**Tech Stack:** No new dependencies — same Nuxt 4 / Tailwind v4 / TypeScript stack.

## Global Constraints

- Same constraints as prior plans: Nuxt 4 `app/` convention, TypeScript throughout, Tailwind v4 CSS-first, static generation target, no server routes.
- Testing = `npx nuxi typecheck` + manual browser check against the current live site. No unit test framework in scope.
- Data-driven content goes in `app/data/*.ts` per the design spec — this task creates `app/data/skills.ts`.

---

### Task 1: `skills.ts` data file

**Files:**
- Create: `app/data/skills.ts`

**Interfaces:**
- Produces: `interface SkillCategory { id: string; icon: string; label: string; boldLabel?: string; count: number; index: string; skills: { name: string; tip: string }[] }` and `export const skillCategories: SkillCategory[]` — consumed by `SkillsSection.vue` in Task 2. `icon` values are icon-sprite IDs (e.g. `'i-mobile'`) already defined in `IconSprite.vue`.
- Ports the six category/skill lists verbatim from `index.html:219-302`.

- [ ] **Step 1: Write the data file**

```ts
// app/data/skills.ts
export interface SkillCategory {
  id: string
  icon: string
  label: string
  boldLabel?: string
  count: number
  index: string
  skills: { name: string; tip: string }[]
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'p-android',
    icon: 'i-mobile',
    label: 'Android',
    boldLabel: 'Native',
    count: 10,
    index: '01',
    skills: [
      { name: 'Kotlin', tip: 'Modern, concise JVM language — my primary language for Android.' },
      { name: 'Jetpack Compose', tip: 'Declarative UI toolkit for building native Android interfaces.' },
      { name: 'Material 3', tip: "Google's latest Material Design system for consistent UI." },
      { name: 'Hilt (DI)', tip: 'Compile-time dependency injection built on Dagger.' },
      { name: 'Coroutines & Flow', tip: "Kotlin's async concurrency and reactive data streams." },
      { name: 'Room', tip: 'On-device SQLite persistence with compile-time query checks.' },
      { name: 'DataStore', tip: 'Typed, modern local storage — replaces SharedPreferences.' },
      { name: 'Navigation Compose', tip: 'Type-safe in-app navigation between Compose screens.' },
      { name: 'Coil', tip: 'Fast, Kotlin-first image loading for Compose.' },
      { name: 'Maps Compose', tip: 'Google Maps SDK integrated into Jetpack Compose.' },
    ],
  },
  {
    id: 'p-web',
    icon: 'i-globe',
    label: 'Web',
    boldLabel: 'Frontend',
    count: 8,
    index: '02',
    skills: [
      { name: 'React', tip: 'Component-based library for building web UIs.' },
      { name: 'Next.js (App Router)', tip: 'React framework with SSR, routing and the App Router.' },
      { name: 'TypeScript', tip: 'Typed superset of JavaScript for safer, scalable code.' },
      { name: 'Tailwind CSS', tip: 'Utility-first CSS framework for rapid, consistent styling.' },
      { name: 'shadcn/ui', tip: 'Accessible, composable React components built on Radix.' },
      { name: 'Radix UI', tip: 'Unstyled, accessible UI primitives for React.' },
      { name: 'Framer Motion', tip: 'Production-ready animation library for React.' },
      { name: 'GSAP', tip: 'High-performance JavaScript animation library.' },
    ],
  },
  {
    id: 'p-backend',
    icon: 'i-server',
    label: 'Backend',
    boldLabel: 'APIs',
    count: 8,
    index: '03',
    skills: [
      { name: 'Node.js', tip: 'JavaScript runtime for building server-side apps.' },
      { name: 'Express', tip: 'Minimal, fast web framework for Node.js.' },
      { name: 'Apollo GraphQL', tip: 'GraphQL server & client for typed, efficient APIs.' },
      { name: 'Ktor', tip: 'Kotlin framework for async servers and clients.' },
      { name: 'REST', tip: 'Resource-based HTTP API architecture.' },
      { name: 'graphql-ws', tip: 'WebSocket protocol for real-time GraphQL subscriptions.' },
      { name: 'JWT', tip: 'JSON Web Tokens for stateless authentication.' },
      { name: 'RBAC', tip: 'Role-based access control for authorization.' },
    ],
  },
  {
    id: 'p-cross',
    icon: 'i-layers',
    label: 'Cross-Platform',
    count: 4,
    index: '04',
    skills: [
      { name: 'React Native', tip: 'Build native iOS & Android apps with React.' },
      { name: 'Expo', tip: 'Toolchain & runtime that speeds up React Native builds.' },
      { name: 'Reanimated', tip: 'Smooth, high-performance animations for React Native.' },
      { name: 'Apollo Client', tip: 'GraphQL client with caching for apps.' },
    ],
  },
  {
    id: 'p-data',
    icon: 'i-database',
    label: 'Databases',
    boldLabel: 'Cloud',
    count: 7,
    index: '05',
    skills: [
      { name: 'MongoDB', tip: 'NoSQL document database for flexible data.' },
      { name: 'Mongoose', tip: 'Elegant object data modeling (ODM) for MongoDB.' },
      { name: 'Redis', tip: 'In-memory store for caching and real-time data.' },
      { name: 'Room', tip: 'On-device SQLite database for Android.' },
      { name: 'AWS (S3, DynamoDB)', tip: 'Cloud object storage (S3) and NoSQL database (DynamoDB).' },
      { name: 'Firebase', tip: "Google's backend platform — auth, messaging, analytics." },
      { name: 'Sentry', tip: 'Real-time error monitoring and crash reporting.' },
    ],
  },
  {
    id: 'p-concepts',
    icon: 'i-link',
    label: 'Integrations',
    boldLabel: 'Concepts',
    count: 8,
    index: '06',
    skills: [
      { name: 'Razorpay', tip: 'Payment gateway integration for India.' },
      { name: 'Cashfree', tip: 'Payments & payouts gateway for India.' },
      { name: 'FCM Push', tip: 'Firebase Cloud Messaging for push notifications.' },
      { name: 'Twilio', tip: 'APIs for SMS, voice and messaging.' },
      { name: 'DSA', tip: 'Data structures & algorithms — the problem-solving core.' },
      { name: 'SOLID', tip: 'Five principles for maintainable object-oriented design.' },
      { name: 'Clean Architecture', tip: 'Layered architecture that separates concerns cleanly.' },
      { name: 'MVVM', tip: 'Model-View-ViewModel UI architecture pattern.' },
    ],
  },
]
```

- [ ] **Step 2: Verify with typecheck**

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 3: Commit**

```bash
git add app/data/skills.ts
git commit -m "Add skills data file"
```

---

### Task 2: `SkillsSection.vue`

**Files:**
- Create: `app/components/sections/SkillsSection.vue`
- Modify: `app/app.vue`

**Interfaces:**
- Consumes: `skillCategories` (Task 1), `SectionHeading` (existing, from the About plan), `useScrollReveal` (existing).
- Ports the tab markup/behavior from `index.html:210-306` and `assets/js/main.js:135-150` (click-to-switch, plus hover-to-switch on fine-pointer/desktop devices).

- [ ] **Step 1: Write `SkillsSection.vue`**

```vue
<script setup lang="ts">
import { skillCategories } from '~/data/skills'

const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)

const activeId = ref(skillCategories[0]!.id)
const activeCategory = computed(() => skillCategories.find((c) => c.id === activeId.value)!)

let finePointer = false
onMounted(() => {
  finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
})

function activate(id: string) {
  activeId.value = id
}
function onHover(id: string) {
  if (finePointer) activeId.value = id
}
</script>

<template>
  <section id="skills" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6">
      <SectionHeading
        number="02"
        label="What I work with"
        title="Skills &amp; toolbox"
        description="A full-stack skill set centred on native Android, extending into web and backend."
      />

      <div class="reveal grid md:grid-cols-[300px_1fr] gap-11 items-start">
        <div class="flex md:flex-col flex-row flex-wrap gap-2 md:gap-0.5" role="tablist">
          <button
            v-for="cat in skillCategories"
            :key="cat.id"
            role="tab"
            :aria-selected="cat.id === activeId"
            class="flex items-center gap-3 md:w-full text-left px-4 py-[15px] rounded-xl relative font-display font-semibold transition-colors"
            :class="cat.id === activeId ? 'text-text bg-[rgba(198,161,91,0.06)]' : 'text-muted hover:text-text hover:bg-white/[0.025]'"
            @click="activate(cat.id)"
            @mouseenter="onHover(cat.id)"
          >
            <span class="inline-flex flex-none" :class="cat.id === activeId ? 'text-gold' : 'text-faint'">
              <svg width="18" height="18"><use :href="`#${cat.icon}`" /></svg>
            </span>
            <span class="flex-1">
              {{ cat.label }} <b v-if="cat.boldLabel" class="text-gold font-semibold">{{ cat.boldLabel }}</b>
            </span>
            <span
              class="text-[0.72rem] border rounded-full px-2 py-px font-medium"
              :class="cat.id === activeId ? 'text-gold border-gold-line' : 'text-faint border-border'"
            >
              {{ cat.count }}
            </span>
          </button>
        </div>

        <div class="relative min-h-[240px] border-l border-border pl-11 py-1.5">
          <span class="absolute -top-[26px] right-1 font-display font-bold text-[7rem] leading-none text-gold opacity-[0.07] pointer-events-none select-none">
            {{ activeCategory.index }}
          </span>
          <div class="relative z-10 flex flex-wrap gap-x-[30px] gap-y-[15px]">
            <span
              v-for="skill in activeCategory.skills"
              :key="skill.name"
              class="group relative inline-flex items-center gap-2.5 text-[0.98rem] text-muted hover:text-gold-2 transition-colors cursor-default"
            >
              <span class="w-[5px] h-[5px] rounded-full bg-gold opacity-40 group-hover:opacity-100 group-hover:scale-[1.7] transition-all" />
              {{ skill.name }}
              <span
                class="pointer-events-none absolute left-1/2 bottom-[calc(100%+11px)] -translate-x-1/2 translate-y-1 w-max max-w-[240px] text-center text-[0.76rem] leading-[1.45] text-text bg-[#15120d] border border-gold-line rounded-[10px] px-3 py-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all z-[60] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)]"
              >
                {{ skill.tip }}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
```

This replaces the vanilla-JS `data-tip` attribute + CSS `::after { content: attr(data-tip) }` tooltip (`assets/css/style.css:621-645`) with a plain templated `<span>`, since Vue templates can interpolate the tip text directly — no need for the `attr()` CSS trick once you have a template engine.

- [ ] **Step 2: Wire into `app.vue`**

```vue
<main>
  <HeroSection />
  <AboutSection />
  <SkillsSection />
</main>
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, open `http://localhost:3000`, scroll to Skills.

Check against the current live site:
- [ ] Six tabs visible: Android Native (10), Web Frontend (8), Backend APIs (8), Cross-Platform (4), Databases Cloud (7), Integrations Concepts (8)
- [ ] Clicking a tab switches the panel; the big faded index number in the top-right updates to match
- [ ] On desktop (mouse), hovering a tab also switches the panel without clicking
- [ ] Hovering a skill tag shows its tooltip description above it
- [ ] Active tab has the gold left-accent styling, count badge, and icon color
- [ ] On a narrow/mobile viewport, tabs wrap into a row instead of a sidebar column

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add app/components/sections/SkillsSection.vue app/app.vue
git commit -m "Add Skills section with tabbed panels"
```

---

## What's next

Experience is next: two side-by-side timelines (work history, education) from an `experience.ts` data file — no new composable, same `v-for`-over-data pattern as Skills.
