# About Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Note for this project specifically:** guided, teaching migration — see `docs/superpowers/specs/2026-08-05-nuxt-migration-design.md`. Explain each step before running it.

**Goal:** Port the About section (`index.html:144-207`) — the "Developer.kt" code card and the about text/facts/stats — and introduce `SectionHeading.vue`, a small reusable component every remaining section (Skills, Experience, Projects, Contact) will also use for its eyebrow/title/description block.

**Architecture:** Same pattern as Hero — a section component using Tailwind utilities, driven by `useScrollReveal` on its root. New this task: `useCountUp` for the four animated stat numbers, and `SectionHeading` as a shared presentational component (props-only, no internal state) since the eyebrow+title(+description) markup is identical across every remaining section.

**Tech Stack:** No new dependencies — same Nuxt 4 / Tailwind v4 / TypeScript stack from the scaffold plan.

## Global Constraints

- Same constraints as `docs/superpowers/plans/2026-08-05-nuxt-scaffold-and-shell.md`: Nuxt 4 `app/` convention, TypeScript throughout, Tailwind v4 CSS-first, static generation target, no server routes.
- Testing = `npx nuxi typecheck` + manual browser check against the current live site. No unit test framework in scope.
- Restore the staggered `.reveal[data-delay]` timing (dropped as a simplification while building Hero) — every remaining section relies on it, so it goes in now as shared CSS, and gets applied retroactively to Hero's own elements in Task 3.

---

### Task 1: Restore staggered reveal delays

**Files:**
- Modify: `app/assets/css/main.css`
- Modify: `app/components/sections/HeroSection.vue`

**Interfaces:**
- Produces: a `data-delay="1"`–`"5"` attribute convention, usable on any `.reveal` element in any section, staggering its transition-delay.

- [ ] **Step 1: Add the delay stagger rules**

Append to `app/assets/css/main.css`, directly after the existing `.reveal.in` rule:

```css
.reveal[data-delay="1"] { transition-delay: 0.08s; }
.reveal[data-delay="2"] { transition-delay: 0.16s; }
.reveal[data-delay="3"] { transition-delay: 0.24s; }
.reveal[data-delay="4"] { transition-delay: 0.32s; }
.reveal[data-delay="5"] { transition-delay: 0.4s; }
```

This ports `assets/css/style.css:804-808` verbatim.

- [ ] **Step 2: Apply delays to Hero's existing `.reveal` elements**

In `app/components/sections/HeroSection.vue`, add `data-delay` attributes matching the original `index.html:90-113` staggering: badge has no delay (delay 1 in original is actually the h1), so match the source exactly —

- `index.html:90` badge → `data-delay="1"` — wait, re-check: original badge has no `data-delay`, h1 has `data-delay="1"`, role-line has `data-delay="2"`, lead paragraph `data-delay="3"`, hero-actions `data-delay="4"`, hero-socials `data-delay="5"`, hero-visual `data-delay="2"`.

Update the template so each `.reveal` element gets the matching attribute:
- Badge (`Available for opportunities`): no `data-delay` (unchanged)
- `<h1>`: add `data-delay="1"`
- Role-line `<p>` (typed text): add `data-delay="2"`
- Lead `<p>`: add `data-delay="3"`
- Actions `<div>` (buttons): add `data-delay="4"`
- Socials `<div>`: add `data-delay="5"`
- Hero-visual `<div>` (portrait): add `data-delay="2"`

- [ ] **Step 3: Verify**

