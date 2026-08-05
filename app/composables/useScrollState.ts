export function useScrollState() {
  const scrolled = ref(false)
  const progress = ref(0)
  const showBackToTop = ref(false)

  onMounted(() => {
    let docHeight = 0
    const measure = () => {
      docHeight = document.documentElement.scrollHeight - window.innerHeight
    }
    measure()
    window.addEventListener('resize', measure, { passive: true })

    let ticking = false
    const update = () => {
      ticking = false
      const y = window.scrollY
      scrolled.value = y > 40
      showBackToTop.value = y > 500
      progress.value = docHeight > 0 ? (y / docHeight) * 100 : 0
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()

    onUnmounted(() => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
    })
  })

  return { scrolled, progress, showBackToTop }
}
