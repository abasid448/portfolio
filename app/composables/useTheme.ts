export type Theme = 'dark' | 'light'

/** Matches the key read by the theme-init script in nuxt.config.ts. */
const STORAGE_KEY = 'theme'

/**
 * The current appearance. `theme` is null until `sync()` runs on the client, because the
 * server cannot know the visitor's choice; the init script in <head> has already applied it.
 */
export function useTheme() {
  const theme = useState<Theme | null>('theme', () => null)

  function sync() {
    theme.value = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
  }

  function apply(next: Theme) {
    document.documentElement.setAttribute('data-theme', next)
    theme.value = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage can be unavailable (private mode, blocked cookies); the choice lasts the visit.
    }
  }

  function toggle() {
    const next: Theme = theme.value === 'light' ? 'dark' : 'light'
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduceMotion && 'startViewTransition' in document) {
      document.startViewTransition(() => apply(next))
    } else {
      apply(next)
    }
  }

  return { theme: readonly(theme), sync, toggle }
}
