/**
 * Resolve a file served from /public against the app's base URL, so links keep working
 * when the site is deployed under a sub-path (e.g. /portfolio/ on GitHub Pages).
 * Call it during setup: it reads the runtime config.
 */
export function publicPath(path: string): string {
  const base = useRuntimeConfig().app.baseURL
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

/** Join an absolute site URL and a path without doubling or dropping slashes. */
export function absoluteUrl(siteUrl: string, path: string): string {
  return `${siteUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}
