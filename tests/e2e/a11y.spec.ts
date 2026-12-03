import AxeBuilder from '@axe-core/playwright'
import { expect, routes, test } from './fixtures'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function setTheme(page: import('@playwright/test').Page, theme: 'dark' | 'light') {
  await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
}

for (const theme of ['dark', 'light'] as const) {
  for (const route of routes) {
    test(`"/${route.path}" has no WCAG A/AA violations (${theme})`, async ({ page }) => {
      await setTheme(page, theme)
      await page.goto(route.path)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  }

  test(`the command palette has no violations (${theme})`, async ({ page }) => {
    await setTheme(page, theme)
    await page.goto('')
    await page.keyboard.press('ControlOrMeta+k')
    await expect(page.getByRole('combobox')).toBeFocused()
    await page.keyboard.type('a')
    const results = await new AxeBuilder({ page }).include('dialog[open]').withTags(WCAG_TAGS).analyze()
    expect(results.violations.map((v) => v.id)).toEqual([])
  })

  test(`the mobile menu has no violations (${theme})`, async ({ page }) => {
    await setTheme(page, theme)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('')
    await page.getByRole('button', { name: 'Menu' }).click()
    const results = await new AxeBuilder({ page }).include('dialog[open]').withTags(WCAG_TAGS).analyze()
    expect(results.violations.map((v) => v.id)).toEqual([])
  })
}
