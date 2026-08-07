export function usePointerTilt3D(
  triggerRef: Ref<HTMLElement | null>,
  targetRef: Ref<HTMLElement | null>,
  maxDeg = 6,
) {
  onMounted(() => {
    const trigger = triggerRef.value
    const target = targetRef.value
    if (!trigger || !target) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) return

    let raf: number | null = null
    let lastEvt: MouseEvent | null = null

    const onMove = (e: MouseEvent) => {
      lastEvt = e
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = null
        if (!lastEvt) return
        const r = trigger.getBoundingClientRect()
        const dx = (lastEvt.clientX - r.left - r.width / 2) / r.width
        const dy = (lastEvt.clientY - r.top - r.height / 2) / r.height
        target.style.transform = `rotateY(${dx * maxDeg}deg) rotateX(${-dy * maxDeg}deg)`
      })
    }
    const onLeave = () => {
      if (raf) {
        cancelAnimationFrame(raf)
        raf = null
      }
      target.style.transform = ''
    }

    trigger.addEventListener('mousemove', onMove)
    trigger.addEventListener('mouseleave', onLeave)
    onUnmounted(() => {
      trigger.removeEventListener('mousemove', onMove)
      trigger.removeEventListener('mouseleave', onLeave)
    })
  })
}
