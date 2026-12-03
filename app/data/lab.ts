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
 */
export const exeglyph: LabProject = {
  slug: 'exeglyph',
  title: 'Exeglyph',
  tagline: 'Codebase intelligence and runtime visualizer',
  status: 'ongoing',
  stage: 'Early development',
  visibility: 'Not public yet',
  summary:
    'A local-first developer tool that indexes a repository on your machine and shows how it is put together. Static analysis, architecture views and runtime tracing are the goal, built in phases.',
  problem:
    'Onboarding to an unfamiliar backend, or debugging one, means rebuilding its structure in your head: modules, dependencies, endpoints, and what actually ran for a request. Exeglyph is meant to show that directly, and to say plainly what it cannot know.',
  worksToday: [
    'Import a local folder, read-only. Repository code is never executed, git included.',
    'Index statistics: files, lines, languages, and the frameworks package.json declares.',
    'A file tree and a read-only source viewer.',
    'Command palette (⌘K) and find-file (⌘P).',
  ],
  inProgress: [
    'A file-level import graph: the first slice of static analysis.',
    'The Code Universe: indexed files and their imports drawn as a 3D constellation.',
  ],
  planned: [
    'Symbol and call analysis on the TypeScript 6 Compiler API.',
    '2D architecture graphs: modules, files, and endpoint → handler → service → model.',
    'An API explorer for Fastify routes and Mercurius GraphQL operations.',
    'Runtime tracing: an OpenTelemetry receiver, request waterfalls, latency per operation.',
    'Correlation: mapping each observed span back to the code it came from.',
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
    { name: 'packages/analyzer-ts', role: 'Import extraction and module resolution. Pure, no I/O.' },
    { name: 'apps/server', role: 'Fastify API and WebSocket, SQLite store, scan worker.' },
    { name: 'apps/web', role: 'The React workspace: explorer, overview, Code Universe.' },
  ],
  dependencyRules: [
    'web → contracts only',
    'server → contracts, indexer, analyzer-ts',
    'analyzer-ts → contracts only',
  ],
  stack: [
    { label: 'Server', items: ['Node 24', 'Fastify 5', 'SQLite (better-sqlite3)', 'Zod'] },
    { label: 'Web', items: ['React 19', 'Vite', 'Tailwind 4', 'TanStack Query', 'Monaco', 'three.js'] },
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
    {
      src: '/media/exeglyph/command-palette.webp',
      width: 1440,
      height: 900,
      alt: 'Exeglyph command palette open over the workspace, listing navigation, repository and view commands.',
      caption: 'Command palette.',
    },
  ],
}

/** Other experiments live on GitHub until they earn a place here. */
export const moreExperimentsHref = 'https://github.com/abasid448?tab=repositories'
