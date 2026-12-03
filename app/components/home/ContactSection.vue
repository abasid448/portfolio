<script setup lang="ts">
import { site, profile } from '~/data/site'
import type { ContactField } from '~/composables/useContactForm'
import type { SpecRow } from '~/types/ui'

const { values, errors, status, statusMessage, preload, submit } = useContactForm()
const form = useTemplateRef<HTMLFormElement>('form')

const resumeHref = publicPath(site.resume.path)
const github = profile('github')
const linkedin = profile('linkedin')

const rows: SpecRow[] = [
  { label: 'LinkedIn', slot: 'linkedin' },
  { label: 'GitHub', slot: 'github' },
  { label: 'Phone', slot: 'phone' },
  { label: 'Location', slot: 'location' },
  { label: 'Résumé', slot: 'resume' },
]

const fields: { id: ContactField; label: string; type: 'text' | 'email' | 'textarea'; autocomplete: string }[] = [
  { id: 'name', label: 'Name', type: 'text', autocomplete: 'name' },
  { id: 'email', label: 'Email', type: 'email', autocomplete: 'email' },
  { id: 'message', label: 'Message', type: 'textarea', autocomplete: 'off' },
]

let preloaded = false
function onFirstFocus() {
  if (preloaded) return
  preloaded = true
  preload().catch(() => {
    // Handled at submit time: the form falls back to the visitor's mail app.
  })
}

async function onSubmit() {
  const ok = await submit()
  if (!ok) {
    await nextTick()
    form.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }
}
</script>

<template>
  <PageSection id="contact" title="Contact" lede="Email is the quickest way to reach me. The form below sends to the same inbox.">
    <div class="grid gap-x-(--gutter) gap-y-16 lg:grid-cols-10">
      <div class="flex flex-wrap items-center gap-x-5 gap-y-3 lg:col-span-10">
        <a
          :href="`mailto:${site.email}`"
          class="link-draw text-heading [overflow-wrap:anywhere] md:text-section"
        >{{ site.email }}</a>
        <CopyButton :text="site.email" label="Copy email address" />
      </div>

      <div class="lg:col-span-4">
        <SpecTable :rows="rows">
          <template #linkedin><ArrowLink :href="linkedin.href" external>/in/{{ linkedin.handle }}</ArrowLink></template>
          <template #github><ArrowLink :href="github.href" external>{{ github.handle }}</ArrowLink></template>
          <template #phone><a :href="site.phone.href" class="link-draw">{{ site.phone.display }}</a></template>
          <template #location>
            {{ site.location.area }}, {{ site.location.city }}, {{ site.location.region }}
            <span class="meta block text-muted"><LocalTime /> · {{ site.utcOffsetLabel }}</span>
          </template>
          <template #resume><ArrowLink :href="resumeHref" download>{{ site.resume.detail }}</ArrowLink></template>
        </SpecTable>
      </div>

      <form
        ref="form"
        class="grid content-start gap-8 lg:col-start-6 lg:col-span-5"
        novalidate
        aria-labelledby="contact-form-title"
        @focusin="onFirstFocus"
        @submit.prevent="onSubmit"
      >
        <h3 id="contact-form-title" class="rail-label">Send a message</h3>

        <div v-for="field in fields" :key="field.id" class="grid gap-2">
          <label :for="`cf-${field.id}`" class="text-small text-muted">{{ field.label }}</label>
          <textarea
            v-if="field.type === 'textarea'"
            :id="`cf-${field.id}`"
            v-model="values[field.id]"
            :name="field.id"
            rows="5"
            required
            :aria-invalid="errors[field.id] ? 'true' : undefined"
            :aria-describedby="errors[field.id] ? `cf-${field.id}-error` : undefined"
            class="field resize-y"
          />
          <input
            v-else
            :id="`cf-${field.id}`"
            v-model="values[field.id]"
            :name="field.id"
            :type="field.type"
            :autocomplete="field.autocomplete"
            required
            :aria-invalid="errors[field.id] ? 'true' : undefined"
            :aria-describedby="errors[field.id] ? `cf-${field.id}-error` : undefined"
            class="field"
          >
          <p v-if="errors[field.id]" :id="`cf-${field.id}-error`" class="meta text-danger">{{ errors[field.id] }}</p>
        </div>

        <!-- Honeypot: hidden from people and assistive tech; bots fill it in. -->
        <div class="sr-only" aria-hidden="true">
          <label for="cf-company">Company</label>
          <input id="cf-company" v-model="values.company" type="text" name="company" tabindex="-1" autocomplete="off" >
        </div>

        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            :disabled="status === 'sending'"
            class="inline-flex items-center gap-2 rounded-sm bg-accent px-5 py-3 text-small font-medium text-accent-contrast transition-opacity duration-(--dur-fast) hover:opacity-90 disabled:opacity-60"
          >
            Send message
            <Icon name="arrow-right" />
          </button>
          <p role="status" aria-live="polite" class="meta" :class="status === 'invalid' ? 'text-danger' : 'text-muted'">
            {{ statusMessage }}
          </p>
        </div>
      </form>
    </div>
  </PageSection>
</template>

<style scoped>
.field {
  width: 100%;
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--line-strong);
  border-radius: 0;
  padding: 0.5rem 0;
  font-size: var(--text-body);
  color: var(--fg);
  transition: border-color var(--dur-fast) var(--ease-standard);
}

.field:hover {
  border-bottom-color: var(--fg-muted);
}

.field:focus-visible {
  outline: none;
  border-bottom-color: var(--accent);
  box-shadow: 0 1px 0 0 var(--accent);
}

.field[aria-invalid='true'] {
  border-bottom-color: var(--danger);
}
</style>
