export function useScrollReveal(rootRef: Ref<HTMLElement | null>) {
  onMounted(() => {
    const root = rootRef.value
    if (!root) return

    const els = Array.from(root.querySelectorAll<HTMLElement>('.reveal'))
    if (!els.length) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            obs.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' },
    )
    els.forEach((el) => io.observe(el))

    onUnmounted(() => io.disconnect())
  })
}
