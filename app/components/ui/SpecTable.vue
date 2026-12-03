<script setup lang="ts">
import type { SpecRow } from '~/types/ui'

/** Label/value pairs set as a spec sheet. A row with `slot` renders that named slot as its value. */
defineProps<{ rows: readonly SpecRow[] }>()
</script>

<template>
  <dl class="border-t border-line">
    <div
      v-for="row in rows"
      :key="row.label"
      class="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 border-b border-line py-3 md:grid-cols-[8rem_minmax(0,1fr)]"
    >
      <dt class="meta pt-0.5 text-muted">{{ row.label }}</dt>
      <dd class="text-small">
        <slot v-if="row.slot" :name="row.slot" />
        <template v-else>{{ row.value }}</template>
      </dd>
    </div>
  </dl>
</template>
