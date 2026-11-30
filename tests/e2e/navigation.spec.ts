import { expect, test } from './fixtures'

test('the first Tab reaches the skip link, which moves focus to the content', async ({ page }) => {
  await page.goto('')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('header links scroll to their section and mark it current', async ({ page }) => {
  await page.goto('')
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Lab' }).click()
  await expect(page).toHaveURL(/#lab$/)
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Lab' })).toHaveAttribute(
    'aria-current',
    'true',
  )
})

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('opens as a modal, closes on Escape and returns focus', async ({ page }) => {
    await page.goto('')
    const trigger = page.getByRole('button', { name: 'Menu' })
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const dialog = page.getByRole('dialog', { name: 'Menu' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  test('following a link closes the menu', async ({ page }) => {
    await page.goto('')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: /Contact/ }).click()
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden()
    await expect(page).toHaveURL(/#contact$/)
  })
})

test.describe('command palette', () => {
  test('opens with the keyboard shortcut, filters, and runs the best match', async ({ page }) => {
    await page.goto('')
    await page.keyboard.press('ControlOrMeta+k')
    const input = page.getByRole('combobox', { name: 'Search pages and actions' })
    await expect(input).toBeFocused()
    await input.fill('exeglyph')
    await expect(page.getByRole('option').first()).toHaveText(/Exeglyph/)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/lab\/exeglyph$/)
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('"/" opens it; arrow keys move the active option', async ({ page }) => {
    await page.goto('')
    await page.locator('body').press('/')
    const input = page.getByRole('combobox')
    await expect(input).toBeFocused()
    const first = await input.getAttribute('aria-activedescendant')
    await page.keyboard.press('ArrowDown')
    const second = await input.getAttribute('aria-activedescendant')
    expect(second).not.toBe(first)
    await expect(page.locator(`[id="${second}"]`)).toHaveAttribute('aria-selected', 'true')
  })

  test('Escape closes it and focus returns to the button that opened it', async ({ page }) => {
    await page.goto('')
    const trigger = page.getByRole('banner').getByRole('button', { name: /Search/ })
    await trigger.click()
    await expect(page.getByRole('combobox')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('says so when nothing matches', async ({ page }) => {
    await page.goto('')
    await page.keyboard.press('ControlOrMeta+k')
    await page.getByRole('combobox').fill('zzzzqq')
    await expect(page.getByText('Nothing matches')).toBeVisible()
  })
})

test('the chosen theme persists and is applied before the page renders', async ({ page }) => {
  await page.goto('')
  await page.getByRole('button', { name: /Switch to light theme/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      ;(window as unknown as { themeAtDomReady?: string }).themeAtDomReady = document.documentElement.dataset.theme
    })
  })
  await page.reload()
  const themeAtDomReady = await page.evaluate(() => (window as unknown as { themeAtDomReady?: string }).themeAtDomReady)
  expect(themeAtDomReady).toBe('light')
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('scroll-driven reveals are switched off', async ({ page }) => {
    await page.goto('')
    const animation = await page.locator('[data-reveal]').first().evaluate((el) => getComputedStyle(el).animationName)
    expect(animation).toBe('none')
  })
})
