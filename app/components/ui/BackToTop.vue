<script setup lang="ts">
defineProps<{ show: boolean }>()

function scrollToTop() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
}
</script>

<template>
  <button
    class="fixed bottom-[26px] right-[26px] w-12 h-12 rounded-full grid place-items-center text-[1.3rem] z-[800] transition-all duration-300"
    :class="show ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none translate-y-3'"
    style="background: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%); color: #16130c"
    aria-label="Back to top"
    @click="scrollToTop"
  >
    <svg width="20" height="20"><use href="#i-arrow-up" /></svg>
  </button>
</template>
