import { site } from '~/data/site'

interface PageSeo {
  /** Page name; the site name is appended. Omit on the home page. */
  title?: string
  description: string
  /** Route path, e.g. "/lab/exeglyph". */
  path: string
  /** Social image in /public, 1200 × 630. */
  image?: string
  imageAlt?: string
  type?: 'website' | 'article'
}

const DEFAULT_SOCIAL_IMAGE = '/og/default.png'
const SOCIAL_IMAGE_WIDTH = 1200
const SOCIAL_IMAGE_HEIGHT = 630

/**
 * Title, description, canonical URL and social cards for a page. Absolute URLs are only
 * emitted when a site URL is configured (see nuxt.config.ts); otherwise they're omitted
 * rather than guessed.
 */
export function usePageSeo(seo: PageSeo) {
  const { siteUrl } = useRuntimeConfig().public
  const title = seo.title ? `${seo.title} — ${site.name}` : `${site.name} — ${site.role}`
  const url = siteUrl ? absoluteUrl(siteUrl, seo.path) : undefined
  const image = siteUrl ? absoluteUrl(siteUrl, seo.image ?? DEFAULT_SOCIAL_IMAGE) : undefined

  useSeoMeta({
    title,
    description: seo.description,
    ogTitle: title,
    ogDescription: seo.description,
    ogType: seo.type ?? 'website',
    ogSiteName: site.name,
    ogUrl: url,
    ogImage: image,
    ogImageWidth: image ? SOCIAL_IMAGE_WIDTH : undefined,
    ogImageHeight: image ? SOCIAL_IMAGE_HEIGHT : undefined,
    ogImageAlt: image ? (seo.imageAlt ?? title) : undefined,
    twitterCard: 'summary_large_image',
  })

  if (url) {
    useHead({ link: [{ rel: 'canonical', href: url }] })
  }
}
