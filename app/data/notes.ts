import type { Note } from '~/types/content'

/**
 * Engineering notes. Drafts render during development only: they're excluded from the
 * generated site, the navigation, the command palette and the sitemap.
 *
 * Both drafts below are adapted from Exeglyph's own architecture decision records and
 * await review before publishing.
 */
export const notes: readonly Note[] = [
  {
    slug: 'pinning-typescript-6',
    title: 'Pinning TypeScript 6 while 7 is latest',
    summary:
      "Why Exeglyph's analyzer stays on TypeScript 6.0.x, and how the decision stays cheap to reverse.",
    published: '2026-11-30',
    tags: ['TypeScript', 'Exeglyph', 'Dependencies'],
    draft: true,
    related: { label: 'Exeglyph', to: '/lab/exeglyph' },
    source: 'Exeglyph ADR 0001',
    blocks: [
      {
        type: 'p',
        text: 'Exeglyph, the codebase visualizer I am building, has to understand TypeScript the way the compiler does: which symbol an identifier refers to, which function a call lands in. That comes from the TypeScript Compiler API: `ts.createProgram` and its `TypeChecker`.',
      },
      {
        type: 'p',
        text: 'When I set the project up, `typescript@latest` was 7.x, the native port written in Go. Its JavaScript surface exists only under `typescript/unstable/*`, and it does not offer the stable `createProgram` / `TypeChecker` API the analyzer depends on.',
      },
      {
        type: 'p',
        text: 'There was a second constraint. `typescript-eslint` 8.74 declares a peer range of `typescript >=4.8.4 <6.1.0`, so typed linting needs 6.0.x as well.',
      },
      { type: 'h3', text: 'The decision' },
      {
        type: 'list',
        items: [
          'Use `typescript@6.0.x` everywhere: to type-check Exeglyph itself, for typed linting, and as the analyzer’s Compiler API.',
          'Keep the Compiler API inside one package, `analyzer-ts`, behind a `LanguageAnalyzer` interface. No other package imports `typescript` at runtime.',
        ],
      },
      { type: 'h3', text: 'Why it is safe' },
      {
        type: 'p',
        text: 'TypeScript 7 is a port, not a language change: 6.0 parses every syntax form 7 accepts. And there is one TypeScript version across the monorepo, so there is no dual-toolchain confusion.',
      },
      {
        type: 'p',
        text: 'The boundary is what keeps the decision cheap to reverse. When 7 ships a stable programmatic API, the migration touches one package.',
      },
    ],
  },
  {
    slug: 'never-run-the-code-you-read',
    title: 'Never run the code you are reading',
    summary:
      'Imported repositories are untrusted input. The ways ordinary tooling would execute them, and what Exeglyph does instead.',
    published: '2026-11-30',
    tags: ['Security', 'Exeglyph', 'Static analysis'],
    draft: true,
    related: { label: 'Exeglyph', to: '/lab/exeglyph' },
    source: 'Exeglyph ADR 0003',
    blocks: [
      {
        type: 'p',
        text: 'Exeglyph imports repositories from your disk to analyse them, and treats every one of them as untrusted input. Several innocent-looking operations run code that lives inside the repository:',
      },
      {
        type: 'list',
        items: [
          'The `git` CLI. Repo-local config such as `core.fsmonitor`, hooks or filters can execute arbitrary commands.',
          'Package scripts such as `postinstall` and `prepare`.',
          'TypeScript language-service plugins and custom transformers declared in a tsconfig.',
          '`require` or `import` of repository files to read their config.',
        ],
      },
      { type: 'h3', text: 'What Exeglyph does instead' },
      {
        type: 'list',
        items: [
          'Reads git metadata (branch and HEAD) with `isomorphic-git`, a pure-JavaScript reader. It never spawns `git`.',
          'Never installs dependencies and never runs scripts.',
          'Parses files with `ts.createSourceFile` and resolves imports with `ts.resolveModuleName` against an in-memory snapshot of the indexed paths. tsconfig `plugins` are ignored.',
          'Parses `package.json`, tsconfig and `.gitignore` as data. Config modules written in JavaScript or TypeScript are never evaluated.',
          'Leaves runtime tracing to you: you start your own application, and Exeglyph only shows the command to run.',
        ],
      },
      { type: 'h3', text: 'The cost' },
      {
        type: 'p',
        text: 'Type information is limited to whatever `node_modules` you have already installed. When it is missing, analysis degrades: relationships are marked inferred or unresolved, and the interface says so instead of guessing.',
      },
    ],
  },
]

/** Notes that can be shown in this build: everything in development, published only otherwise. */
export const visibleNotes: readonly Note[] = notes
  .filter((n) => import.meta.dev || !n.draft)
  .sort((a, b) => b.published.localeCompare(a.published))

export function noteBySlug(slug: string): Note | undefined {
  return visibleNotes.find((n) => n.slug === slug)
}

/** Reading time at roughly 220 words per minute, never less than a minute. */
export function readingMinutes(note: Note): number {
  const words = note.blocks
    .flatMap((b) => ('items' in b ? b.items : 'text' in b ? [b.text] : 'code' in b ? [b.code] : []))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}
