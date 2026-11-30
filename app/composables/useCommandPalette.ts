/**
 * Open state for the command palette. `requested` flips once, on first open, and is what
 * mounts the lazily loaded palette component; until then its code isn't downloaded.
 */
export function useCommandPalette() {
  const open = useState<boolean>('palette-open', () => false)
  const requested = useState<boolean>('palette-requested', () => false)

  function show() {
    requested.value = true
    open.value = true
  }

  function hide() {
    open.value = false
  }

  return { open, requested, show, hide }
}

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** Registers ⌘K / Ctrl+K (toggle) and "/" (open). Call once, from the layout. */
export function useCommandPaletteShortcuts() {
  const { open, show, hide } = useCommandPalette()

  function onKeydown(event: KeyboardEvent) {
    const modifier = event.metaKey || event.ctrlKey
    if (modifier && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (open.value) hide()
      else show()
      return
    }
    if (event.key === '/' && !modifier && !event.altKey && !open.value && !isEditable(event.target)) {
      event.preventDefault()
      show()
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
}
