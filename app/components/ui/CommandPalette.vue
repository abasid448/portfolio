<script setup lang="ts">
import { paletteGroupOrder, type PaletteItem } from '~/composables/usePaletteItems'

/**
 * ⌘K / Ctrl+K: jump to any section, project, note or action. A native modal <dialog>
 * (focus containment, Escape, inert page) wrapping the WAI-ARIA combobox + listbox
 * pattern. Loaded lazily the first time it is opened.
 */
const { open, hide } = useCommandPalette()
const items = usePaletteItems()

const uid = useId()
const listboxId = `${uid}-listbox`
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const input = useTemplateRef<HTMLInputElement>('input')
const query = ref('')
const activeIndex = ref(0)
let returnFocus: HTMLElement | null = null

// With no query, groups keep their fixed order. With a query, the group holding the best
// match comes first, so Enter always runs the strongest result.
const groups = computed(() => {
  const scored = paletteGroupOrder
    .map((group, order) => {
      const entries = items
        .filter((item) => item.group === group)
        .map((item) => ({ item, score: scoreMatch(item, query.value) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
      return { group, order, best: entries[0]?.score ?? 0, items: entries.map((entry) => entry.item) }
    })
    .filter((g) => g.items.length > 0)
  if (query.value.trim()) scored.sort((a, b) => b.best - a.best || a.order - b.order)
  return scored
})

const flat = computed(() => groups.value.flatMap((g) => g.items))
const optionId = (item: PaletteItem) => `${uid}-option-${item.id}`
const activeItem = computed(() => flat.value[activeIndex.value])

watch(query, () => {
  activeIndex.value = 0
})

watch(activeIndex, async () => {
  await nextTick()
  if (activeItem.value) document.getElementById(optionId(activeItem.value))?.scrollIntoView({ block: 'nearest' })
})

function show() {
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  query.value = ''
  activeIndex.value = 0
  if (!dialog.value?.open) dialog.value?.showModal()
  nextTick(() => input.value?.focus())
}

function dismiss() {
  if (dialog.value?.open) dialog.value.close()
}

watch(open, (isOpen) => (isOpen ? show() : dismiss()))
onMounted(() => {
  if (open.value) show()
})

function onClose() {
  hide()
  returnFocus?.focus()
  returnFocus = null
}

function onDialogClick(event: MouseEvent) {
  if (event.target === dialog.value) dismiss()
}

async function run(item: PaletteItem) {
  dismiss()
  await nextTick()
  await item.run()
}

function onKeydown(event: KeyboardEvent) {
  const count = flat.value.length
  if (!count) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % count
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + count) % count
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (activeItem.value) run(activeItem.value)
  }
}
</script>

<template>
  <dialog ref="dialog" class="palette overlay" aria-label="Search the site" @close="onClose" @click="onDialogClick">
    <div class="flex max-h-full flex-col">
      <div class="flex items-center gap-3 border-b border-line px-4">
        <Icon name="search" class="text-muted" />
        <input
          ref="input"
          v-model="query"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          :aria-controls="listboxId"
          :aria-activedescendant="activeItem ? optionId(activeItem) : undefined"
          aria-label="Search pages and actions"
          placeholder="Search pages and actions"
          autocomplete="off"
          spellcheck="false"
          class="h-14 w-full min-w-0 bg-transparent text-body text-fg outline-none placeholder:text-muted"
          @keydown="onKeydown"
        >
        <button type="button" class="meta hit-area rounded-sm border border-line px-1.5 py-0.5 text-muted hover:text-fg" @click="dismiss">
          esc
        </button>
      </div>

      <div :id="listboxId" role="listbox" aria-label="Results" class="min-h-0 flex-1 overflow-y-auto p-2">
        <div
          v-for="g in groups"
          :key="g.group"
          role="group"
          :aria-labelledby="`${uid}-group-${g.group.replace(/\s+/g, '-')}`"
        >
          <p :id="`${uid}-group-${g.group.replace(/\s+/g, '-')}`" role="presentation" class="meta px-3 pt-3 pb-1.5 text-muted">
            {{ g.group }}
          </p>
          <div
            v-for="item in g.items"
            :id="optionId(item)"
            :key="item.id"
            role="option"
            :aria-selected="activeItem?.id === item.id"
            class="relative flex cursor-pointer items-baseline justify-between gap-4 rounded-sm px-3 py-2.5"
            :class="activeItem?.id === item.id ? 'bg-surface text-fg' : 'text-fg'"
            @click="run(item)"
            @pointermove="activeIndex = flat.indexOf(item)"
          >
            <span
              v-if="activeItem?.id === item.id"
              class="absolute inset-y-2 left-0 w-0.5 bg-accent"
              aria-hidden="true"
            />
            <span class="truncate">{{ item.label }}</span>
            <span v-if="item.hint" class="meta shrink-0 truncate text-muted">{{ item.hint }}</span>
          </div>
        </div>
        <p v-if="!flat.length" class="px-3 py-8 text-small text-muted">Nothing matches “{{ query }}”.</p>
      </div>

      <p class="meta flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-4 py-3 text-muted" aria-hidden="true">
        <span>↑ ↓ move</span><span>↵ open</span><span>esc close</span>
      </p>
      <p class="sr-only" aria-live="polite">{{ flat.length }} {{ flat.length === 1 ? 'result' : 'results' }}</p>
    </div>
  </dialog>
</template>

<style scoped>
.palette {
  margin: 12dvh auto auto;
  width: min(40rem, calc(100% - 2rem));
  max-width: none;
  max-height: min(36rem, 76dvh);
  padding: 0;
  overflow: hidden;
  background-color: var(--bg);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-overlay);
}

@media (width < 48rem) {
  .palette {
    margin: 0;
    width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    border: 0;
    border-radius: 0;
  }
}
</style>
