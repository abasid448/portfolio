export function useCustomCursor() {
  const dotRef = useTemplateRef<HTMLElement>('dot')
  const ringRef = useTemplateRef<HTMLElement>('ring')

  onMounted(() => {
    const dot = dotRef.value
    const ring = ringRef.value
    if (!dot || !ring) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const smooth = !prefersReduced

    let mx = window.innerWidth / 2
    let my = window.innerHeight / 2
    let rx = mx
    let ry = my
    let active = false
    let rafId: number | null = null

    const enable = () => {
      if (active) return
      active = true
      document.body.classList.add('has-cursor')
    }
    const disable = () => {
      if (!active) return
      active = false
      document.body.classList.remove('has-cursor')
      dot.style.opacity = ring.style.opacity = '0'
    }

    const onMouseMove = (e: MouseEvent) => {
      enable()
      dot.style.opacity = ring.style.opacity = '1'
      mx = e.clientX
      my = e.clientY
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`
      if (!smooth) ring.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    if (smooth) {
      const loop = () => {
        rx += (mx - rx) * 0.2
        ry += (my - ry) * 0.2
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`
        rafId = requestAnimationFrame(loop)
      }
      rafId = requestAnimationFrame(loop)
    }

    const hoverSel = 'a, button, input, textarea, [data-tilt], .skill-tag'
    const onMouseOver = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.add('is-hover')
    }
    const onMouseOut = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.remove('is-hover')
    }
    const onMouseDown = () => ring.classList.add('is-down')
    const onMouseUp = () => ring.classList.remove('is-down')
    const onDocMouseLeave = () => {
      dot.style.opacity = ring.style.opacity = '0'
    }

    document.addEventListener('mouseover', onMouseOver)
    document.addEventListener('mouseout', onMouseOut)
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mouseleave', onDocMouseLeave)
    window.addEventListener('blur', disable)
    window.addEventListener('touchstart', disable, { passive: true })

    onUnmounted(() => {
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('mouseout', onMouseOut)
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('mouseleave', onDocMouseLeave)
      window.removeEventListener('blur', disable)
      window.removeEventListener('touchstart', disable)
      if (rafId) cancelAnimationFrame(rafId)
    })
  })

  return { dotRef, ringRef }
}
