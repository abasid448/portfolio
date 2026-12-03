<script setup lang="ts">
import type { GraphEdge, GraphLayout, GraphNode, SampleGraph } from '~/types/content'
import { describeNode, EDGE_DASH, edgeKey, isUnresolvedTarget, type GraphHighlight } from '~/utils/graph'

/**
 * One layout of the dependency graph, drawn in SVG. Stateless: DependencyGraph owns the
 * selection and passes it in; this component reports clicks, focus, hover and keys back.
 *
 * Kept as its own component, with <svg> as the root, on purpose. A component's root is
 * always rendered as its own block, so the SVG namespace is set correctly on every update,
 * whatever the parent does. (An <svg> placed directly under a `v-for` over a constant list
 * is compiled into a stable fragment, which drops its block and gets its children patched
 * as HTML: tests/e2e/graph.spec.ts covers this.)
 */
const props = defineProps<{
  graph: SampleGraph
  layout: GraphLayout
  highlight: GraphHighlight | null
  focusId: string | null
  selectedId: string | null
  focusIndex: number
}>()

const emit = defineEmits<{
  select: [id: string, index: number]
  hover: [id: string | null]
  clear: []
}>()

// Cell sizes in SVG user units. `insetX` is the gap between a node and its cell edge; the
// narrow layout keeps it tight so the longest path label still fits with padding
// (tests/e2e/graph.spec.ts checks every label against its box).
const GRID: Record<GraphLayout, { cellW: number; cellH: number; cols: number; rows: number; insetX: number }> = {
  wide: { cellW: 200, cellH: 84, cols: 4, rows: 3, insetX: 16 },
  narrow: { cellW: 188, cellH: 80, cols: 2, rows: 4, insetX: 8 },
}
const NODE_H = 34
const ARROW_GAP = 5
const LABEL_INSET_X = 12
const LABEL_BASELINE = 21.5
const EDGE_LABEL_OFFSET_Y = 6
const MARKER_STATES = ['idle', 'related', 'dim'] as const

const uid = useId()
const svg = useTemplateRef<SVGSVGElement>('svg')
const grid = computed(() => GRID[props.layout])
const nodeById = computed(() => new Map(props.graph.nodes.map((n) => [n.id, n])))

function box(node: GraphNode) {
  const { cellW, cellH, insetX } = grid.value
  const pos = node[props.layout]
  return {
    x: pos.col * cellW + insetX,
    y: pos.row * cellH + (cellH - NODE_H) / 2,
    w: cellW - insetX * 2,
    h: NODE_H,
  }
}

const edges = computed(() =>
  props.graph.edges.flatMap((edge) => {
    const from = nodeById.value.get(edge.from)
    const to = nodeById.value.get(edge.to)
    if (!from || !to) return []
    const a = box(from)
    const b = box(to)
    const rightwards = to[props.layout].col > from[props.layout].col
    // Rightwards edges leave the right side and arrive at the left; others go top to bottom.
    const p0 = rightwards ? { x: a.x + a.w, y: a.y + a.h / 2 } : { x: a.x + a.w / 2, y: a.y + a.h }
    const p3 = rightwards ? { x: b.x - ARROW_GAP, y: b.y + b.h / 2 } : { x: b.x + b.w / 2, y: b.y - ARROW_GAP }
    const p1 = rightwards ? { x: (p0.x + p3.x) / 2, y: p0.y } : { x: p0.x, y: (p0.y + p3.y) / 2 }
    const p2 = rightwards ? { x: (p0.x + p3.x) / 2, y: p3.y } : { x: p3.x, y: (p0.y + p3.y) / 2 }
    return [
      {
        edge,
        key: edgeKey(edge),
        d: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
        // Point on the curve at t = 0.5, where an edge label sits.
        mid: { x: (p0.x + 3 * p1.x + 3 * p2.x + p3.x) / 8, y: (p0.y + 3 * p1.y + 3 * p2.y + p3.y) / 8 },
      },
    ]
  }),
)

function edgeState(edge: GraphEdge) {
  if (!props.highlight) return 'idle'
  return props.highlight.edges.has(edgeKey(edge)) ? 'related' : 'dim'
}

function nodeState(id: string) {
  if (!props.highlight) return 'idle'
  if (id === props.focusId) return 'focus'
  return props.highlight.nodes.has(id) ? 'related' : 'dim'
}

