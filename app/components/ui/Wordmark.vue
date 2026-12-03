<script setup lang="ts">
import { site } from '~/data/site'
</script>

<!-- "Abdul Basid." The brass full stop is the brand mark; see the spec, §2.6. -->
<template>
  <NuxtLink to="/" class="text-body font-semibold tracking-tight whitespace-nowrap" :aria-label="`${site.name}, home`">
    {{ site.name }}<span class="text-accent">.</span>
  </NuxtLink>
</template>
