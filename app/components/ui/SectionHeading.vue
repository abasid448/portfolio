<script setup lang="ts">
defineProps<{
  number: string
  label: string
  title: string
  description?: string
}>()
</script>

<template>
  <div class="max-w-[640px] mb-[60px]">
    <span class="reveal inline-flex items-center gap-2.5 font-display text-[0.78rem] tracking-[0.24em] uppercase text-gold mb-4">
      <span class="w-7 h-px bg-gold opacity-70" />
      <span class="text-faint tracking-[0.1em]">{{ number }}</span> {{ label }}
    </span>
    <h2 data-delay="1" class="reveal font-display text-[clamp(1.95rem,4vw,3rem)] leading-[1.08] font-bold tracking-[-0.02em]">
      {{ title }}
    </h2>
    <p v-if="description" data-delay="2" class="reveal text-muted mt-4 text-[1.02rem]">
      {{ description }}
    </p>
  </div>
</template>
