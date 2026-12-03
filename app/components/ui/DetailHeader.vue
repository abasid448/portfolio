<script setup lang="ts">
import { homeSection, type SectionId } from '~/data/navigation'

/**
 * The opening of a detail page (case study, Lab entry, note): the rail label naming the
 * section it belongs to, a link back, and the title block.
 */
const props = defineProps<{
  section: SectionId
  crumb: string
  title: string
  lede?: string
}>()

const parent = homeSection(props.section)
</script>

<template>
  <header class="page-container page-grid gap-y-8 pt-12 pb-16 md:pt-16 md:pb-20">
    <p class="rail-label col-span-full lg:col-span-2">
      <NuxtLink :to="{ path: '/', hash: `#${parent.id}` }" class="link-draw">{{ parent.number }} — {{ parent.label }}</NuxtLink>
      <span aria-hidden="true"> / </span>{{ crumb }}
    </p>
    <div class="col-span-full lg:col-start-3 lg:col-end-12">
      <h1 class="text-title">{{ title }}</h1>
      <p v-if="lede" class="measure mt-6 text-lead text-muted">{{ lede }}</p>
      <slot />
    </div>
  </header>
</template>
