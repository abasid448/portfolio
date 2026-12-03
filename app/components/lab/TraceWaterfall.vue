<script setup lang="ts">
import type { SampleTrace, TraceSpan } from '~/types/content'

/**
 * A request waterfall: one row per span, bars positioned by start and duration.
 * Dashed bars are code between observed spans, inferred statically rather than measured.
 */
const props = defineProps<{ trace: SampleTrace }>()

const TICK_STEP_MS = 50

const ticks = computed(() => {
  const values: number[] = []
  for (let t = 0; t < props.trace.total; t += TICK_STEP_MS) values.push(t)
  return values
})

const percent = (ms: number) => `${(ms / props.trace.total) * 100}%`

const kindLabel: Record<TraceSpan['kind'], string> = {
  server: 'server',
  internal: 'internal',
  client: 'outgoing',
  db: 'database',
}
</script>

<template>
  <div>
    <div class="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)] gap-x-4 border-b border-line pb-2 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
      <span class="meta truncate text-muted">{{ trace.name }}</span>
      <div class="meta relative h-4 text-muted" aria-hidden="true">
        <span v-for="tick in ticks" :key="tick" class="absolute" :style="{ left: percent(tick) }">{{ tick }}</span>
        <span class="absolute right-0 bg-bg pl-1">{{ trace.total }} ms</span>
      </div>
    </div>

    <ol class="divide-y divide-line">
      <li
        v-for="(span, i) in trace.spans"
        :key="span.id"
        class="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)] items-center gap-x-4 py-2.5 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]"
      >
        <span class="min-w-0" :style="{ paddingInlineStart: `${span.depth * 0.75}rem` }">
          <span class="block truncate text-small" :title="span.name">{{ span.name }}</span>
          <span class="meta text-muted">
            {{ kindLabel[span.kind] }} · {{ span.end - span.start }} ms<template v-if="span.inferred"> · inferred</template>
          </span>
        </span>
        <span class="relative block h-4" aria-hidden="true">
          <span
            class="trace-bar absolute inset-y-0"
            :class="span.inferred ? 'border border-dashed border-muted' : span.depth === 0 ? 'bg-line-strong' : 'bg-muted'"
            :style="{ left: percent(span.start), width: percent(span.end - span.start), '--i': i }"
          />
        </span>
      </li>
    </ol>
  </div>
</template>
