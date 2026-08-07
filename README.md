# Abdul Basid — Portfolio

Personal portfolio site for Abdul Basid (Android Developer), built with Nuxt 4, TypeScript, and Tailwind CSS v4.

## Tech Stack

- **Nuxt 4** — static generation (`nuxi generate`), no server required
- **TypeScript** throughout — components, composables, data files
- **Tailwind CSS v4** via the official `@tailwindcss/vite` plugin — CSS-first theming, no `tailwind.config.js`
- **EmailJS** — client-side contact form, no backend

## Project Structure

```
app/
  components/
    layout/      TheHeader, TheFooter
    sections/    HeroSection, AboutSection, SkillsSection, ExperienceSection, ProjectsSection, ContactSection
    ui/          IconSprite, BackToTop, CustomCursor, SectionHeading
  composables/   Reusable browser-interaction logic (scroll reveal, scroll spy, tilt, magnetic hover, custom cursor, typed text, count-up, contact form)
  data/          Typed content: skills.ts, experience.ts, projects.ts
  assets/css/    Tailwind entry point + design tokens (main.css)
  app.vue        Root component
public/          Static passthrough files (favicon, resume PDF, Google site verification)
```

## Development

```bash
npm install
npm run dev
```

Opens on `http://localhost:3000`.

## Production Build

```bash
npx nuxi generate    # builds to .output/public
npx nuxi preview     # preview the static build locally
```

Deployable to any static host (Netlify, Vercel, GitHub Pages) — `.output/public` is the full site, no Node server needed.

## Contact Form (EmailJS)

The contact form sends messages via EmailJS — no backend. Configuration lives in `app/composables/useContactForm.ts`.

On submit, it fires two emails through one EmailJS service:
- **Notification** → site owner (contains the visitor's message)
- **Auto-reply** → the visitor (confirmation "thank you" message)

If EmailJS isn't configured or a send fails, it falls back to opening the visitor's mail client via `mailto:`.

To reconfigure (e.g. for a fork, or rotating keys):
1. Create a free account at [emailjs.com](https://www.emailjs.com) and connect an email service — note the **Service ID**.
2. Create two templates (notification + auto-reply) in the EmailJS dashboard — note each **Template ID**. Both templates should reference these variables: `{{name}}`, `{{email}}`, `{{message}}`, `{{reply_to}}`, `{{to_email}}`, `{{title}}`.
3. Copy your **Public Key** from Account → General.
4. Update the `EMAILJS_CONFIG` object at the top of `app/composables/useContactForm.ts` with the new `publicKey`, `serviceId`, `templateId`, and `autoReplyTemplateId`.
5. (Recommended) In EmailJS: Account → Security, add your domain to "Allowed Origins" and enable rate-limiting so the public key can't be abused.
