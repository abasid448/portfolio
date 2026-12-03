import { defineConfig } from '@playwright/test'

/**
 * End-to-end tests run against the generated static site (`.output/public`), served by
 * scripts/serve-static.mjs, in the locally installed Chrome. E2E_BASE_PATH mounts the site
 * under a sub-path to check GitHub Pages-style deploys (see `npm run test:e2e:base`).
 */
const basePath = process.env.E2E_BASE_PATH ?? '/'
const port = Number(process.env.E2E_PORT ?? 4173)
const origin = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `${origin}${basePath}`,
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node scripts/serve-static.mjs .output/public',
    url: `${origin}${basePath}`,
    reuseExistingServer: !process.env.CI,
    env: { BASE_PATH: basePath, PORT: String(port) },
  },
})
