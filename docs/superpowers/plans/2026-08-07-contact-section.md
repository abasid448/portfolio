# Contact Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Note for this project specifically:** guided, teaching migration — see `docs/superpowers/specs/2026-08-05-nuxt-migration-design.md`. Explain each step before running it.

**Goal:** Port the Contact section (`index.html:456-504`) — the info list and the EmailJS contact form — completing the last content section of the migration.

**Architecture:** `useContactForm` wraps the existing EmailJS submit logic (`assets/js/main.js:294-362`) 1:1: same service ID, same two template IDs, same honeypot, same validation, same mailto fallback when EmailJS isn't configured or fails. The EmailJS browser SDK is still loaded via the same CDN `<script>` tag (registered in `nuxt.config.ts`), not bundled as an npm dependency, since that's how the original site loads it and there's no reason to change a working integration mid-migration.

**Tech Stack:** No new dependencies. `window.emailjs` needs a minimal ambient type declaration since it comes from an external script TypeScript can't see.

## Global Constraints

- Same constraints as prior plans: Nuxt 4 `app/` convention, TypeScript throughout, Tailwind v4 CSS-first, static generation target.
- Per the design spec, EmailJS stays entirely client-side — no server API route. This is the task where that decision actually gets exercised.
- The contact info list (Location/Email/Phone/LinkedIn) is small and not reused elsewhere, so it's inlined directly in `ContactSection.vue` rather than a separate data file — consistent with the spec listing only `skills.ts`, `experience.ts`, `projects.ts` as data files.

---

### Task 1: Load the EmailJS script and declare its type

**Files:**
- Modify: `nuxt.config.ts`

**Interfaces:**
- Produces: a global `Window.emailjs` type, available to `useContactForm.ts` in Task 2.

- [ ] **Step 1: Register the EmailJS CDN script**

In `nuxt.config.ts`, add a `script` array alongside the existing `link` array under `app.head`:

```ts
app: {
  head: {
    link: [ /* existing entries unchanged */ ],
    script: [
      { src: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js' },
    ],
  },
},
```

- [ ] **Step 2: Verify the script loads**

Run: `npm run dev`, open `http://localhost:3000`, open DevTools → Network, filter "email". Expected: `email.min.js` loads with a 200 status.

- [ ] **Step 3: Commit**

```bash
git add nuxt.config.ts
git commit -m "Load EmailJS script"
```

---

### Task 2: `useContactForm` composable

**Files:**
- Create: `app/composables/useContactForm.ts`

**Interfaces:**
- Produces: `useContactForm(): { name: Ref<string>, email: Ref<string>, message: Ref<string>, company: Ref<string>, submitting: Ref<boolean>, note: Ref<string>, noteColor: Ref<'gold'|'red'|'ok'>, COLORS: Record<'gold'|'red'|'ok', string>, submit: () => Promise<void> }` — consumed by `ContactSection.vue` in Task 3, bound directly to form field `v-model`s.
- Ports `assets/js/main.js:294-362` verbatim in behavior: honeypot check, required-field + email-format validation, EmailJS `init`/`send` for both templates when configured, mailto fallback otherwise or on failure.

- [ ] **Step 1: Write the composable**

