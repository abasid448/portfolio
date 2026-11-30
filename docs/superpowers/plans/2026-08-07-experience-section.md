# Experience Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Note for this project specifically:** guided, teaching migration — see `docs/superpowers/specs/2026-08-05-nuxt-migration-design.md`. Explain each step before running it.

**Goal:** Port the Experience section (`index.html:308-364`) — two side-by-side vertical timelines, Experience and Education.

**Architecture:** An `experience.ts` data file holding both columns; `ExperienceSection.vue` renders them with two nested `v-for` loops (columns → items). No composable needed — this section is pure data-to-markup with no browser-API interaction beyond the existing `useScrollReveal`.

**Tech Stack:** No new dependencies.

## Global Constraints

- Same constraints as prior plans: Nuxt 4 `app/` convention, TypeScript throughout, Tailwind v4 CSS-first, static generation target, no server routes.
- Testing = `npx nuxi typecheck` + manual browser check against the current live site.
- `SectionHeading` is used here with no `description` prop — the original has only an eyebrow + title for this section (`index.html:311-313`), no description paragraph, which `SectionHeading`'s optional `description` prop already supports.

---

### Task 1: `experience.ts` data file

**Files:**
- Create: `app/data/experience.ts`

**Interfaces:**
- Produces: `interface TimelineItem { when: string; title: string; org: string; points: string[] }`, `interface TimelineColumn { icon: string; heading: string; items: TimelineItem[] }`, `export const experienceColumns: TimelineColumn[]` — consumed by `ExperienceSection.vue` in Task 2.
- Ports the two columns verbatim from `index.html:315-362`.

- [ ] **Step 1: Write the data file**

```ts
// app/data/experience.ts
export interface TimelineItem {
  when: string
  title: string
  org: string
  points: string[]
}

export interface TimelineColumn {
  icon: string
  heading: string
  items: TimelineItem[]
}

export const experienceColumns: TimelineColumn[] = [
  {
    icon: 'i-briefcase',
    heading: 'Experience',
    items: [
      {
        when: 'Mar 2024 — Present',
        title: 'Android Developer',
        org: 'Deelo · Early-Stage Startup',
        points: [
          "Sole developer and owner of Deelo's native Android app — architecting a multi-module, Clean Architecture codebase for customer, agent, freelancer and shop flows with Kotlin, Compose, Hilt and Apollo GraphQL.",
          'Built and shipped production React/Next.js web consoles — Agent Admin Dashboard and Onboarding portal — with Apollo Client and real-time graphql-ws subscriptions.',
          'Contributed to the Node.js GraphQL backend (Express + Apollo, MongoDB, Redis) with JWT + RBAC auth, Razorpay/Cashfree payments and push notifications.',
          'Delivered an SEO-optimized marketing landing page with rich motion design, plus the cross-platform customer app.',
        ],
      },
      {
        when: 'Sep 2022 — Dec 2023',
        title: 'Android Development Intern',
        org: 'Brototype · Kottayam',
        points: [
          'Intensive hands-on training in Android development, Kotlin and software fundamentals — the foundation for building production apps.',
        ],
      },
    ],
  },
  {
    icon: 'i-cap',
    heading: 'Education',
    items: [
      {
        when: 'Jul 2019 — Jul 2022',
        title: 'B.Sc. in Computer Science',
        org: 'College of Applied Sciences (IHRD), Puthuppally',
        points: [
          'Core foundations in computer science, data structures and algorithms, and object-oriented programming.',
        ],
      },
      {
        when: 'Focus areas',
        title: 'Beyond the classroom',
        org: 'Self-driven learning',
        points: [
          'Deepening Android architecture, real-time GraphQL, and full-stack delivery through shipping real products.',
        ],
      },
    ],
  },
]
```

- [ ] **Step 2: Verify with typecheck**

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 3: Commit**

```bash
git add app/data/experience.ts
git commit -m "Add experience data file"
```

---

### Task 2: `ExperienceSection.vue`

**Files:**
- Create: `app/components/sections/ExperienceSection.vue`
- Modify: `app/app.vue`

**Interfaces:**
- Consumes: `experienceColumns` (Task 1), `SectionHeading` (existing), `useScrollReveal` (existing).
- Ports `index.html:309-364` and the timeline styling from `assets/css/style.css:658-680`.

- [ ] **Step 1: Write `ExperienceSection.vue`**

```vue
<script setup lang="ts">
import { experienceColumns } from '~/data/experience'

const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
</script>

<template>
  <section id="experience" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6">
      <SectionHeading number="03" label="Where I've been" title="Experience &amp; education" />

      <div class="grid md:grid-cols-2 gap-14">
        <div
          v-for="(col, colIndex) in experienceColumns"
          :key="col.heading"
          class="reveal"
          :data-delay="colIndex === 1 ? '1' : undefined"
        >
          <h3 class="font-display text-[1.25rem] mb-[26px] flex items-center gap-2.5">
            <span class="text-gold flex-none"><svg width="20" height="20"><use :href="`#${col.icon}`" /></svg></span>
            {{ col.heading }}
          </h3>

          <div class="relative pl-7">
            <div class="absolute left-[6px] top-1.5 bottom-1.5 w-0.5" style="background: linear-gradient(#c6a15b, #c7cad1, transparent)" />

            <div
              v-for="(item, itemIndex) in col.items"
              :key="item.title"
              class="relative"
              :class="itemIndex === col.items.length - 1 ? 'pb-0' : 'pb-8'"
            >
              <span
                class="absolute -left-7 top-1 w-3.5 h-3.5 rounded-full bg-bg border-2 border-gold"
                style="box-shadow: 0 0 0 4px rgba(198, 161, 91, 0.12)"
              />
              <span class="text-[0.78rem] text-gold font-display tracking-[0.05em]">{{ item.when }}</span>
              <h4 class="text-[1.08rem] mt-1 mb-0.5">{{ item.title }}</h4>
              <p class="text-muted text-[0.9rem] mb-2.5">{{ item.org }}</p>
              <ul class="flex flex-col gap-2">
                <li v-for="point in item.points" :key="point" class="relative pl-[18px] text-muted text-[0.92rem]">
                  <span class="absolute left-0 text-gold">▹</span>
                  {{ point }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
```

- [ ] **Step 2: Wire into `app.vue`**

```vue
<main>
  <HeroSection />
  <AboutSection />
  <SkillsSection />
  <ExperienceSection />
</main>
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, open `http://localhost:3000`, scroll to Experience.

Check against the current live site:
- [ ] Two columns: "Experience" (briefcase icon) and "Education" (cap icon)
- [ ] Experience column: Deelo entry (4 bullet points) and Brototype entry (1 bullet point), in that order
- [ ] Education column: B.Sc. entry and "Beyond the classroom" entry
- [ ] Each entry shows a gold-outlined dot marker connected by a vertical gradient line
- [ ] Two-column layout on desktop, stacks to one column on narrow viewports

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add app/components/sections/ExperienceSection.vue app/app.vue
git commit -m "Add Experience section with timeline columns"
```

---

## What's next

Projects is next: a grid of six project cards from a `projects.ts` data file — same data-driven pattern again, no new composable (the original 3D tilt-on-hover effect stays deferred, same as Hero's portrait and About's code card).
