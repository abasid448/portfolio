<script setup lang="ts">
import { homeSection, type SectionId } from '~/data/navigation'

/**
 * A numbered home-page section: the index rail in columns 1–2 ("02 — Work"), the
 * heading and content from column 3. The rail stays in view while the section scrolls.
 */
const props = defineProps<{
  id: SectionId
  title: string
  lede?: string
}>()

const section = homeSection(props.id)
</script>

<template>
  <section :id="id" :aria-labelledby="`${id}-title`" class="border-t border-line">
    <div class="page-container page-grid section-space gap-y-8">
      <p class="rail-label col-span-full lg:col-span-2 lg:rail-sticky" aria-hidden="true" data-reveal>
        {{ section.number }} — {{ section.label }}
      </p>
      <div class="col-span-full lg:col-start-3 lg:col-end-13">
        <header class="mb-12 md:mb-16">
          <h2 :id="`${id}-title`" class="text-section">{{ title }}</h2>
          <p v-if="lede" class="measure mt-5 text-lead text-muted">{{ lede }}</p>
        </header>
        <slot />
      </div>
    </div>
  </section>
</template>
