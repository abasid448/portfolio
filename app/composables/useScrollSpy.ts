/** The id of the home section currently in view, shared with the header navigation. */
export function useActiveSection() {
  return useState<string>('active-section', () => '')
}

/**
 * Tracks which of `ids` is crossing a thin band 40% of the way down the viewport.
 * Writes into shared state under `key`, so another component (the header, a table of
 * contents) can read it. Resets when the caller unmounts.
 */
export function useScrollSpy(ids: readonly string[], key = 'active-section') {
  const active = useState<string>(key, () => '')
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    if (!('IntersectionObserver' in window)) return
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) active.value = entry.target.id
        }
      },
      { rootMargin: '-40% 0px -59% 0px', threshold: 0 },
    )
    elements.forEach((el) => observer?.observe(el))
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    active.value = ''
  })

  return active
}
