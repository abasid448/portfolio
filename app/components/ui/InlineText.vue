<script setup lang="ts">
/** Plain text where `backticked` spans render as code. No HTML is ever interpreted. */
const props = defineProps<{ text: string }>()

const parts = computed(() => props.text.split('`').map((value, i) => ({ value, code: i % 2 === 1 })))
</script>

<template>
  <template v-for="(part, i) in parts" :key="i">
    <code v-if="part.code">{{ part.value }}</code>
    <template v-else>{{ part.value }}</template>
  </template>
</template>
