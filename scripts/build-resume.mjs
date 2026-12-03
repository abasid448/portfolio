// Builds public/Abdul_Basid_Resume.pdf from resume/resume.html with the locally installed
// Chrome. The PDF is tagged (headings, lists and links carry structure), its text is real and
// selectable, and its fonts are embedded with Unicode maps, so applicant tracking systems
// read it word for word.
//
//   npm run resume
//
// After a rebuild, update `site.resume.detail` in app/data/site.ts if the size changed;
// the script prints the label to use.

import { readFile, stat, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('..', import.meta.url))
const source = `${root}resume/resume.html`
const output = `${root}public/Abdul_Basid_Resume.pdf`

/** A résumé this length should stay on one page; fail loudly if an edit pushes it over. */
const MAX_PAGES = 1

/**
 * Document properties. Chrome only sets the title (from <title>) and records its user-agent
 * string as the creator, so the full set is written here.
 */
const INFO = {
  Title: 'Abdul Basid – Android Developer – Résumé',
  Author: 'Abdul Basid',
  Subject: 'Résumé: Android Developer (Kotlin, Jetpack Compose, Clean Architecture)',
  Keywords:
    'Android Developer, Kotlin, Jetpack Compose, Clean Architecture, Multi-Module Architecture, MVVM, Hilt, Coroutines, Apollo GraphQL, Room, React, Next.js, TypeScript, Node.js',
  Creator: 'resume/resume.html, rendered with Google Chrome',
}

/** A PDF text string, as UTF-16BE hex with a byte-order mark, so any character is safe. */
function pdfText(value) {
  const utf16 = Buffer.from(value, 'utf16le').swap16()
  return `<FEFF${utf16.toString('hex').toUpperCase()}>`
}

/**
 * Replaces the document Info dictionary with a standard PDF incremental update (ISO 32000-1,
 * 7.5.6): a new Info object, a one-entry cross-reference section and a trailer that points
 * back to the original one. Nothing already in the file is rewritten. Requires a classic
 * `xref` table, which Chrome writes.
 */
function withInfo(pdf, info) {
  const text = pdf.toString('latin1')
  const tail = text.slice(text.lastIndexOf('trailer'))
  const size = Number(tail.match(/\/Size\s+(\d+)/)?.[1])
  const rootRef = tail.match(/\/Root\s+(\d+\s+\d+\s+R)/)?.[1]
  const prevXref = Number(text.slice(text.lastIndexOf('startxref')).match(/startxref\s+(\d+)/)?.[1])
  if (!size || !rootRef || Number.isNaN(prevXref)) throw new Error('Unexpected PDF trailer; cannot set metadata')

  // Keep Chrome's producer and creation date from the original Info object.
  const oldInfoId = tail.match(/\/Info\s+(\d+)\s+0\s+R/)?.[1]
  const oldInfo = oldInfoId ? text.match(new RegExp(`\\n${oldInfoId} 0 obj\\s*<<([\\s\\S]*?)>>\\s*endobj`))?.[1] ?? '' : ''
  const keep = ['Producer', 'CreationDate']
    .map((key) => oldInfo.match(new RegExp(`/${key}\\s*(\\([^)]*\\)|<[^>]*>)`))?.[0])
    .filter(Boolean)

  const entries = Object.entries(info).map(([key, value]) => `/${key} ${pdfText(value)}`)
  const objectOffset = pdf.length + 1
  const object = `\n${size} 0 obj\n<<${[...entries, ...keep].join('\n')}>>\nendobj\n`
  const xrefOffset = pdf.length + Buffer.byteLength(object, 'latin1')
  const update =
    // The free-list head (object 0) is restated so the section starts at 0, which some
    // parsers expect even in an incremental update.
    `${object}xref\n0 1\n0000000000 65535 f \n${size} 1\n${String(objectOffset).padStart(10, '0')} 00000 n \n` +
    `trailer\n<</Size ${size + 1}\n/Root ${rootRef}\n/Info ${size} 0 R\n/Prev ${prevXref}>>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`
  return Buffer.concat([pdf, Buffer.from(update, 'latin1')])
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.goto(pathToFileURL(source).href, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)

// Keep hyphenated terms ("cross-platform", "multi-module", "graphql-ws") on one line. A
// line break at the hyphen makes text extraction join the halves ("crossplatform"), and
// the keyword stops matching.
await page.evaluate(() => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  for (const node of nodes) {
    const parts = node.textContent.split(/(\S*\w-\w\S*)/)
    if (parts.length === 1) continue
    const fragment = document.createDocumentFragment()
    parts.forEach((part, i) => {
      if (i % 2 === 1) {
        const span = document.createElement('span')
        span.style.whiteSpace = 'nowrap'
        span.textContent = part
        fragment.append(span)
      } else if (part) {
        fragment.append(part)
      }
    })
    node.replaceWith(fragment)
  }
})

await page.pdf({
  path: output,
  preferCSSPageSize: true,
  printBackground: true,
  tagged: true,
})
await browser.close()

await writeFile(output, withInfo(await readFile(output), INFO))

const pdf = await readFile(output, 'latin1')
const pages = (pdf.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length
const { size } = await stat(output)
const kb = Math.round(size / 1024)

console.log(`Wrote ${output.replace(root, '')}: ${pages} page(s), ${kb} KB`)
console.log(`site.resume.detail should read: 'PDF, ${kb} KB'`)

if (pages > MAX_PAGES) {
  console.error(`The résumé runs to ${pages} pages; tighten resume/resume.html to fit ${MAX_PAGES}.`)
  process.exit(1)
}
