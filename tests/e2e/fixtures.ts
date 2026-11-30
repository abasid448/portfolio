import { test as base, expect } from '@playwright/test'

/** Published routes, relative to the base URL so the suite also runs under /portfolio/. */
export const routes = [
  { path: '', h1: 'Abdul Basid.' },
  { path: 'lab/exeglyph', h1: 'Exeglyph' },
] as const

/** Drafts that must never be generated into the published site. */
export const draftRoutes = ['work/deelo-android', 'notes/pinning-typescript-6', 'notes/never-run-the-code-you-read'] as const

export const viewportWidths = [360, 390, 768, 1024, 1440, 1920] as const

/**
 * Every test fails if the page logs a console error or throws. A test that expects a
 * particular error sets `allowedConsoleError` to a pattern matching it.
 */
export const test = base.extend<{ allowedConsoleError: RegExp | undefined; consoleGuard: undefined }>({
  allowedConsoleError: [undefined, { option: true }],
  consoleGuard: [
    async ({ page, allowedConsoleError }, use) => {
      const errors: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('pageerror', (error) => errors.push(error.message))
      await use()
      const unexpected = errors.filter((e) => !allowedConsoleError?.test(e))
      expect(unexpected, 'console errors').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
