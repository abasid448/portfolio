export function useCountUp(targetRef: Ref<HTMLElement | null>, target: number, suffix = '') {
  const display = ref(`0${suffix}`)

  onMounted(() => {
    const el = targetRef.value
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animate = () => {
      if (prefersReduced) {
        display.value = `${target}${suffix}`
        return
      }
      const duration = 1400
      let start: number | null = null
      const step = (ts: number) => {
        if (start === null) start = ts
        const p = Math.min((ts - start) / duration, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        const val = target % 1 === 0 ? Math.round(eased * target) : (eased * target).toFixed(1)
        display.value = `${val}${suffix}`
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }

    if (!('IntersectionObserver' in window)) {
      animate()
      return
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate()
            obs.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    onUnmounted(() => io.disconnect())
  })

  return { display }
}
