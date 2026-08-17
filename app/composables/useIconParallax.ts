/**
 * Drifts a layer *within* its mask as the pointer moves across the canvas —
 * the way an Android launcher parallaxes an adaptive-icon layer inside the
 * icon mask. The layer is scaled past the mask bounds so its edges never
 * enter the frame during the shift.
 */
export function useIconParallax(
  canvasRef: Ref<HTMLElement | null>,
  layerRef: Ref<HTMLElement | null>,
  maxPx = 10,
  scale = 1.12,
) {
  onMounted(() => {
    const canvas = canvasRef.value
    const layer = layerRef.value
    if (!canvas || !layer) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) return

    let raf: number | null = null
    let lastEvt: MouseEvent | null = null

    const rest = () => {
      layer.style.transform = `translate3d(0, 0, 0) scale(${scale})`
    }

    const onMove = (e: MouseEvent) => {
      lastEvt = e
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = null
        if (!lastEvt) return
        const r = canvas.getBoundingClientRect()
        const dx = (lastEvt.clientX - r.left - r.width / 2) / r.width
        const dy = (lastEvt.clientY - r.top - r.height / 2) / r.height
        layer.style.transform =
          `translate3d(${(-dx * maxPx).toFixed(2)}px, ${(-dy * maxPx).toFixed(2)}px, 0) scale(${scale})`
      })
    }
    const onLeave = () => {
      if (raf) {
        cancelAnimationFrame(raf)
        raf = null
      }
      rest()
    }

    rest()
    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('mouseleave', onLeave)

    onUnmounted(() => {
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('mouseleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
    })
  })
}
