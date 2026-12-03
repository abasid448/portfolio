import { expect, test } from './fixtures'

const EMAILJS_SDK = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js'

/** Replaces the EmailJS SDK with a stub, so tests never send real email. */
async function stubEmailJs(page: import('@playwright/test').Page, outcome: 'resolve' | 'reject') {
  const requests: string[] = []
  await page.route(EMAILJS_SDK, (route) => {
    requests.push(route.request().url())
    return route.fulfill({
      contentType: 'text/javascript',
      body: `window.__sent = []; window.emailjs = { init() {}, send(service, template, params) { window.__sent.push(template); return Promise.${outcome}({ status: 200 }) } }`,
    })
  })
  return requests
}

test('the email SDK is not loaded until someone uses the form', async ({ page }) => {
  const requests = await stubEmailJs(page, 'resolve')
  await page.goto('')
  await page.waitForLoadState('networkidle')
  expect(requests).toHaveLength(0)
  await page.getByLabel('Name', { exact: true }).focus()
  await expect.poll(() => requests.length).toBe(1)
})

test('an empty submit marks every field and focuses the first', async ({ page }) => {
  await stubEmailJs(page, 'resolve')
  await page.goto('')
  await page.getByRole('button', { name: 'Send message' }).click()
  for (const label of ['Name', 'Email', 'Message']) {
    await expect(page.getByLabel(label, { exact: true })).toHaveAttribute('aria-invalid', 'true')
  }
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused()
  await expect(page.getByText('Some fields need attention.')).toBeVisible()
})

test('an incomplete email address is caught', async ({ page }) => {
  await stubEmailJs(page, 'resolve')
  await page.goto('')
  await page.getByLabel('Name', { exact: true }).fill('Test')
  await page.getByLabel('Email', { exact: true }).fill('test@example')
  await page.getByLabel('Message', { exact: true }).fill('Hello')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByText('That email address looks incomplete.')).toBeVisible()
  await expect(page.getByLabel('Email', { exact: true })).toBeFocused()
})

test('a valid message sends the notification and the auto-reply', async ({ page }) => {
  await stubEmailJs(page, 'resolve')
  await page.goto('')
  await page.getByLabel('Name', { exact: true }).fill('Test Sender')
  await page.getByLabel('Email', { exact: true }).fill('sender@example.com')
  await page.getByLabel('Message', { exact: true }).fill('Hello from the test suite.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByText(/^Sent, thank you/)).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { __sent: string[] }).__sent)).toHaveLength(2)
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('')
})
