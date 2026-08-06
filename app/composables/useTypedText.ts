export function useTypedText(words: string[]) {
  const text = ref('')

  onMounted(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || !words.length) {
      text.value = words[0] ?? ''
      return
    }

    let wordIndex = 0
    let charIndex = 0
    let deleting = false
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      const word = words[wordIndex]
      if (word === undefined) return
      text.value = word.slice(0, charIndex)

      if (!deleting && charIndex < word.length) {
        charIndex++
        timer = setTimeout(tick, 85)
      } else if (!deleting && charIndex === word.length) {
        deleting = true
        timer = setTimeout(tick, 1600)
      } else if (deleting && charIndex > 0) {
        charIndex--
        timer = setTimeout(tick, 40)
      } else {
        deleting = false
        wordIndex = (wordIndex + 1) % words.length
        timer = setTimeout(tick, 250)
      }
    }
    tick()

    onUnmounted(() => clearTimeout(timer))
  })

  return { text }
}
