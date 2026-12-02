// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

/**
 * The canonical origin, used for canonical links, Open Graph URLs and the sitemap.
 * Set NUXT_PUBLIC_SITE_URL explicitly, or let Vercel provide its production domain
 * (VERCEL_PROJECT_PRODUCTION_URL is set at build time, without a scheme). When neither is
 * present, absolute URLs are simply omitted.
 */
const siteUrl =
  process.env.NUXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')

/**
 * Runs before first paint so the chosen theme is applied without a flash. Reads the saved
 * choice, falls back to the OS preference, and leaves dark (the CSS default) if anything fails.
 */
const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  // Off 3000 so it can run beside the other local projects (mumu-apis uses 3000,
  // deelo-enterprise 3001). `--port` or the PORT variable still override it.
  devServer: { port: 3002 },
  modules: ['@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  components: [{ path: '~/components', pathPrefix: false }],
  vite: {
    plugins: [tailwindcss()],
  },
  runtimeConfig: {
    public: {
      siteUrl,
    },
  },
  app: {
    viewTransition: true,
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'color-scheme', content: 'dark light' },
        { name: 'theme-color', content: '#111110', media: '(prefers-color-scheme: dark)' },
        { name: 'theme-color', content: '#f3f1eb', media: '(prefers-color-scheme: light)' },
      ],
      script: [{ innerHTML: themeInitScript, tagPosition: 'head', tagPriority: 'critical' }],
    },
  },
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/'],
      failOnError: true,
    },
  },
})
