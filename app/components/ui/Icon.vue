<script setup lang="ts">
import type { IconName } from '~/types/ui'

defineProps<{ name: IconName }>()
</script>

<template>
  <svg class="icon" aria-hidden="true" focusable="false"><use :href="`#i-${name}`" /></svg>
</template>
