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
