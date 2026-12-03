import { expect, routes, test, viewportWidths } from './fixtures'

async function horizontalOverflow(page: import('@playwright/test').Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

for (const width of viewportWidths) {
  for (const route of routes) {
    test(`no horizontal overflow on "/${route.path}" at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(route.path)
      expect(await horizontalOverflow(page)).toBe(0)
    })
  }

  test(`every Lab view fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('')
    await page.locator('#lab').scrollIntoViewIfNeeded()
    const tabs = page.getByRole('tab')
    await expect(tabs).toHaveCount(3)
    for (const name of ['Graph', 'Trace', 'Overview']) {
      // The instrument hydrates when it becomes visible; retry until the click takes.
      await expect(async () => {
        await page.getByRole('tab', { name: new RegExp(name) }).click()
        await expect(page.getByRole('tab', { name: new RegExp(name) })).toHaveAttribute('aria-selected', 'true')
      }).toPass()
      expect(await horizontalOverflow(page)).toBe(0)
    }
    // The tabs fit in the frame without needing to scroll.
    const tabList = page.getByRole('tablist', { name: 'Exeglyph views' })
    expect(await tabList.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
  })
}
