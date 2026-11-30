<script setup lang="ts">
import { site } from '~/data/site'

const time = useLocalTime(site.timeZone)
</script>

<!--
  Before mount the slot holds an invisible placeholder of the same width, so the clock
  appearing doesn't shift anything. Without JavaScript the zone label still reads correctly.
-->
<template>
  <span class="whitespace-nowrap">
    <span v-if="time" class="tabular-nums">{{ time }}</span>
    <span v-else class="invisible tabular-nums" aria-hidden="true">00:00</span>
    {{ site.timeZoneLabel }}
  </span>
</template>
