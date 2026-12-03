<script setup lang="ts">
import type { ProjectStatus } from '~/types/content'

/**
 * Project status as a shape plus a word, never colour alone:
 * ● production · ◐ ongoing · ■ completed · ○ experimental.
 */
defineProps<{ status: ProjectStatus }>()

const labels: Record<ProjectStatus, string> = {
  production: 'production',
  ongoing: 'ongoing',
  completed: 'completed',
  experimental: 'experimental',
}
</script>

<template>
  <span class="meta inline-flex items-center gap-2 whitespace-nowrap">
    <svg viewBox="0 0 10 10" class="size-2.5 flex-none text-accent" aria-hidden="true" focusable="false">
      <circle v-if="status === 'production'" cx="5" cy="5" r="4.25" fill="currentColor" />
      <g v-else-if="status === 'ongoing'">
        <circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" stroke-width="1.25" />
        <path d="M5 1a4 4 0 0 1 0 8Z" fill="currentColor" />
      </g>
      <rect v-else-if="status === 'completed'" x="1" y="1" width="8" height="8" fill="currentColor" />
      <circle v-else cx="5" cy="5" r="4" fill="none" stroke="currentColor" stroke-width="1.25" />
    </svg>
    <span>{{ labels[status] }}</span>
  </span>
</template>
