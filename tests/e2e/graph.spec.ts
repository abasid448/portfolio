import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

/**
 * The dependency graph re-renders on every selection and hover. Each test here exercises
 * those updates in both layouts (narrow below the container breakpoint, wide above it), on
 * both pages that show the graph. The console guard fails the test on any runtime error,
 * which is how a broken SVG patch (wrong namespace on update) shows up.
 */

const pages = [
  { name: 'home, lazily hydrated', path: '', openGraph: openGraphTab },
  { name: 'Exeglyph page', path: 'lab/exeglyph', openGraph: async () => {} },
] as const

const layouts = [
  { name: 'narrow', width: 390 },
  { name: 'wide', width: 1440 },
] as const

async function openGraphTab(page: Page) {
  await page.locator('#lab').scrollIntoViewIfNeeded()
  const tab = page.getByRole('tab', { name: /Graph/ })
  // The instrument hydrates when it becomes visible; retry until the click takes.
  await expect(async () => {
    await tab.click()
    await expect(tab).toHaveAttribute('aria-selected', 'true')
  }).toPass()
}

for (const target of pages) {
  for (const layout of layouts) {
    test(`selecting and hovering files re-renders the ${layout.name} graph (${target.name})`, async ({ page }) => {
      await page.setViewportSize({ width: layout.width, height: 900 })
      await page.goto(target.path)
      await target.openGraph(page)

      const nodes = page.locator('[data-node]:visible')
      await expect(nodes).toHaveCount(8)

      // services/order.ts: selecting it highlights its whole neighbourhood.
      await nodes.nth(2).click()
      await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'true')
      await expect(nodes.nth(2)).toHaveClass(/node-focus/)
      await expect(nodes.nth(1)).toHaveClass(/node-dim/)
      await expect(page.getByText(/services\/order\.ts: depends on 3 \(1 inferred, 1 unresolved\), used by 1\./).first()).toBeVisible()

      // Hover previews another file; leaving restores the selection.
      await nodes.nth(4).hover()
      await expect(nodes.nth(4)).toHaveClass(/node-focus/)
      await page.mouse.move(0, 0)
      await expect(nodes.nth(2)).toHaveClass(/node-focus/)

      // Escape clears the selection.
      await nodes.nth(2).focus()
      await page.keyboard.press('Escape')
      await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'false')
    })
  }
}

for (const layout of layouts) {
  test(`every file label fits inside its box (${layout.name})`, async ({ page }) => {
    await page.setViewportSize({ width: layout.width, height: 900 })
    await page.goto('lab/exeglyph')
    const overflowing = await page.locator('[data-node]:visible').evaluateAll((nodes) =>
      nodes
        .map((node) => {
          const rect = node.querySelector('rect')!.getBBox()
          const text = node.querySelector('text')!.getBBox()
          return { label: node.textContent?.trim(), overflow: text.x + text.width - (rect.x + rect.width) }
        })
        .filter((n) => n.overflow > -4), // keep at least 4 user units of padding on the right
    )
    expect(overflowing).toEqual([])
  })
}

test('the graph can be explored with the keyboard', async ({ page }) => {
  await page.goto('lab/exeglyph')
  const nodes = page.locator('[data-node]:visible')
  await nodes.first().focus()
  await expect(nodes.first()).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('ArrowRight')
  await expect(nodes.nth(1)).toBeFocused()
  await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText(/middleware\/auth\.ts: depends on 0, used by 1/).first()).toBeVisible()
})
