<script setup lang="ts">
withDefaults(defineProps<{ showLabel?: boolean }>(), { showLabel: false })

const { theme, sync, toggle } = useTheme()
onMounted(sync)

const label = computed(() => {
  if (!theme.value) return 'Switch theme'
  return theme.value === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
})
</script>

<!-- The half-filled disc is the same mark as the "ongoing" status: it turns over with the theme. -->
<template>
  <button
    type="button"
    class="hit-area inline-flex items-center gap-3 text-muted transition-colors duration-(--dur-fast) hover:text-fg"
    :aria-label="showLabel ? undefined : label"
    @click="toggle"
  >
    <svg
      viewBox="0 0 16 16"
      class="icon transition-transform duration-(--dur-base)"
      :class="theme === 'light' && 'rotate-180'"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5Z" fill="currentColor" />
    </svg>
    <span v-if="showLabel">{{ label }}</span>
  </button>
</template>