function onKeydown(event: KeyboardEvent, index: number) {
  if (event.key === 'Escape') {
    emit('clear')
    return
  }
  const last = props.graph.nodes.length - 1
  const moves: Record<string, number> = {
    ArrowRight: Math.min(index + 1, last),
    ArrowDown: Math.min(index + 1, last),
    ArrowLeft: Math.max(index - 1, 0),
    ArrowUp: Math.max(index - 1, 0),
    Home: 0,
    End: last,
  }
  const next = moves[event.key]
  if (next === undefined) return
  event.preventDefault()
  // Focusing a node selects it (see @focus below).
  svg.value?.querySelectorAll<SVGGElement>('[data-node]')[next]?.focus()
}
</script>

<template>
  <svg
    ref="svg"
    :viewBox="`0 0 ${grid.cols * grid.cellW} ${grid.rows * grid.cellH}`"
    role="group"
    :aria-label="`Sample dependency graph of ${graph.name}, ${graph.nodes.length} files`"
    class="graph w-full font-mono"
  >
    <defs>
      <marker
        v-for="state in MARKER_STATES"
        :id="`${uid}-arrow-${state}`"
        :key="state"
        viewBox="0 0 8 8"
        refX="7"
        refY="4"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0 L8 4 L0 8 Z" :class="`arrow arrow-${state}`" />
      </marker>
    </defs>

    <g v-for="item in edges" :key="item.key" :class="`edge edge-${edgeState(item.edge)}`">
      <path
        :d="item.d"
        fill="none"
        :stroke-dasharray="EDGE_DASH[item.edge.confidence]"
        :marker-end="`url(#${uid}-arrow-${edgeState(item.edge)})`"
      />
      <text
        v-if="layout === 'wide' && item.edge.confidence === 'inferred'"
        :x="item.mid.x"
        :y="item.mid.y - EDGE_LABEL_OFFSET_Y"
        text-anchor="middle"
        class="edge-label"
      >
        {{ item.edge.confidence }}
      </text>
    </g>

    <g
      v-for="(node, index) in graph.nodes"
      :key="node.id"
      data-node
      role="button"
      :tabindex="index === focusIndex ? 0 : -1"
      :aria-pressed="selectedId === node.id"
      :aria-label="describeNode(graph, node.id)"
      :class="['node', `node-${nodeState(node.id)}`, isUnresolvedTarget(graph, node.id) && 'node-ghost']"
      @click="emit('select', node.id, index)"
      @focus="emit('select', node.id, index)"
      @pointerenter="emit('hover', node.id)"
      @pointerleave="emit('hover', null)"
      @keydown="onKeydown($event, index)"
    >
      <rect :x="box(node).x" :y="box(node).y" :width="box(node).w" :height="box(node).h" />
      <text :x="box(node).x + LABEL_INSET_X" :y="box(node).y + LABEL_BASELINE">{{ node.label }}</text>
    </g>
  </svg>
</template>

<style scoped>
.graph {
  font-size: 12px;
}

.edge path {
  stroke: var(--fg-muted);
  stroke-width: 1.25;
  stroke-linecap: round;
  transition: stroke var(--dur-base) var(--ease-standard), opacity var(--dur-base) var(--ease-standard);
}

.edge-related path {
  stroke: var(--accent);
  stroke-width: 1.5;
}

.edge-dim {
  opacity: 0.22;
}

.edge-label {
  fill: var(--fg-muted);
  font-size: 11px;
}

.arrow {
  fill: var(--fg-muted);
}

.arrow-related {
  fill: var(--accent);
}

.node {
  cursor: pointer;
  outline: none;
  transition: opacity var(--dur-base) var(--ease-standard);
}

.node rect {
  fill: var(--bg);
  stroke: var(--line-strong);
  stroke-width: 1;
  transition: stroke var(--dur-fast) var(--ease-standard);
}

.node text {
  fill: var(--fg);
}

.node-ghost rect {
  fill: transparent;
  stroke-dasharray: 3 3;
}

.node-ghost text {
  fill: var(--fg-muted);
}

.node-focus rect,
.node:focus-visible rect {
  stroke: var(--accent);
  stroke-width: 2;
}

.node-related rect {
  stroke: var(--accent);
}

.node-dim {
  opacity: 0.3;
}
</style>
