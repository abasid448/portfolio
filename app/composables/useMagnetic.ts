export function useMagnetic(rootRef: Ref<HTMLElement | null>) {
  onMounted(() => {
    const root = rootRef.value
    if (!root) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) return

    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-magnetic]'))
    const cleanups: (() => void)[] = []

    els.forEach((el) => {
      let raf: number | null = null
      let ev: MouseEvent | null = null

      const onMove = (e: MouseEvent) => {
        ev = e
        if (raf) return
        raf = requestAnimationFrame(() => {
          raf = null
          if (!ev) return
          const r = el.getBoundingClientRect()
          const dx = (ev.clientX - r.left - r.width / 2) * 0.25
          const dy = (ev.clientY - r.top - r.height / 2) * 0.35
          el.style.transform = `translate(${dx}px, ${dy}px)`
        })
      }
      const onLeave = () => {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = null
        }
        el.style.transform = ''
      }

      el.addEventListener('mousemove', onMove)
      el.addEventListener('mouseleave', onLeave)
      cleanups.push(() => {
        el.removeEventListener('mousemove', onMove)
        el.removeEventListener('mouseleave', onLeave)
      })
    })

    onUnmounted(() => cleanups.forEach((c) => c()))
  })
}
