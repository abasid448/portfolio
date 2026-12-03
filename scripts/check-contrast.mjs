// Checks WCAG contrast for every text/background pair the design system documents, in
// both themes, by reading the real values from app/assets/css/tokens.css.
//
//   npm run check:contrast
//
// Exits non-zero if any pair falls below its minimum (4.5:1 for text).

import { readFile } from 'node:fs/promises'

const MIN_TEXT = 4.5

/** [foreground, background] semantic token pairs that appear in the UI. */
const PAIRS = [
  ['fg', 'bg'],
  ['fg-muted', 'bg'],
  ['fg-faint', 'bg'],
  ['accent', 'bg'],
  ['danger', 'bg'],
  ['fg', 'surface'],
  ['fg-muted', 'surface'],
  ['accent', 'surface'],
  ['accent-contrast', 'accent'],
]

const css = await readFile(new URL('../app/assets/css/tokens.css', import.meta.url), 'utf8')

/** Collects `--name: value;` declarations from the first block whose selector matches. */
function block(selectorPattern) {
  const match = css.match(new RegExp(`${selectorPattern}\\s*\\{([^}]*)\\}`))
  if (!match) throw new Error(`No block for ${selectorPattern}`)
  return Object.fromEntries([...match[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
}

const primitives = block(':root')
const themes = {
  dark: block(':root,\\s*\\[data-theme="dark"\\]'),
  light: block('\\[data-theme="light"\\]'),
}

function resolve(value, theme) {
  const ref = value.match(/^var\(--([\w-]+)\)$/)
  if (!ref) return value
  return resolve(theme[ref[1]] ?? primitives[ref[1]], theme)
}

function luminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

let failures = 0
for (const [name, theme] of Object.entries(themes)) {
  console.log(`\n${name}`)
  for (const [fg, bg] of PAIRS) {
    const fgHex = resolve(theme[fg], theme)
    const bgHex = resolve(theme[bg], theme)
    const r = ratio(fgHex, bgHex)
    const ok = r >= MIN_TEXT
    if (!ok) failures++
    console.log(`  ${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}  --${fg} (${fgHex}) on --${bg} (${bgHex})`)
  }
}

if (failures) {
  console.error(`\n${failures} pair(s) below ${MIN_TEXT}:1`)
  process.exit(1)
}
console.log(`\nAll pairs meet ${MIN_TEXT}:1.`)