```ts
// app/composables/useContactForm.ts
const EMAILJS_CONFIG = {
  publicKey: 'inz06OuVh52kYt_Lt',
  serviceId: 'service_ia62zk5',
  templateId: 'template_ltc10hk',
  autoReplyTemplateId: 'template_qqjz3kd',
}

declare global {
  interface Window {
    emailjs?: {
      init: (opts: { publicKey: string }) => void
      send: (serviceId: string, templateId: string, params: Record<string, string>) => Promise<unknown>
    }
  }
}

type NoteColor = 'gold' | 'red' | 'ok'

export function useContactForm() {
  const name = ref('')
  const email = ref('')
  const message = ref('')
  const company = ref('') // honeypot — real users never fill this in
  const submitting = ref(false)
  const note = ref('')
  const noteColor = ref<NoteColor>('gold')

  const COLORS: Record<NoteColor, string> = {
    gold: '#c6a15b',
    red: '#e0736b',
    ok: '#9ec7a0',
  }

  function setNote(msg: string, color: NoteColor) {
    note.value = msg
    noteColor.value = color
  }

  function emailValid(v: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
  }

  function mailtoFallback() {
    const subject = encodeURIComponent(`Portfolio enquiry from ${name.value}`)
    const body = encodeURIComponent(`${message.value}\n\n— ${name.value}\n${email.value}`)
    window.location.href = `mailto:theabdulbasid@gmail.com?subject=${subject}&body=${body}`
  }

  async function submit() {
    if (company.value.trim()) return // silently drop bot submissions

    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      setNote('Please fill in your name, email and message.', 'red')
      return
    }
    if (!emailValid(email.value.trim())) {
      setNote('Please enter a valid email address.', 'red')
      return
    }

    const isSet = (v: string) => Boolean(v) && !/^YOUR_/.test(v)
    const hasNotif = isSet(EMAILJS_CONFIG.templateId)
    const hasAutoReply = isSet(EMAILJS_CONFIG.autoReplyTemplateId)
    const ready = window.emailjs && isSet(EMAILJS_CONFIG.publicKey) && isSet(EMAILJS_CONFIG.serviceId) && (hasNotif || hasAutoReply)

    if (!ready || !window.emailjs) {
      setNote('Opening your email app…', 'gold')
      mailtoFallback()
      return
    }

    const params = {
      name: name.value,
      email: email.value,
      message: message.value,
      reply_to: email.value,
      to_email: 'theabdulbasid@gmail.com',
      title: `Portfolio enquiry from ${name.value}`,
    }

    try {
      submitting.value = true
      setNote('Sending…', 'gold')
      window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey })

      const sends: Promise<unknown>[] = []
      if (hasNotif) sends.push(window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, params))
      if (hasAutoReply) sends.push(window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.autoReplyTemplateId, params))
      await Promise.all(sends)

      name.value = ''
      email.value = ''
      message.value = ''
      setNote('Message sent — thank you! Check your inbox for a reply.', 'ok')
    } catch {
      setNote("Couldn't send right now — opening your email app instead…", 'red')
      mailtoFallback()
    } finally {
      submitting.value = false
    }
  }

  return { name, email, message, company, submitting, note, noteColor, COLORS, submit }
}
```

The EmailJS public key and service/template IDs are safe to keep as plain client-side values here, same as the original `window.EMAILJS_CONFIG` in `index.html:529-534` — they're meant to be public (that's how EmailJS's client-side model works); this isn't a secret being leaked.

- [ ] **Step 2: Verify with typecheck**

Run: `npx nuxi typecheck` — expect no errors. (No template yet, so no visual check until Task 3.)

- [ ] **Step 3: Commit**

```bash
git add app/composables/useContactForm.ts
git commit -m "Add useContactForm composable"
```

---

### Task 3: `ContactSection.vue`

**Files:**
- Create: `app/components/sections/ContactSection.vue`
- Modify: `app/app.vue`

**Interfaces:**
- Consumes: `useContactForm` (Task 2), `SectionHeading` (existing), `useScrollReveal` (existing).
- Ports `index.html:456-504` and the contact/form styling from `assets/css/style.css:720-766`.

- [ ] **Step 1: Write `ContactSection.vue`**

