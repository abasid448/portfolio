import type { ProjectStatus } from '~/types/content'

export interface LabScreenshot {
  src: string
  width: number
  height: number
  alt: string
  caption: string
}

export interface Decision {
  id: string
  title: string
  /** Accepted decisions whose implementation hasn't started are marked planned. */
  planned?: boolean
}

export interface LabProject {
  slug: string
  title: string
  tagline: string
  status: ProjectStatus
  stage: string
  visibility: string
  summary: string
  problem: string
  worksToday: readonly string[]
  inProgress: readonly string[]
  planned: readonly string[]
  principles: readonly { title: string; text: string }[]
  packages: readonly { name: string; role: string }[]
  dependencyRules: readonly string[]
  stack: readonly { label: string; items: readonly string[] }[]
  decisions: readonly Decision[]
  screenshots: readonly LabScreenshot[]
}

/**
 * Exeglyph, as it stands. Every statement is taken from the Exeglyph repository's README,
 * CLAUDE.md ("records only what exists today"), architecture plan and ADRs.
 * Update this file when Exeglyph ships a phase.
 *
 * "Works today", the architecture and the decisions follow Exeglyph's main branch. Work that is
 * built on a branch but not merged is listed as in progress. Last checked on 2026-12-08 against
 * main at 0d6c163 and feat/premium-ui-redesign at 57a555b. The screenshots show Exeglyph
 * indexing its own repository, never another codebase.
 */
export const exeglyph: LabProject = {
  slug: 'exeglyph',
  title: 'Exeglyph',
  tagline: 'Codebase intelligence and runtime visualizer',
  status: 'ongoing',
  stage: 'Early development',
  visibility: 'Not public yet',
  summary:
    'A local-first developer tool that indexes a repository on your machine and shows how it is put together: its files, the imports between them, and a 3D map of both. Runtime tracing and business flows come next, built in phases.',
  problem:
    'Onboarding to an unfamiliar backend, or debugging one, means rebuilding its structure in your head: modules, dependencies, endpoints, and what actually ran for a request. Exeglyph is meant to show that directly, and to say plainly what it cannot know.',
  worksToday: [
    'Import a local folder, read-only. Repository code is never executed, git included.',
    'Index statistics: files, lines, languages, and the frameworks package.json declares.',
    'A file tree and a read-only source viewer.',
    'A file-level import graph: what each file imports and exports, and import cycles.',
    'The Code Universe: the repository as a 3D constellation, with four views: structure, module dependencies, file dependencies and external packages.',
    'Command palette (⌘K) and find-file (⌘P).',
  ],
  inProgress: [
    'Live Flow: the requests a locally started app serves, recorded through a local OpenTelemetry collector, shown as a waterfall and mapped back to source lines.',
    'Replay on one shared clock, with the request drawn over the Code Universe.',
    'Business flows read from source: GraphQL operations, the rules that guard them and the status lifecycles they move.',
    'Learning Mode: a recorded request explained at three levels, every sentence linked to a source line or a recorded step. No AI.',
  ],
  planned: [
    'Symbol and call analysis on the TypeScript 6 Compiler API.',
    '2D architecture graphs: modules, files, and endpoint → handler → service → model.',
    'An API explorer for Fastify routes and Mercurius GraphQL operations.',
  ],
  principles: [
    {
      title: 'Local-first',
      text: 'Everything runs on your machine. The server listens on loopback only, and the app makes no requests beyond it.',
    },
    {
      title: 'Read-only',
      text: 'Imported repositories are read, never modified or executed. Secrets such as .env files and private keys are skipped and never read.',
    },
    {
      title: 'Honest about uncertainty',
      text: 'Every relationship is labelled confirmed, inferred or unresolved. Where static analysis cannot follow a call, Exeglyph reports it instead of guessing.',
    },
  ],
  packages: [
    { name: 'packages/contracts', role: 'Zod schemas shared by server and web: DTOs, events, error shape.' },
    { name: 'packages/indexer', role: 'The SafeFs jail, walking, ignore and sensitive-file rules, hashing, git metadata.' },
    { name: 'packages/analyzer-ts', role: 'Import and export extraction and module resolution. Pure, no I/O.' },
    { name: 'packages/graph', role: 'Graph algorithms for the Code Universe: edge lifting, import cycles, hop distances, layered layout.' },
    { name: 'apps/server', role: 'Fastify API and WebSocket, SQLite store, scan worker.' },
    { name: 'apps/web', role: 'The React workspace: explorer, overview, Code Universe.' },
  ],
  dependencyRules: [
    'web → contracts, graph',
    'server → contracts, indexer, analyzer-ts',
    'analyzer-ts → contracts only',
    'graph → nothing',
  ],
  stack: [
    { label: 'Server', items: ['Node 24', 'Fastify 5', 'SQLite (better-sqlite3)', 'Zod'] },
    { label: 'Web', items: ['React 19', 'Vite', 'Tailwind 4', 'TanStack Query', 'Monaco', 'three.js', 'React Three Fiber'] },
    { label: 'Analysis', items: ['TypeScript 6 Compiler API', 'isomorphic-git'] },
    { label: 'Quality', items: ['Vitest', 'Playwright', 'axe'] },
  ],
  decisions: [
    { id: '0001', title: 'Pin TypeScript 6.0.x: TypeScript 7 has no stable Compiler API yet.' },
    { id: '0002', title: 'SQLite via better-sqlite3, plain SQL, no ORM.' },
    { id: '0003', title: 'Never execute imported repository code, including git.' },
    { id: '0004', title: 'One adapter per framework owns both static discovery and runtime correlation.', planned: true },
    { id: '0005', title: 'OpenTelemetry: @fastify/otel, GraphQL instrumentation, OTLP/HTTP JSON first.', planned: true },
    { id: '0006', title: 'Run server TypeScript natively on Node 24: no tsx, no server bundle.' },
    { id: '0007', title: 'three.js, React Three Fiber and Drei for the Code Universe.' },
  ],
  screenshots: [
    {
      src: '/media/exeglyph/code-universe.webp',
      width: 1440,
      height: 900,
      alt: 'Exeglyph Code Universe in its file dependencies view: the selected file in the centre, the files it imports to its right, the files that import it to its left, and an inspector listing its imports and exports.',
      caption: 'Code Universe: one file’s imports and importers, in Exeglyph’s own repository.',
    },
    {
      src: '/media/exeglyph/explorer.webp',
      width: 1440,
      height: 900,
      alt: 'Exeglyph explorer: a file tree on the left, a TypeScript file open in a read-only editor, and a file inspector on the right.',
      caption: 'Explorer, browsing Exeglyph’s own repository.',
    },
    {
      src: '/media/exeglyph/overview.webp',
      width: 1176,
      height: 468,
      alt: 'Exeglyph overview: counts of indexed files, lines, size on disk and languages, a language distribution bar and a treemap of the repository structure.',
      caption: 'Overview: index statistics and repository structure.',
    },
  ],
}

/** Other experiments live on GitHub until they earn a place here. */
export const moreExperimentsHref = 'https://github.com/abasid448?tab=repositories'