Run: `npm run dev`, open `http://localhost:3000`, hard-refresh. Expected: Hero elements now fade in with a visible stagger (badge → heading → typed line → paragraph → buttons, roughly left-to-right/top-to-bottom) instead of all at once.

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add app/assets/css/main.css app/components/sections/HeroSection.vue
git commit -m "Restore staggered reveal delays"
```

---

### Task 2: `useCountUp` composable

**Files:**
- Create: `app/composables/useCountUp.ts`

**Interfaces:**
- Produces: `useCountUp(targetRef: Ref<HTMLElement | null>, target: number, suffix?: string): { display: Ref<string> }` — one call per stat number; the component owns one `useCountUp` per `<span>` it renders.
- Ports the count-up-on-scroll-into-view logic from `assets/js/main.js:103-133`, minus the `[data-count]` DOM-attribute scanning (replaced by explicit `target`/`suffix` arguments, since the values now come from component props instead of `data-*` attributes).

- [ ] **Step 1: Write the composable**

```ts
// app/composables/useCountUp.ts
export function useCountUp(targetRef: Ref<HTMLElement | null>, target: number, suffix = '') {
  const display = ref(`0${suffix}`)

  onMounted(() => {
    const el = targetRef.value
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animate = () => {
      if (prefersReduced) {
        display.value = `${target}${suffix}`
        return
      }
      const duration = 1400
      let start: number | null = null
      const step = (ts: number) => {
        if (start === null) start = ts
        const p = Math.min((ts - start) / duration, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        const val = target % 1 === 0 ? Math.round(eased * target) : (eased * target).toFixed(1)
        display.value = `${val}${suffix}`
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }

    if (!('IntersectionObserver' in window)) {
      animate()
      return
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate()
            obs.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    onUnmounted(() => io.disconnect())
  })

  return { display }
}
```

- [ ] **Step 2: Verify with typecheck**

Run: `npx nuxi typecheck` — expect no errors. (No template yet, so no visual check until Task 3.)

- [ ] **Step 3: Commit**

```bash
git add app/composables/useCountUp.ts
git commit -m "Add useCountUp composable"
```

---

### Task 3: `SectionHeading.vue` and `AboutSection.vue`

**Files:**
- Create: `app/components/ui/SectionHeading.vue`
- Create: `app/components/sections/AboutSection.vue`
- Modify: `app/app.vue`

**Interfaces:**
- Consumes: `useScrollReveal` (existing), `useCountUp` (Task 2)
- Produces: `SectionHeading` — props `number: string`, `label: string`, `title: string`, `description?: string` — reused unchanged by Skills/Experience/Projects/Contact in later plans.
- Ports `index.html:144-207` (About markup) and `assets/css/style.css:448-514` (About/code-card/stats styling).

- [ ] **Step 1: Write `SectionHeading.vue`**

```vue
<script setup lang="ts">
defineProps<{
  number: string
  label: string
  title: string
  description?: string
}>()
</script>

<template>
  <div class="max-w-[640px] mb-[60px]">
    <span class="reveal inline-flex items-center gap-2.5 font-display text-[0.78rem] tracking-[0.24em] uppercase text-gold mb-4">
      <span class="w-7 h-px bg-gold opacity-70" />
      <span class="text-faint tracking-[0.1em]">{{ number }}</span> {{ label }}
    </span>
    <h2 data-delay="1" class="reveal font-display text-[clamp(1.95rem,4vw,3rem)] leading-[1.08] font-bold tracking-[-0.02em]">
      {{ title }}
    </h2>
    <p v-if="description" data-delay="2" class="reveal text-muted mt-4 text-[1.02rem]">
      {{ description }}
    </p>
  </div>
</template>
```

- [ ] **Step 2: Write `AboutSection.vue`**

`useTemplateRef` needs a static string key known at compile time, so the four stat numbers use four separate named refs rather than a looped array:

```vue
<script setup lang="ts">
const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)

const facts = [
  { k: 'Name', v: 'Abdul Basid' },
  { k: 'Role', v: 'Android Developer' },
  { k: 'Location', v: 'Kottayam, Kerala, India' },
  { k: 'Email', v: 'theabdulbasid@gmail.com' },
]

const stat1Ref = useTemplateRef<HTMLElement>('stat1')
const stat2Ref = useTemplateRef<HTMLElement>('stat2')
const stat3Ref = useTemplateRef<HTMLElement>('stat3')
const stat4Ref = useTemplateRef<HTMLElement>('stat4')

const { display: stat1 } = useCountUp(stat1Ref, 2, '+')
const { display: stat2 } = useCountUp(stat2Ref, 6, '+')
const { display: stat3 } = useCountUp(stat3Ref, 4)
const { display: stat4 } = useCountUp(stat4Ref, 15, '+')
</script>

<template>
  <section id="about" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6 grid md:grid-cols-[0.9fr_1.1fr] gap-14 items-start">
      <div
        class="reveal font-mono bg-gradient-to-b from-[#131316] to-[#0f0f12] border border-gold-line rounded-[18px] overflow-hidden shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)]"
        aria-hidden="true"
      >
        <div class="flex items-center gap-3 px-4 py-3 bg-white/[0.02] border-b border-border">
          <span class="flex gap-1.5">
            <i class="w-[11px] h-[11px] rounded-full bg-[#c6a15b] block" />
            <i class="w-[11px] h-[11px] rounded-full bg-[#c7cad1] block" />
            <i class="w-[11px] h-[11px] rounded-full bg-[#3a3a3f] block" />
          </span>
          <span class="text-[0.8rem] text-muted tracking-[0.02em]">Developer.kt</span>
        </div>
        <pre class="m-0 px-[22px] pt-[22px] pb-[26px] text-[0.9rem] leading-[1.9] text-text overflow-x-auto whitespace-pre"><code><span class="text-gold">val</span> <span class="text-text">abdulBasid</span> = <span class="text-silver">Developer</span>(
  <span class="text-muted">role</span>       = <span class="text-[#b9c99f]">"Android Developer"</span>,
  <span class="text-muted">stack</span>      = <span class="text-gold-2">listOf</span>(<span class="text-[#b9c99f]">"Kotlin"</span>, <span class="text-[#b9c99f]">"Compose"</span>),
  <span class="text-muted">years</span>      = <span class="text-gold-2">1</span>,          <span class="text-faint italic">// and counting</span>
  <span class="text-muted">base</span>       = <span class="text-[#b9c99f]">"Kerala, India"</span>,
  <span class="text-muted">focus</span>      = <span class="text-[#b9c99f]">"Clean Architecture"</span>,
  <span class="text-muted">openToWork</span> = <span class="text-gold-deep">true</span>
)</code></pre>
      </div>

      <div>
        <span class="reveal inline-flex items-center gap-2.5 font-display text-[0.78rem] tracking-[0.24em] uppercase text-gold mb-4">
          <span class="w-7 h-px bg-gold opacity-70" />
          <span class="text-faint tracking-[0.1em]">01</span> About me
        </span>
        <h2 data-delay="1" class="reveal font-display text-[clamp(1.95rem,4vw,3rem)] leading-[1.08] font-bold tracking-[-0.02em]">
          Turning ideas into shippable apps.
        </h2>
        <p data-delay="2" class="reveal text-[1.15rem] text-text mt-[18px] mb-[18px]">
          Android Developer with 1+ year of hands-on experience building production mobile apps
          with Kotlin and Jetpack Compose.
        </p>
        <div class="space-y-4">
          <p data-delay="2" class="reveal text-muted">
            I'm the sole developer architecting and building Deelo's native Android app end-to-end —
            a multi-module, Clean Architecture codebase serving customer, agent, freelancer and shop flows.
            Beyond Android, I contribute across React/Next.js web consoles and a Node.js GraphQL backend.
          </p>
          <p data-delay="3" class="reveal text-muted">
            I care about scalable multi-module architecture, real-time GraphQL APIs, payment and
            push-notification integrations, DSA and SOLID principles — the things that keep an app
            fast and maintainable as it grows.
          </p>
        </div>

        <ul data-delay="3" class="reveal grid grid-cols-2 gap-x-6 gap-y-3.5 my-[26px]">
          <li v-for="fact in facts" :key="fact.k" class="flex flex-col gap-0.5">
            <span class="text-[0.75rem] uppercase tracking-[0.12em] text-faint">{{ fact.k }}</span>
            <span class="text-text font-medium">{{ fact.v }}</span>
          </li>
        </ul>

        <div data-delay="4" class="reveal grid grid-cols-4 mt-11">
          <div class="relative text-center px-5 py-1">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat1" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat1 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">Years experience</div>
          </div>
          <div class="relative text-center px-5 py-1 before:content-[''] before:absolute before:left-0 before:top-[12%] before:bottom-[12%] before:w-px before:bg-border">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat2" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat2 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">Projects shipped</div>
          </div>
          <div class="relative text-center px-5 py-1 before:content-[''] before:absolute before:left-0 before:top-[12%] before:bottom-[12%] before:w-px before:bg-border">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat3" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat3 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">App roles built</div>
          </div>
          <div class="relative text-center px-5 py-1 before:content-[''] before:absolute before:left-0 before:top-[12%] before:bottom-[12%] before:w-px before:bg-border">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat4" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat4 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">Technologies</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
```

Note: this task builds `SectionHeading.vue` (Step 1) as the shared component future sections will use, but `AboutSection.vue` itself inlines its own eyebrow/title block rather than consuming `SectionHeading` — About's heading sits inside a two-column grid next to the code card, not as a full-width block like Skills/Experience/Projects/Contact will use, so its markup differs slightly (no wrapping `max-w-[640px] mb-[60px]` container). `SectionHeading` is still created now so it exists and typechecks ahead of the sections that do use it directly; About just doesn't happen to be one of them. Flag if you'd rather About also use `SectionHeading` for strict consistency even with the layout difference — it would need a variant prop.

The `.tilt` 3D-hover effect on the code card (`assets/js/main.js:194-214`) is deferred here for the same reason it was deferred on Hero's portrait — it's a pure decorative micro-interaction, not core to the section working. Treat all deferred tilt/parallax effects as one follow-up task once every section exists, rather than each carrying its own separate "add tilt back" reminder.

- [ ] **Step 3: Wire into `app.vue`**

```vue
<template>
  <div>
    <IconSprite />
    <TheHeader :scrolled="scrolled" :progress="progress" />
    <main>
      <HeroSection />
      <AboutSection />
    </main>
    <TheFooter />
    <BackToTop :show="showBackToTop" />
  </div>
</template>
```

- [ ] **Step 4: Manual verification**

Run: `npm run dev`, open `http://localhost:3000`, scroll to the About section.

Check against the current live site:
- [ ] Code card: dark editor-style card with three dots, "Developer.kt" filename, syntax-highlighted Kotlin snippet matching the original colors (keyword gold, string green, etc.)
- [ ] Heading "Turning ideas into shippable apps." and both body paragraphs present
- [ ] Facts grid: Name / Role / Location / Email, two columns
- [ ] Stats: four numbers count up from 0 when scrolled into view (2+, 6+, 4, 15+), gold-to-silver gradient text, divider lines between them (not before the first one)
- [ ] Layout: code card on the left, text on the right on desktop; stacks to one column on narrow viewports
- [ ] Elements fade in with the staggered timing from Task 1

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 5: Commit**

```bash
git add app/components/ui/SectionHeading.vue app/components/sections/AboutSection.vue app/app.vue
git commit -m "Add About section with count-up stats"
```

---

## What's next

Skills is next: a tabbed panel switcher (click + hover-preview on desktop), driven by a `skills.ts` data file and a small amount of local component state (no new composable needed — tab switching is plain reactive state, not a browser-API integration). Same plan-then-execute rhythm, written when you're ready to continue.
