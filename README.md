<div align="center">

# Abdul Basid

**Android Developer — Kotlin, Jetpack Compose, and everything the app talks to.**

A personal portfolio built as a statically generated Nuxt site: no server, no database, no CMS.
Just typed content, a handful of composables, and one CSS file that owns the whole design system.

[![Nuxt](https://img.shields.io/badge/Nuxt-4.5-00DC82?logo=nuxtdotjs&logoColor=white)](https://nuxt.com)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Static](https://img.shields.io/badge/deploy-static-c6a15b)](#deployment)

</div>

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Requires **Node 22.19+ or 24.11+** (Nuxt 4's engine range).

## Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Dev server with HMR on port 3000 |
| `npm run generate` | Prerenders the whole site to `.output/public` |
| `npm run preview` | Serves the production build locally |
| `npm run build` | Server build — not used here; this site ships static |
| `npx nuxi typecheck` | Full `vue-tsc` pass over components, composables and data |

## How it's put together

```
app/
├── app.vue                 Root component — mounts the shell, owns page-wide scroll state
├── assets/css/main.css     Tailwind entry + every design token. The whole visual system.
├── components/
│   ├── layout/             TheHeader, TheFooter
│   ├── sections/           One file per section of the page
│   └── ui/                 IconSprite, SectionHeading, BackToTop, CustomCursor
├── composables/            One browser behaviour per file, reusable anywhere
└── data/                   Typed content: skills.ts, experience.ts, projects.ts
public/                     Served verbatim: résumé PDF, favicon, robots.txt, site verification
```

Three ideas do most of the work:

**Content is data, not markup.** Skills, experience and projects live in typed `.ts` files and render
through `v-for`. Adding a project is one object in `data/projects.ts` — you never touch a template.

**Behaviour is composables.** Each browser interaction is a single file with a single job —
`useScrollReveal`, `useScrollSpy`, `useTiltEffect`, `useMagnetic`, `useCountUp`, `useTypedText`,
`useCustomCursor`, `useScrollState`, `useContactForm`. They return reactive state and clean up after
themselves, and every motion-related one checks `prefers-reduced-motion` and pointer type before it
does anything.

**Design lives in tokens.** `main.css` declares the palette, type and easing as Tailwind v4 `@theme`
tokens, so `bg-gold` and `text-muted` resolve from one place. There is no `tailwind.config.js` —
v4 is CSS-first.

```
#0a0a0c  bg          #ece9e3  text        #c6a15b  gold
#141416  surface     #a7a39a  muted       #e2c98f  gold-2
#0e0e11  bg-2        #6f6b62  faint       #c7cad1  silver
```

## Deployment

Hosted on **Vercel**, connected to this repository through its GitHub integration. Every push to
`master` deploys to production; every other branch gets its own preview URL.

The project settings that matter (Settings → Build and Deployment):

| Setting | Value |
| :--- | :--- |
| Framework Preset | Nuxt.js |
| Root Directory | *empty* — the repository root |
| Build Command | `npm run generate` |
| Output Directory | default (override off) |

`npm run generate` is what keeps the deploy static. On Vercel, Nitro detects the platform and picks
its `vercel-static` preset, writing prerendered HTML to `.vercel/output/static` with no serverless
functions. Leaving the Build Command at the preset's default would run `nuxt build` instead and ship
a server.

Anywhere else, the same command works without Vercel:

```bash
npm run generate     # → .output/public
```

That directory is the entire site — prerendered HTML, hashed assets, nothing else required — so any
static host or file bucket can serve it. No Node process runs in production.

## Contact form

Messages go through **EmailJS** directly from the browser — no backend, no serverless function.
One submit fires two emails: a notification to the inbox, and an auto-reply to the sender. If EmailJS
is unreachable or unconfigured, it degrades to opening the visitor's own mail client via `mailto:`.

Config lives at the top of `app/composables/useContactForm.ts`. To point it at a different account:

1. Create a service at [emailjs.com](https://www.emailjs.com) → note the **Service ID**.
2. Create two templates, notification and auto-reply → note both **Template IDs**. Each should
   reference `{{name}}`, `{{email}}`, `{{message}}`, `{{reply_to}}`, `{{to_email}}`, `{{title}}`.
3. Copy the **Public Key** from Account → General.
4. Update `EMAILJS_CONFIG` with those four values.
5. Under Account → Security, add your domain to **Allowed Origins** and turn on rate limiting.

> The EmailJS public key is meant to be public — that's how their browser SDK works. The allowlist
> in step 5 is what actually stops it being used from anywhere else, so don't skip it.

## Accessibility & motion

Every animation is opt-out. `prefers-reduced-motion: reduce` collapses transition and animation
durations globally, and the pointer-driven effects — tilt, magnetic hover, custom cursor — additionally
require `(hover: hover) and (pointer: fine)`, so they never activate on touch. Focus rings are
preserved and the custom cursor falls back to the native one on any coarse pointer.

---

<div align="center">

**[theabdulbasid@gmail.com](mailto:theabdulbasid@gmail.com)** · [LinkedIn](https://www.linkedin.com/in/abdul-bazzi) · [GitHub](https://github.com/abasid448)

<sub>Built in Kerala.</sub>

</div>
