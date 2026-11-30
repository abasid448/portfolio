export function useScrollSpy(ids: string[]) {
  const activeId = ref('')

  onMounted(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (!sections.length || !('IntersectionObserver' in window)) return

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activeId.value = entry.target.id
        })
      },
      { threshold: 0.5, rootMargin: '-20% 0px -40% 0px' },
    )
    sections.forEach((s) => io.observe(s))

    onUnmounted(() => io.disconnect())
  })

  return { activeId }
}
