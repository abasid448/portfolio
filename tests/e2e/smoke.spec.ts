import { draftRoutes, expect, routes, test } from './fixtures'

for (const route of routes) {
  test(`"/${route.path}" renders with one h1, a title and a language`, async ({ page }) => {
    const response = await page.goto(route.path)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText(route.h1)
    await expect(page).toHaveTitle(/Abdul Basid/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/)
  })
}

test('the hero is visible in the static HTML, before any JavaScript runs', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL })
  const page = await context.newPage()
  await page.goto('')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByText('I build native Android apps')).toBeVisible()
  await context.close()
})

test.describe('missing pages', () => {
  // Expected on a missing page: the browser logs the 404 response, and Nuxt reports the
  // route-not-found error that renders the 404 page (NUXT_E1005, an app error before mount).
  test.use({ allowedConsoleError: /status of 404|NUXT_E1005/ })

  test('unknown addresses get the designed 404 page', async ({ page }) => {
    const response = await page.goto('this-page-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing at this address.')
  })

  for (const draft of draftRoutes) {
    test(`draft "/${draft}" is not published`, async ({ page }) => {
      const response = await page.goto(draft)
      expect(response?.status()).toBe(404)
    })
  }
})

test('every internal link and asset on published pages resolves', async ({ page, request }) => {
  const targets = new Set<string>()
  for (const route of routes) {
    await page.goto(route.path)
    const found = await page.evaluate(() =>
      [
        ...Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).map((a) => a.href),
        ...Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="preload"]')).map((l) => l.href),
        ...Array.from(document.querySelectorAll<HTMLImageElement>('img[src]')).map((img) => img.currentSrc || img.src),
      ].filter((href) => href.startsWith(location.origin)),
    )
    found.forEach((href) => targets.add(href.split('#')[0]!))
  }
  expect(targets.size).toBeGreaterThan(3)
  for (const target of targets) {
    const response = await request.get(target)
    expect(response.status(), target).toBe(200)
  }
})

test('the résumé downloads as a PDF, and its size label is current', async ({ page, request }) => {
  await page.goto('')
  const link = page.getByRole('link', { name: /Résumé/ }).first()
  const href = await link.getAttribute('href')
  expect(href).toBeTruthy()
  const response = await request.get(new URL(href!, page.url()).toString())
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/pdf')
  // The label next to the link ("PDF, 144 KB") must match the file actually served.
  const kb = Math.round((await response.body()).length / 1024)
  await expect(link).toContainText(`PDF, ${kb} KB`)
})
