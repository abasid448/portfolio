/** How far along a project is. Rendered as a shape plus a label (see StatusMark). */
export type ProjectStatus = 'production' | 'ongoing' | 'completed' | 'experimental'

export type ProjectKind = 'android' | 'web' | 'cross-platform' | 'backend'

export interface ExternalLink {
  label: string
  href: string
}

export interface Project {
  slug: string
  title: string
  /** Internal or repository name shown next to the title, e.g. "mumu-apis". */
  alias?: string
  kind: ProjectKind
  /** Short category line, e.g. "Android · Native". */
  category: string
  /** Who the work was for: "Deelo" or "Personal". */
  context: string
  /** Omitted when no published source states it. */
  status?: ProjectStatus
  involvement: string
  summary: string
  description: string
  stack: readonly string[]
  links?: readonly ExternalLink[]
  featured?: boolean
}

/** The ten case-study sections from the brief, in reading order. */
export const caseSectionOrder = [
  'overview',
  'problem',
  'role',
  'architecture',
  'technology',
  'implementation',
  'challenges',
  'tradeoffs',
  'outcomes',
  'lessons',
] as const

export type CaseSectionId = (typeof caseSectionOrder)[number]

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'list'; items: readonly string[]; ordered?: boolean }
  | { type: 'code'; lang: string; code: string; caption?: string }
  | { type: 'quote'; text: string; cite?: string }

export interface CaseStudy {
  projectSlug: string
  /** Drafts render in development only and are never generated. */
  draft: boolean
  sections: Partial<Record<CaseSectionId, readonly Block[]>>
}

export interface Note {
  slug: string
  title: string
  summary: string
  /** ISO date, YYYY-MM-DD. */
  published: string
  updated?: string
  tags: readonly string[]
  draft: boolean
  related?: { label: string; to: string }
  /** Where the facts in this note come from, shown at the end. */
  source?: string
  blocks: readonly Block[]
}

/** Year and month, YYYY-MM. */
export type YearMonth = `${number}-${number}`

export interface TimelineEntry {
  start: YearMonth
  /** Omitted while ongoing. */
  end?: YearMonth
  title: string
  org: string
  kind: 'work' | 'education'
  points: readonly string[]
}

export interface SkillGroup {
  id: string
  label: string
  /** An honest qualifier: how the group is used, not how good I am at it. */
  qualifier: string
  items: readonly string[]
}

export type EdgeConfidence = 'confirmed' | 'inferred' | 'unresolved'

/** The two graph layouts: wide (4 × 3 cells) and narrow (2 × 4), chosen by container width. */
export type GraphLayout = 'wide' | 'narrow'

export interface GraphNode {
  id: string
  label: string
  /** Grid position for the wide layout (columns × rows). */
  wide: { col: number; row: number }
  /** Grid position for the narrow layout. */
  narrow: { col: number; row: number }
}

export interface GraphEdge {
  from: string
  to: string
  confidence: EdgeConfidence
  /** Shown for unresolved edges: the callee text the analyzer could not follow. */
  note?: string
}

export interface SampleGraph {
  name: string
  nodes: readonly GraphNode[]
  edges: readonly GraphEdge[]
}

export interface TraceSpan {
  id: string
  name: string
  kind: 'server' | 'internal' | 'client' | 'db'
  /** Milliseconds from the start of the trace. */
  start: number
  end: number
  depth: number
  /** True for time between spans that a static analysis would infer, not observe. */
  inferred?: boolean
}

export interface SampleTrace {
  name: string
  total: number
  spans: readonly TraceSpan[]
}
