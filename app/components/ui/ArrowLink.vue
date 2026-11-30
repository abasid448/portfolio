<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '~/types/ui'

/**
 * A text link with a directional arrow: → internal, ↗ external (new tab), ↓ download.
 * The arrow nudges in its own direction on hover.
 */
const props = defineProps<{
  to?: RouteLocationRaw
  href?: string
  external?: boolean
  download?: boolean
}>()

const icon = computed<IconName>(() => (props.download ? 'arrow-down' : props.external ? 'arrow-up-right' : 'arrow-right'))
const nudge = computed(() =>
  props.download ? 'group-hover:translate-y-0.5' : props.external ? 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5' : 'group-hover:translate-x-0.5',
)
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="group inline-flex items-center gap-2">
    <span class="link-draw"><slot /></span>
    <Icon :name="icon" :class="['text-accent transition-transform duration-(--dur-fast)', nudge]" />
  </NuxtLink>
  <a
    v-else
    :href="href"
    :download="download || undefined"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    class="group inline-flex items-center gap-2"
  >
    <span class="link-draw"><slot /></span>
    <Icon :name="icon" :class="['text-accent transition-transform duration-(--dur-fast)', nudge]" />
    <span v-if="external" class="sr-only">(opens in a new tab)</span>
  </a>
</template>
