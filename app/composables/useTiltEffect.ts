export function useTiltEffect(rootRef: Ref<HTMLElement | null>) {
  onMounted(() => {
    const root = rootRef.value
    if (!root) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) return

    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-tilt]'))
    const cleanups: (() => void)[] = []

    cards.forEach((card) => {
      let raf: number | null = null
      let ev: MouseEvent | null = null

      const onMove = (e: MouseEvent) => {
        ev = e
        if (raf) return
        raf = requestAnimationFrame(() => {
          raf = null
          if (!ev) return
          const r = card.getBoundingClientRect()
          const dx = (ev.clientX - r.left - r.width / 2) / r.width
          const dy = (ev.clientY - r.top - r.height / 2) / r.height
          card.style.transform = `perspective(900px) rotateY(${dx * 4}deg) rotateX(${-dy * 4}deg) translateY(-6px)`
        })
      }
      const onLeave = () => {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = null
        }
        card.style.transform = ''
      }

      card.addEventListener('mousemove', onMove)
      card.addEventListener('mouseleave', onLeave)
      cleanups.push(() => {
        card.removeEventListener('mousemove', onMove)
        card.removeEventListener('mouseleave', onLeave)
      })
    })

    onUnmounted(() => cleanups.forEach((c) => c()))
  })
}
