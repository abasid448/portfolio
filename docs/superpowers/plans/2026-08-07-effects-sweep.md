# Deferred Effects Sweep Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Note for this project specifically:** guided, teaching migration — see `docs/superpowers/specs/2026-08-05-nuxt-migration-design.md`. Explain each step before running it.

**Goal:** Bring back the five decorative/wayfinding effects deferred while porting sections: nav-link active-state highlighting, 3D tilt-on-hover, magnetic buttons, hero portrait parallax + floating chips, and the custom cursor. This closes the gap to a full 1:1 port of the original site.

**Architecture:** Same composable-per-behavior pattern as every prior plan. Two composables generalize to *any* element via a root ref + attribute selector (`useTiltEffect` finds `[data-tilt]`, `useMagnetic` finds `[data-magnetic]` within whatever root is passed in) — mirroring how `useScrollReveal` already finds `.reveal` within a root, so multiple unrelated components (Project cards, the About code card, Hero's buttons, the header CTA) can opt in just by adding a `data-*` attribute, no per-element wiring. The other three are single-purpose: `useScrollSpy` (page-wide, called once in `app.vue`), `usePointerTilt3D` (Hero portrait only), and `CustomCursor` (a standalone component mounted once).

**Tech Stack:** No new dependencies.

## Global Constraints

- Same constraints as prior plans: Nuxt 4 `app/` convention, TypeScript throughout, Tailwind v4 CSS-first, static generation target.
- Every effect in this plan must respect `prefers-reduced-motion` and desktop-only (`hover: hover` and `pointer: fine`) gating, exactly like the original vanilla JS did — this is not optional polish, it's matching existing accessibility behavior.
- Testing = `npx nuxi typecheck` + manual browser check. Pointer-driven effects (tilt, magnetic, cursor, parallax) can't be verified via curl/SSR — they require an actual mouse in a real browser, so those checks are manual-only in every task below.

---

### Task 1: `useScrollSpy` and nav-link active state

**Files:**
- Create: `app/composables/useScrollSpy.ts`
- Modify: `app/components/layout/TheHeader.vue`
- Modify: `app/app.vue`

**Interfaces:**
- Produces: `useScrollSpy(ids: string[]): { activeId: Ref<string> }` — called once in `app.vue` now that every section exists; the returned `activeId` is passed to `TheHeader` as a new prop.
- Ports `assets/js/main.js:80-101`.

- [ ] **Step 1: Write `useScrollSpy.ts`**

```ts
// app/composables/useScrollSpy.ts
export function useScrollSpy(ids: string[]) {
  const activeId = ref('')

  onMounted(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (!sections.length || !('IntersectionObserver' in window)) return

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activeId.value = entry.target.id
        })
      },
      { threshold: 0.5, rootMargin: '-20% 0px -40% 0px' },
    )
    sections.forEach((s) => io.observe(s))

    onUnmounted(() => io.disconnect())
  })

  return { activeId }
}
```

- [ ] **Step 2: Add the `activeId` prop and active styling to `TheHeader.vue`**

Add `activeId: string` to the existing `defineProps<{ scrolled: boolean; progress: number }>()`, and update both nav-link loops (desktop + mobile) to compare `link.href.slice(1) === activeId`:

```vue
<script setup lang="ts">
defineProps<{
  scrolled: boolean
  progress: number
  activeId: string
}>()
```

Update the desktop nav-link `<a>` to add active styling:

```vue
<a
  v-for="link in navLinks"
  :key="link.href"
  :href="link.href"
  class="px-[15px] py-2 text-[0.9rem] font-display rounded-full transition-colors"
  :class="link.href.slice(1) === activeId ? 'text-text' : 'text-muted hover:text-text'"
>
  {{ link.label }}
</a>
```

- [ ] **Step 3: Wire `useScrollSpy` into `app.vue`**

```ts
const { scrolled, progress, showBackToTop } = useScrollState()
const { activeId } = useScrollSpy(['hero', 'about', 'skills', 'experience', 'projects', 'contact'])
```

```vue
<TheHeader :scrolled="scrolled" :progress="progress" :active-id="activeId" />
```

- [ ] **Step 4: Manual verification**

Run: `npm run dev`, open `http://localhost:3000`. Scroll slowly through the whole page. Expected: the corresponding nav link brightens (goes from muted to full-text color) as each section scrolls into the middle of the viewport, one at a time, in order.

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 5: Commit**

```bash
git add app/composables/useScrollSpy.ts app/components/layout/TheHeader.vue app/app.vue
git commit -m "Add nav-link active state via scroll spy"
```

---

### Task 2: `useTiltEffect` and `useMagnetic`

**Files:**
- Create: `app/composables/useTiltEffect.ts`
- Create: `app/composables/useMagnetic.ts`
- Modify: `app/components/sections/ProjectsSection.vue`
- Modify: `app/components/sections/AboutSection.vue`
- Modify: `app/components/sections/HeroSection.vue`
- Modify: `app/components/layout/TheHeader.vue`

**Interfaces:**
- Produces: `useTiltEffect(rootRef: Ref<HTMLElement | null>): void` and `useMagnetic(rootRef: Ref<HTMLElement | null>): void` — both scan their root for `[data-tilt]` / `[data-magnetic]` elements respectively and wire pointer listeners to each one found. Same root-ref-and-attribute-scan shape as `useScrollReveal`.
- Ports `assets/js/main.js:194-236`.

- [ ] **Step 1: Write `useTiltEffect.ts`**

```ts
// app/composables/useTiltEffect.ts
export function useTiltEffect(rootRef: Ref<HTMLElement | null>) {
  onMounted(() => {
    const root = rootRef.value
    if (!root) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) return

    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-tilt]'))
    const cleanups: (() => void)[] = []

    cards.forEach((card) => {
      let raf: number | null = null
      let ev: MouseEvent | null = null

      const onMove = (e: MouseEvent) => {
        ev = e
        if (raf) return
        raf = requestAnimationFrame(() => {
          raf = null
          if (!ev) return
          const r = card.getBoundingClientRect()
          const dx = (ev.clientX - r.left - r.width / 2) / r.width
          const dy = (ev.clientY - r.top - r.height / 2) / r.height
          card.style.transform = `perspective(900px) rotateY(${dx * 4}deg) rotateX(${-dy * 4}deg) translateY(-6px)`
        })
      }
      const onLeave = () => {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = null
        }
        card.style.transform = ''
      }

      card.addEventListener('mousemove', onMove)
      card.addEventListener('mouseleave', onLeave)
      cleanups.push(() => {
        card.removeEventListener('mousemove', onMove)
        card.removeEventListener('mouseleave', onLeave)
      })
    })

    onUnmounted(() => cleanups.forEach((c) => c()))
  })
}
```

- [ ] **Step 2: Write `useMagnetic.ts`**

```ts
// app/composables/useMagnetic.ts
export function useMagnetic(rootRef: Ref<HTMLElement | null>) {
  onMounted(() => {
    const root = rootRef.value
    if (!root) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) return

    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-magnetic]'))
    const cleanups: (() => void)[] = []

    els.forEach((el) => {
      let raf: number | null = null
      let ev: MouseEvent | null = null

      const onMove = (e: MouseEvent) => {
        ev = e
        if (raf) return
        raf = requestAnimationFrame(() => {
          raf = null
          if (!ev) return
          const r = el.getBoundingClientRect()
          const dx = (ev.clientX - r.left - r.width / 2) * 0.25
          const dy = (ev.clientY - r.top - r.height / 2) * 0.35
          el.style.transform = `translate(${dx}px, ${dy}px)`
        })
      }
      const onLeave = () => {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = null
        }
        el.style.transform = ''
      }

      el.addEventListener('mousemove', onMove)
      el.addEventListener('mouseleave', onLeave)
      cleanups.push(() => {
        el.removeEventListener('mousemove', onMove)
        el.removeEventListener('mouseleave', onLeave)
      })
    })

    onUnmounted(() => cleanups.forEach((c) => c()))
  })
}
```

- [ ] **Step 3: Apply `data-tilt` and wire `useTiltEffect` in `ProjectsSection.vue`**

Add `useTiltEffect(rootRef)` alongside the existing `useScrollReveal(rootRef)` call, and add `data-tilt` to the `<article>` in the `v-for`:

```vue
<script setup lang="ts">
import { projects } from '~/data/projects'

const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
useTiltEffect(rootRef)
</script>
```

```vue
<article
  v-for="project in projects"
  :key="project.title"
  data-tilt
  class="reveal relative bg-surface border border-border rounded-[18px] p-[30px] overflow-hidden transition-colors hover:border-gold-line"
>
```

- [ ] **Step 4: Same wiring in `AboutSection.vue` for the code card**

```ts
useScrollReveal(rootRef)
useTiltEffect(rootRef)
```

Add `data-tilt` to the code-card `<div>` (the one with `aria-hidden="true"`).

- [ ] **Step 5: Wire `useMagnetic` in `HeroSection.vue`**

```ts
useScrollReveal(rootRef)
useMagnetic(rootRef)
```

Add `data-magnetic` to both Hero buttons (`View my work`, `Download CV`).

- [ ] **Step 6: Wire `useMagnetic` in `TheHeader.vue`**

`TheHeader` doesn't currently call `useScrollReveal` (it has no `.reveal` elements), so this is the first composable call in that component:

```ts
const headerRef = useTemplateRef<HTMLElement>('header')
useMagnetic(headerRef)
```

Add `ref="header"` to the `<header>` element and `data-magnetic` to the "Let's talk" CTA link.

- [ ] **Step 7: Manual verification**

Run: `npm run dev`, open `http://localhost:3000` with a mouse (not touch/trackpad-only testing — this needs `hover: hover` to activate).

Check:
- [ ] Hovering a project card or the About code card tilts it slightly in 3D, following the cursor, and resets smoothly on mouse-leave
- [ ] Hovering Hero's two buttons or the header's "Let's talk" button pulls them slightly toward the cursor, resetting on mouse-leave
- [ ] Resize to a narrow/touch-simulated viewport (or check in DevTools' device toolbar) — effects should not throw errors or interfere with tapping

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 8: Commit**

```bash
git add app/composables/useTiltEffect.ts app/composables/useMagnetic.ts app/components/sections/ProjectsSection.vue app/components/sections/AboutSection.vue app/components/sections/HeroSection.vue app/components/layout/TheHeader.vue
git commit -m "Add tilt and magnetic hover effects"
```

---

### Task 3: Hero portrait parallax and floating chips

**Files:**
- Create: `app/composables/usePointerTilt3D.ts`
- Modify: `app/components/sections/HeroSection.vue`
- Modify: `app/assets/css/main.css`

**Interfaces:**
- Produces: `usePointerTilt3D(triggerRef: Ref<HTMLElement | null>, targetRef: Ref<HTMLElement | null>, maxDeg?: number): void` — a trigger area's mouse position tilts a separate target element. Generalizes `assets/js/main.js:172-192` (portrait tracks mouse position across the wider `.hero-visual` area, not just itself) rather than hardcoding it to Hero, in case a similar effect is ever wanted elsewhere.

- [ ] **Step 1: Write `usePointerTilt3D.ts`**

```ts
// app/composables/usePointerTilt3D.ts
export function usePointerTilt3D(
  triggerRef: Ref<HTMLElement | null>,
  targetRef: Ref<HTMLElement | null>,
  maxDeg = 6,
) {
  onMounted(() => {
    const trigger = triggerRef.value
    const target = targetRef.value
    if (!trigger || !target) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) return

    let raf: number | null = null
    let lastEvt: MouseEvent | null = null

    const onMove = (e: MouseEvent) => {
      lastEvt = e
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = null
        if (!lastEvt) return
        const r = trigger.getBoundingClientRect()
        const dx = (lastEvt.clientX - r.left - r.width / 2) / r.width
        const dy = (lastEvt.clientY - r.top - r.height / 2) / r.height
        target.style.transform = `rotateY(${dx * maxDeg}deg) rotateX(${-dy * maxDeg}deg)`
      })
    }
    const onLeave = () => {
      if (raf) {
        cancelAnimationFrame(raf)
        raf = null
      }
      target.style.transform = ''
    }

    trigger.addEventListener('mousemove', onMove)
    trigger.addEventListener('mouseleave', onLeave)
    onUnmounted(() => {
      trigger.removeEventListener('mousemove', onMove)
      trigger.removeEventListener('mouseleave', onLeave)
    })
  })
}
```

- [ ] **Step 2: Add the `float` keyframe to `main.css`**

Append to `app/assets/css/main.css`:

```css
@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(14px, -20px); }
}
```

- [ ] **Step 3: Add refs, parallax, and floating chips to `HeroSection.vue`**

```ts
const visualRef = useTemplateRef<HTMLElement>('visual')
const portraitRef = useTemplateRef<HTMLElement>('portrait')
usePointerTilt3D(visualRef, portraitRef)
```

Update the hero-visual block to add the refs and the two floating chips (ported from `index.html:118-119`):

```vue
<div data-delay="2" ref="visual" class="reveal relative flex justify-center" style="perspective: 900px">
  <div ref="portrait" class="relative w-[min(340px,80%)] aspect-[4/5] rounded-3xl overflow-hidden border border-gold-line shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] transition-transform duration-200" style="transform-style: preserve-3d">
    <img
      src="https://res.cloudinary.com/f9elij5b/image/upload/f_auto,q_auto/v1783626932/abdulbasid_grwfgx.png"
      alt="Portrait of Abdul Basid"
      class="w-full h-full object-cover"
    />
  </div>
  <div class="absolute top-[14%] -left-[6%] bg-[#161513] border border-gold-line rounded-2xl px-3.5 py-2.5 text-[0.82rem] font-semibold flex items-center gap-2 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] animate-[float_6s_ease-in-out_infinite]">
    <span class="text-gold font-display">&lt;/&gt;</span> Kotlin · Compose
  </div>
  <div class="absolute bottom-[12%] -right-[8%] bg-[#161513] border border-gold-line rounded-2xl px-3.5 py-2.5 text-[0.82rem] font-semibold flex items-center gap-2 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] [animation:float_6s_ease-in-out_infinite_-3s]">
    <span class="text-gold font-display">1+</span> yr shipping apps
  </div>
</div>
```

- [ ] **Step 4: Manual verification**

Run: `npm run dev`, open `http://localhost:3000` with a mouse. Check:
- [ ] Moving the mouse over the Hero portrait area tilts the portrait image slightly in 3D
- [ ] Two floating chips ("Kotlin · Compose", "1+ yr shipping apps") appear near the portrait, gently bobbing up and down, offset from each other in timing
- [ ] With `prefers-reduced-motion: reduce` enabled (via OS or DevTools rendering emulation), the parallax tilt doesn't activate and chip bobbing is suppressed by the existing global reduced-motion rule

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 5: Commit**

```bash
git add app/composables/usePointerTilt3D.ts app/components/sections/HeroSection.vue app/assets/css/main.css
git commit -m "Add Hero portrait parallax and floating chips"
```

---

### Task 4: Custom cursor

**Files:**
- Create: `app/composables/useCustomCursor.ts`
- Create: `app/components/ui/CustomCursor.vue`
- Modify: `app/app.vue`

**Interfaces:**
- Produces: `useCustomCursor(): { dotRef: Ref<HTMLElement | null>, ringRef: Ref<HTMLElement | null> }` — called inside `CustomCursor.vue`, which owns the dot/ring markup so the effect is self-contained and mounted exactly once from `app.vue`.
- Ports `assets/js/main.js:238-292` and the cursor CSS from `assets/css/style.css:107-138`.

- [ ] **Step 1: Add cursor CSS to `main.css`**

Append to `app/assets/css/main.css`:

```css
.cursor-dot, .cursor-ring { display: none; }
body.has-cursor { cursor: none; }
body.has-cursor a,
body.has-cursor button,
body.has-cursor input,
body.has-cursor textarea,
body.has-cursor [data-tilt] {
  cursor: none;
}
body.has-cursor .cursor-dot,
body.has-cursor .cursor-ring {
  display: block;
  position: fixed;
  top: 0;
  left: 0;
  border-radius: 50%;
  pointer-events: none;
  z-index: 9999;
  transform: translate3d(-50%, -50%, 0);
  will-change: transform;
}
.cursor-dot {
  width: 6px;
  height: 6px;
  background: var(--color-gold);
}
.cursor-ring {
  width: 34px;
  height: 34px;
  border: 1px solid rgba(198, 161, 91, 0.55);
  transition: width 0.25s var(--ease-brand), height 0.25s var(--ease-brand),
    background-color 0.25s var(--ease-brand), border-color 0.25s var(--ease-brand), opacity 0.25s var(--ease-brand);
}
.cursor-ring.is-hover {
  width: 54px;
  height: 54px;
  background: rgba(198, 161, 91, 0.08);
  border-color: var(--color-gold);
}
.cursor-ring.is-down {
  width: 26px;
  height: 26px;
}
@media (hover: none), (pointer: coarse) {
  body.has-cursor { cursor: auto; }
  .cursor-dot, .cursor-ring { display: none !important; }
}
```

- [ ] **Step 2: Write `useCustomCursor.ts`**

```ts
// app/composables/useCustomCursor.ts
export function useCustomCursor() {
  const dotRef = useTemplateRef<HTMLElement>('dot')
  const ringRef = useTemplateRef<HTMLElement>('ring')

  onMounted(() => {
    const dot = dotRef.value
    const ring = ringRef.value
    if (!dot || !ring) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const smooth = !prefersReduced

    let mx = window.innerWidth / 2
    let my = window.innerHeight / 2
    let rx = mx
    let ry = my
    let active = false
    let rafId: number | null = null

    const enable = () => {
      if (active) return
      active = true
      document.body.classList.add('has-cursor')
    }
    const disable = () => {
      if (!active) return
      active = false
      document.body.classList.remove('has-cursor')
      dot.style.opacity = ring.style.opacity = '0'
    }

    const onMouseMove = (e: MouseEvent) => {
      enable()
      dot.style.opacity = ring.style.opacity = '1'
      mx = e.clientX
      my = e.clientY
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`
      if (!smooth) ring.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    if (smooth) {
      const loop = () => {
        rx += (mx - rx) * 0.2
        ry += (my - ry) * 0.2
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`
        rafId = requestAnimationFrame(loop)
      }
      rafId = requestAnimationFrame(loop)
    }

    const hoverSel = 'a, button, input, textarea, [data-tilt], .skill-tag'
    const onMouseOver = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.add('is-hover')
    }
    const onMouseOut = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.remove('is-hover')
    }
    const onMouseDown = () => ring.classList.add('is-down')
    const onMouseUp = () => ring.classList.remove('is-down')
    const onDocMouseLeave = () => {
      dot.style.opacity = ring.style.opacity = '0'
    }

    document.addEventListener('mouseover', onMouseOver)
    document.addEventListener('mouseout', onMouseOut)
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mouseleave', onDocMouseLeave)
    window.addEventListener('blur', disable)
    window.addEventListener('touchstart', disable, { passive: true })

    onUnmounted(() => {
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('mouseout', onMouseOut)
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('mouseleave', onDocMouseLeave)
      window.removeEventListener('blur', disable)
      window.removeEventListener('touchstart', disable)
      if (rafId) cancelAnimationFrame(rafId)
    })
  })

  return { dotRef, ringRef }
}
```

`hoverSel` includes `.skill-tag`, but the tag `<span>`s inside `SkillsSection.vue` don't currently have that class — that section was built with plain Tailwind utility classes rather than the original's named CSS classes. Add `skill-tag` as a plain marker class (no new styles needed, just something for this selector to target) alongside the existing utility classes on that `<span>`:

```vue
<span
  v-for="skill in activeCategory.skills"
  :key="skill.name"
  class="skill-tag group relative inline-flex items-center gap-2.5 text-[0.98rem] text-muted hover:text-gold-2 transition-colors cursor-default"
>
```

- [ ] **Step 3: Write `CustomCursor.vue`**

```vue
<script setup lang="ts">
const { dotRef, ringRef } = useCustomCursor()
</script>

<template>
  <div ref="dot" class="cursor-dot" style="opacity: 0" />
  <div ref="ring" class="cursor-ring" style="opacity: 0" />
</template>
```

- [ ] **Step 4: Mount it once in `app.vue`**

```vue
<template>
  <div>
    <IconSprite />
    <CustomCursor />
    <TheHeader :scrolled="scrolled" :progress="progress" :active-id="activeId" />
    ...
```

- [ ] **Step 5: Manual verification**

Run: `npm run dev`, open `http://localhost:3000` with a mouse.

Check:
- [ ] The native cursor disappears and is replaced by a small gold dot with a trailing ring
- [ ] The ring smoothly lags behind the dot as you move the mouse
- [ ] Hovering a link, button, project card, or skill tag enlarges the ring
- [ ] Clicking shrinks the ring briefly
- [ ] Moving the mouse off the browser window (or switching to a touch device in DevTools' device toolbar) hides the custom cursor and restores the native one

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 6: Commit**

```bash
git add app/composables/useCustomCursor.ts app/components/ui/CustomCursor.vue app/app.vue app/assets/css/main.css app/components/sections/SkillsSection.vue
git commit -m "Add custom cursor"
```

---

### Task 5: Final verify

**Files:** none — verification only.

- [ ] **Step 1: Full static build**

Run: `npx nuxi generate` — expect success, no new warnings beyond the pre-existing benign Nitro h3 warning.

- [ ] **Step 2: Preview and full manual pass**

Run: `npx nuxi preview`. Walk the entire page top to bottom one more time, confirming every effect from Tasks 1–4 together, plus everything from the six content-section plans, still works with nothing conflicting (e.g. the custom cursor's `is-hover` class not fighting with a tilted card's own transform).

- [ ] **Step 3: No commit needed unless a fix was required**

If Steps 1–2 surfaced no issues, this task is just a verification gate. If something needed fixing, commit that fix with a message describing what broke and why.

---

## What's next

This is the last plan for the migration as scoped — after this, every piece of the original site (content, styling, and interaction) has been ported. What remains is your call: deploy this branch, or continue polishing beyond the original site's scope.
