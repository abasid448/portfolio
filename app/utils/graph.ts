import type { EdgeConfidence, GraphEdge, SampleGraph } from '~/types/content'

/** Which files to emphasise: the focused file, everything it reaches and everything that reaches it. */
export interface GraphHighlight {
  nodes: ReadonlySet<string>
  edges: ReadonlySet<string>
}

/** Stroke dash pattern per relationship; confirmed edges are solid. */
export const EDGE_DASH: Readonly<Record<EdgeConfidence, string | undefined>> = {
  confirmed: undefined,
  inferred: '5 4',
  unresolved: '1.5 4',
}

export function edgeKey(edge: GraphEdge): string {
  return `${edge.from}->${edge.to}`
}

/** Every node reachable from `start`, following edges forwards ("down") or backwards ("up"). */
export function reachable(edges: readonly GraphEdge[], start: string, direction: 'up' | 'down'): Set<string> {
  const seen = new Set<string>()
  const stack = [start]
  while (stack.length) {
    const current = stack.pop()!
    for (const edge of edges) {
      const [from, to] = direction === 'down' ? [edge.from, edge.to] : [edge.to, edge.from]
      if (from === current && !seen.has(to)) {
        seen.add(to)
        stack.push(to)
      }
    }
  }
  return seen
}

/** The upstream and downstream neighbourhood of `id`, with only the edges on those paths. */
export function highlightFor(graph: SampleGraph, id: string): GraphHighlight {
  const up = reachable(graph.edges, id, 'up')
  const down = reachable(graph.edges, id, 'down')
  const edges = graph.edges
    .filter(
      (e) => ((e.to === id || up.has(e.to)) && up.has(e.from)) || ((e.from === id || down.has(e.from)) && down.has(e.to)),
    )
    .map(edgeKey)
  return { nodes: new Set([id, ...up, ...down]), edges: new Set(edges) }
}

/** True for a placeholder node standing in for a call the analyzer couldn't resolve. */
export function isUnresolvedTarget(graph: SampleGraph, id: string): boolean {
  return graph.edges.some((e) => e.to === id && e.confidence === 'unresolved')
}

/** One-line description of a node, used for its accessible name and the live summary. */
export function describeNode(graph: SampleGraph, id: string): string {
  const label = (nodeId: string) => graph.nodes.find((n) => n.id === nodeId)?.label
  const name = label(id)
  if (!name) return ''

  if (isUnresolvedTarget(graph, id)) {
    const edge = graph.edges.find((e) => e.to === id)
    return `${name}: unresolved call from ${label(edge?.from ?? '') ?? 'unknown'}, ${edge?.note ?? ''}`
  }

  const out = graph.edges.filter((e) => e.from === id)
  const into = graph.edges.filter((e) => e.to === id)
  const qualifiers = (['inferred', 'unresolved'] as const)
    .map((c) => [c, out.filter((e) => e.confidence === c).length] as const)
    .filter(([, count]) => count > 0)
    .map(([c, count]) => `${count} ${c}`)
  const deps = `depends on ${out.length}${qualifiers.length ? ` (${qualifiers.join(', ')})` : ''}`
  return `${name}: ${deps}, used by ${into.length}.`
}
