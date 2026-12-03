// Renders the raster brand assets from source: favicon.ico, apple-touch-icon.png and the
// 1200×630 social cards in public/og/. Run after changing the monogram, fonts or copy:
//
//   node scripts/brand-assets.mjs
//
// Uses Playwright with the locally installed Chrome (no browser download). Output is
// committed; nothing here runs during the site build.

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('..', import.meta.url))
const path = (p) => `${root}${p}`

const TOKENS = {
  bg: '#111110',
  fg: '#f0eee8',
  muted: '#a19f96',
  line: 'rgba(240, 238, 232, 0.14)',
  accent: '#c6a46c',
}

const fontFace = async (family, file) => {
  const data = (await readFile(path(`app/assets/fonts/${file}`))).toString('base64')
  return `@font-face { font-family: "${family}"; src: url(data:font/woff2;base64,${data}) format("woff2"); font-weight: 100 900; }`
}

const fonts = [await fontFace('Geist', 'geist-latin-wght.woff2'), await fontFace('Geist Mono', 'geist-mono-latin-wght.woff2')].join('\n')

const ongoingMark = `<svg viewBox="0 0 10 10" width="14" height="14"><circle cx="5" cy="5" r="4" fill="none" stroke="${TOKENS.accent}" stroke-width="1.25"/><path d="M5 1a4 4 0 0 1 0 8Z" fill="${TOKENS.accent}"/></svg>`

const card = ({ rail, right, title, lede, footer }) => `<!doctype html>
<html><head><meta charset="utf-8"><style>
${fonts}
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; background: ${TOKENS.bg}; color: ${TOKENS.fg}; }
body { font-family: Geist, sans-serif; padding: 56px 72px; display: flex; flex-direction: column; }
.meta { font-family: "Geist Mono", monospace; font-size: 20px; letter-spacing: 0.04em; color: ${TOKENS.muted}; }
.row { display: flex; justify-content: space-between; align-items: center; gap: 24px; }
h1 { font-size: 148px; font-weight: 600; letter-spacing: -0.055em; line-height: 0.9; margin-top: auto; }
h1 span { color: ${TOKENS.accent}; }
p.lede { font-size: 31px; letter-spacing: -0.015em; line-height: 1.3; color: ${TOKENS.muted}; margin-top: 36px; max-width: 900px; }
.foot { margin-top: 40px; padding-top: 22px; border-top: 1px solid ${TOKENS.line}; }
.status { display: inline-flex; align-items: center; gap: 10px; }
</style></head>
<body>
  <div class="row meta"><span>${rail}</span><span>${right}</span></div>
  <h1>${title}</h1>
  <p class="lede">${lede}</p>
  <div class="row meta foot"><span>${footer}</span><span>Abdul Basid<span style="color:${TOKENS.accent}">.</span></span></div>
</body></html>`

const cards = [
  {
    file: 'public/og/default.png',
    html: card({
      rail: 'Android developer',
      right: 'Kottayam, Kerala',
      title: 'Abdul<br>Basid<span>.</span>',
      lede: 'Native Android apps in Kotlin and Jetpack Compose, from the architecture up.',
      footer: 'Work · Lab · About · Contact',
    }),
  },
  {
    file: 'public/og/exeglyph.png',
    html: card({
      rail: 'Lab / Exeglyph',
      right: `<span class="status">${ongoingMark} ongoing · early development</span>`,
      title: 'Exeglyph<span>.</span>',
      lede: 'Codebase intelligence and runtime visualizer. Local-first, read-only, honest about what it can’t know.',
      footer: 'Lab',
    }),
  },
]

/** Wraps a PNG in a single-image ICO container (PNG payloads are valid ICO entries). */
function pngToIco(png, size) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(1, 4) // image count
  const entry = Buffer.alloc(16)
  entry.writeUInt8(size >= 256 ? 0 : size, 0)
  entry.writeUInt8(size >= 256 ? 0 : size, 1)
  entry.writeUInt8(0, 2) // palette
  entry.writeUInt8(0, 3) // reserved
  entry.writeUInt16LE(1, 4) // colour planes
  entry.writeUInt16LE(32, 6) // bits per pixel
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(header.length + entry.length, 12)
  return Buffer.concat([header, entry, png])
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ deviceScaleFactor: 1 })

const svg = await readFile(path('public/favicon.svg'), 'utf8')
const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

const renderIcon = async (size, background) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<html><body style="margin:0;overflow:hidden;background:${background}"><img src="${svgDataUrl}" width="${size}" height="${size}" style="display:block"></body></html>`,
  )
  const image = page.locator('img')
  await image.evaluate((img) => img.decode())
  return image.screenshot({ omitBackground: background === 'transparent' })
}

await writeFile(path('public/favicon.ico'), pngToIco(await renderIcon(32, 'transparent'), 32))
// iOS masks its own corners, so the touch icon is a full square on the brand background.
await writeFile(path('public/apple-touch-icon.png'), await renderIcon(180, TOKENS.bg))

await mkdir(path('public/og'), { recursive: true })
await page.setViewportSize({ width: 1200, height: 630 })
for (const { file, html } of cards) {
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await writeFile(path(file), await page.screenshot({ type: 'png' }))
}

await browser.close()
console.log('Wrote favicon.ico, apple-touch-icon.png and', cards.map((c) => c.file).join(', '))