```vue
<script setup lang="ts">
const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)

const { name, email, message, company, submitting, note, noteColor, COLORS, submit } = useContactForm()
</script>

<template>
  <section id="contact" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6">
      <SectionHeading number="05" label="Get in touch" title="Let's build something together." />

      <div class="reveal grid md:grid-cols-2 gap-12 items-start">
        <div>
          <p class="text-[1.05rem] text-muted mb-[30px]">
            Have a role, a project, or just want to talk Android and Kotlin? I'd love to hear from you.
            Drop a message and I'll get back to you.
          </p>
          <ul class="flex flex-col gap-3.5 mb-[30px]">
            <li class="flex items-center gap-3.5 text-text text-[0.98rem]">
              <span class="w-[42px] h-[42px] rounded-xl flex-none grid place-items-center bg-surface border border-border text-gold">
                <svg width="18" height="18"><use href="#i-pin" /></svg>
              </span>
              <div class="flex flex-col">
                <span class="text-[0.75rem] uppercase tracking-[0.1em] text-faint">Location</span>
                Athirampuzha, Kottayam, Kerala, India
              </div>
            </li>
            <li>
              <a href="mailto:theabdulbasid@gmail.com" class="flex items-center gap-3.5 text-text text-[0.98rem] hover:text-gold-2 transition-colors">
                <span class="w-[42px] h-[42px] rounded-xl flex-none grid place-items-center bg-surface border border-border text-gold">
                  <svg width="18" height="18"><use href="#i-mail" /></svg>
                </span>
                <div class="flex flex-col">
                  <span class="text-[0.75rem] uppercase tracking-[0.1em] text-faint">Email</span>
                  theabdulbasid@gmail.com
                </div>
              </a>
            </li>
            <li>
              <a href="tel:+917306878565" class="flex items-center gap-3.5 text-text text-[0.98rem] hover:text-gold-2 transition-colors">
                <span class="w-[42px] h-[42px] rounded-xl flex-none grid place-items-center bg-surface border border-border text-gold">
                  <svg width="18" height="18"><use href="#i-phone" /></svg>
                </span>
                <div class="flex flex-col">
                  <span class="text-[0.75rem] uppercase tracking-[0.1em] text-faint">Phone</span>
                  +91 73068 78565
                </div>
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/abdul-bazzi" target="_blank" rel="noopener" class="flex items-center gap-3.5 text-text text-[0.98rem] hover:text-gold-2 transition-colors">
                <span class="w-[42px] h-[42px] rounded-xl flex-none grid place-items-center bg-surface border border-border text-gold">
                  <svg width="18" height="18"><use href="#i-linkedin" /></svg>
                </span>
                <div class="flex flex-col">
                  <span class="text-[0.75rem] uppercase tracking-[0.1em] text-faint">LinkedIn</span>
                  /in/abdul-bazzi
                </div>
              </a>
            </li>
          </ul>
        </div>

        <form
          class="bg-surface border border-border rounded-[18px] p-8"
          novalidate
          @submit.prevent="submit"
        >
          <div class="mb-4">
            <label for="cf-name" class="block text-[0.82rem] text-muted mb-[7px]">Name</label>
            <input
              id="cf-name"
              v-model="name"
              type="text"
              placeholder="Your name"
              required
              class="w-full bg-bg-2 border border-border rounded-xl px-3.5 py-3 text-text text-[0.95rem] focus:outline-none focus:border-gold"
            />
          </div>
          <div class="mb-4">
            <label for="cf-email" class="block text-[0.82rem] text-muted mb-[7px]">Email</label>
            <input
              id="cf-email"
              v-model="email"
              type="email"
              placeholder="you@example.com"
              required
              class="w-full bg-bg-2 border border-border rounded-xl px-3.5 py-3 text-text text-[0.95rem] focus:outline-none focus:border-gold"
            />
          </div>
          <div class="mb-4">
            <label for="cf-message" class="block text-[0.82rem] text-muted mb-[7px]">Message</label>
            <textarea
              id="cf-message"
              v-model="message"
              placeholder="Tell me about your project or role…"
              required
              class="w-full min-h-[120px] resize-y bg-bg-2 border border-border rounded-xl px-3.5 py-3 text-text text-[0.95rem] focus:outline-none focus:border-gold"
            />
          </div>

          <!-- Honeypot: hidden from humans, bots fill it and get silently dropped -->
          <input
            v-model="company"
            type="text"
            name="company"
            tabindex="-1"
            autocomplete="off"
            aria-hidden="true"
            class="absolute -left-[5000px] w-0 h-0 opacity-0"
          />

          <button
            type="submit"
            :disabled="submitting"
            class="w-full flex items-center justify-center gap-2.5 px-[26px] py-[13px] rounded-full font-display font-semibold text-[0.94rem] disabled:opacity-70"
            style="background: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%); color: #16130c"
          >
            Send message <svg width="18" height="18"><use href="#i-arrow-right" /></svg>
          </button>
          <p class="text-[0.82rem] text-faint mt-3 text-center" :style="{ color: note ? COLORS[noteColor] : undefined }">
            {{ note || 'Your message goes straight to my inbox.' }}
          </p>
        </form>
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
  <ProjectsSection />
  <ContactSection />
</main>
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, open `http://localhost:3000`, scroll to Contact.

Check against the current live site:
- [ ] Info list: Location, Email, Phone, LinkedIn, each with correct icon and matching text/links
- [ ] Form: Name/Email/Message fields, submit button
- [ ] Submitting with empty fields shows the red "Please fill in..." validation message
- [ ] Submitting with a real name/email/message either sends via EmailJS (green success message) or opens your mail client (gold "Opening your email app…" message, if EmailJS briefly fails or is rate-limited) — **do not spam-test this against the real EmailJS account**; one real submission is enough to confirm it works, since it uses the live service ID/template IDs and will actually email you
- [ ] Two-column layout on desktop, stacks on narrow viewports

Run: `npx nuxi typecheck` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add app/components/sections/ContactSection.vue app/app.vue
git commit -m "Add Contact section with EmailJS form"
```

---

## What's next

This closes out every content section from the original site. What's left per the design spec: the deferred-effects sweep (custom cursor, 3D tilt on cards, magnetic buttons, hero portrait parallax, floating hero chips) and a final polish/verify pass — checking the whole page together, mobile nav end-to-end, `prefers-reduced-motion`, and a final `nuxi generate`.
