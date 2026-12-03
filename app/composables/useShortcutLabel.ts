/**
 * "⌘K" on Apple platforms, "Ctrl K" elsewhere. The server renders the Apple form; the
 * client corrects it after mount, so hydration output always matches.
 */
export function useShortcutLabel(key: string) {
  const label = ref(`⌘${key}`)
  onMounted(() => {
    const apple = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
    label.value = apple ? `⌘${key}` : `Ctrl ${key}`
  })
  return label
}
