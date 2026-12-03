<script setup lang="ts">
/** How long "Copied" stays before the button reads "Copy" again. */
const COPIED_RESET_MS = 2000

const props = defineProps<{ text: string; label: string }>()

const { polite: announce } = useAnnouncer()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    announce('Copied to the clipboard.')
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), COPIED_RESET_MS)
  } catch {
    announce('Couldn’t copy. Select the text instead.')
  }
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button
    type="button"
    class="meta hit-area rounded-sm border border-line px-2.5 py-1.5 text-muted transition-colors duration-(--dur-fast) hover:border-line-strong hover:text-fg"
    :aria-label="label"
    @click="copy"
  >
    {{ copied ? 'Copied' : 'Copy' }}
  </button>
</template>
