<script setup lang="ts">
import type { GraphLayout, SampleGraph } from '~/types/content'
import { describeNode, EDGE_DASH, edgeKey, highlightFor } from '~/utils/graph'

/**
 * An interactive dependency graph. Selecting a file (click, tap or keyboard) highlights
 * everything it depends on and everything that depends on it; hovering previews the same.
 * Two layouts render from the same data, and a container query shows the one that fits,
 * so layout needs no JavaScript. This component owns the selection; GraphCanvas draws.
 */
const props = defineProps<{ graph: SampleGraph }>()

const layouts: readonly GraphLayout[] = ['wide', 'narrow']
const visibility: Record<GraphLayout, string> = {
  wide: 'hidden @2xl:block',
  narrow: 'block @2xl:hidden',
}

const selected = ref<string | null>(null)
const hovered = ref<string | null>(null)
const focusIndex = ref(0)

const focusId = computed(() => hovered.value ?? selected.value)
const highlight = computed(() => (focusId.value ? highlightFor(props.graph, focusId.value) : null))
const summary = computed(() =>
  focusId.value
    ? describeNode(props.graph, focusId.value)
    : 'Select a file to see what it depends on and what depends on it.',
)
const labelById = computed(() => new Map(props.graph.nodes.map((n) => [n.id, n.label])))

function select(id: string, index: number) {
  selected.value = id
  focusIndex.value = index
}
</script>

<template>
  <div class="@container">
    <GraphCanvas
      v-for="layout in layouts"
      :key="layout"
      :class="visibility[layout]"
      :graph="graph"
      :layout="layout"
      :highlight="highlight"
      :focus-id="focusId"
      :selected-id="selected"
      :focus-index="focusIndex"
      @select="select"
      @hover="hovered = $event"
      @clear="selected = null"
    />

    <p class="meta mt-4 min-h-[2.8em] text-muted" aria-live="polite">{{ summary }}</p>

    <div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
      <span v-for="(pattern, confidence) in EDGE_DASH" :key="confidence" class="meta inline-flex items-center gap-2 text-muted">
        <svg width="28" height="8" aria-hidden="true" class="graph-legend">
          <line x1="0" y1="4" x2="28" y2="4" :stroke-dasharray="pattern" />
        </svg>
        {{ confidence }}
      </span>
    </div>

    <details class="mt-5">
      <summary class="meta inline-flex items-center gap-2 text-muted hover:text-fg">
        <Icon name="plus" class="transition-transform duration-(--dur-base) [details[open]_&]:rotate-45" />
        Show as a table
      </summary>
      <div class="mt-4 overflow-x-auto">
        <table class="w-full text-left text-small">
          <thead class="meta text-muted">
            <tr class="border-b border-line">
              <th scope="col" class="py-2 pr-4 font-normal">From</th>
              <th scope="col" class="py-2 pr-4 font-normal">To</th>
              <th scope="col" class="py-2 pr-4 font-normal">Relationship</th>
              <th scope="col" class="py-2 font-normal">Note</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="edge in graph.edges" :key="edgeKey(edge)" class="border-b border-line">
              <td class="py-2 pr-4 font-mono">{{ labelById.get(edge.from) }}</td>
              <td class="py-2 pr-4 font-mono">{{ labelById.get(edge.to) }}</td>
              <td class="py-2 pr-4">{{ edge.confidence }}</td>
              <td class="py-2 text-muted">{{ edge.note ?? '' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </div>
</template>

<style scoped>
.graph-legend line {
  stroke: var(--fg-muted);
  stroke-width: 1.5;
  stroke-linecap: round;
}
</style>
