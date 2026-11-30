import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { defineNuxtModule, useLogger } from 'nuxt/kit'

/**
 * Writes sitemap.xml from the pages Nitro actually prerendered, and points robots.txt at
 * it. Because it reads the generated output, the sitemap can never list a draft or miss a
 * page. Skipped (with a warning) when no site URL is configured: sitemap URLs must be absolute.
 */
export default defineNuxtModule({
  meta: { name: 'local-sitemap' },
  setup(_options, nuxt) {
    const logger = useLogger('sitemap')

    nuxt.hook('nitro:init', (nitro) => {
      nitro.hooks.hook('prerender:done', async ({ prerenderedRoutes }) => {
        const siteUrl = String(nuxt.options.runtimeConfig.public.siteUrl ?? '').replace(/\/+$/, '')
        if (!siteUrl) {
          logger.warn('No site URL configured (NUXT_PUBLIC_SITE_URL); sitemap.xml not written.')
          return
        }

        const paths = prerenderedRoutes
          .filter((route) => route.contentType?.includes('text/html') && route.fileName?.endsWith('index.html'))
          // "/lab/exeglyph/index.html" → "/lab/exeglyph", matching the canonical URLs.
          .map((route) => `/${route.fileName!.replace(/^\/+/, '').replace(/\/?index\.html$/, '')}`)
          .sort()

        const urls = paths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n')
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`

        const publicDir = nitro.options.output.publicDir
        await writeFile(join(publicDir, 'sitemap.xml'), xml)

        const robotsPath = join(publicDir, 'robots.txt')
        const robots = await readFile(robotsPath, 'utf8').catch(() => 'User-agent: *\nDisallow:\n')
        if (!robots.includes('Sitemap:')) {
          await writeFile(robotsPath, `${robots.trimEnd()}\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
        }

        logger.success(`sitemap.xml written with ${paths.length} URL(s).`)
      })
    })
  },
})
