// A small static file server for the generated site, used by the e2e tests and for local
// performance checks. Serves gzip like a real host would, and can mount the site under a
// base path to mirror GitHub Pages:
//
//   node scripts/serve-static.mjs .output/public            # http://127.0.0.1:4173/
//   BASE_PATH=/portfolio/ node scripts/serve-static.mjs .output/public
//
// Unknown paths get the generated 404.html with a 404 status.

import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = resolve(process.argv[2] ?? '.output/public')
const port = Number(process.env.PORT ?? 4173)
const base = `/${(process.env.BASE_PATH ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
}
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.xml'])

async function resolveFile(urlPath) {
  const candidate = normalize(join(root, urlPath))
  if (!candidate.startsWith(root)) return null
  try {
    const info = await stat(candidate)
    if (info.isDirectory()) return join(candidate, 'index.html')
    return candidate
  } catch {
    return extname(candidate) ? null : `${candidate}.html`
  }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  const path = decodeURIComponent(pathname)

  if (!path.startsWith(base) && `${path}/` !== base) {
    res.writeHead(404).end()
    return
  }

  let status = 200
  let file = await resolveFile(path.slice(base.length - 1) || '/')
  let body = file ? await readFile(file).catch(() => null) : null
  if (!body) {
    status = 404
    file = join(root, '404.html')
    body = await readFile(file).catch(() => Buffer.from('Not found'))
  }

  const ext = extname(file)
  const headers = { 'Content-Type': TYPES[ext] ?? 'application/octet-stream' }
  if (/^\/_nuxt\//.test(path.slice(base.length - 1))) headers['Cache-Control'] = 'public, max-age=31536000, immutable'
  if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
    body = gzipSync(body)
    headers['Content-Encoding'] = 'gzip'
  }
  res.writeHead(status, headers).end(body)
}).listen(port, '127.0.0.1', () => {
  console.log(`Serving ${root} at http://127.0.0.1:${port}${base}`)
})
