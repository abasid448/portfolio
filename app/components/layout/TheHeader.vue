<script setup lang="ts">
import { navSections, sectionForPath } from '~/data/navigation'

const route = useRoute()
const activeHomeSection = useActiveSection()
const current = computed(() => (route.path === '/' ? activeHomeSection.value : (sectionForPath(route.path) ?? '')))

const palette = useCommandPalette()
const shortcut = useShortcutLabel('K')

// A zero-height marker at the very top of the document: once it leaves the viewport the
// page has scrolled, and the header gains its hairline. No scroll listener needed.
const sentinel = useTemplateRef<HTMLElement>('sentinel')
const scrolled = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!sentinel.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    scrolled.value = entry ? !entry.isIntersecting : false
  })
  observer.observe(sentinel.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="sentinel" class="pointer-events-none absolute top-0 h-px w-px" aria-hidden="true" />
  <header
    class="sticky top-0 z-30 border-b bg-bg transition-colors duration-(--dur-fast)"
    :class="scrolled ? 'border-line' : 'border-transparent'"
  >
    <div class="page-container flex h-(--header-height) items-center justify-between gap-6">
      <Wordmark />

      <nav aria-label="Primary" class="hidden md:block">
        <ul class="flex items-center gap-1">
          <li v-for="section in navSections" :key="section.id">
            <NuxtLink
              :to="{ path: '/', hash: `#${section.id}` }"
              :aria-current="current === section.id ? 'true' : undefined"
              class="relative px-3 py-2 text-small transition-colors duration-(--dur-fast)"
              :class="current === section.id ? 'text-fg' : 'text-muted hover:text-fg'"
            >
              {{ section.label }}
              <span
                class="absolute inset-x-3 -bottom-px h-px origin-left bg-accent transition-transform duration-(--dur-base)"
                :class="current === section.id ? 'scale-x-100' : 'scale-x-0'"
                aria-hidden="true"
              />
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="flex items-center gap-4 md:gap-5">
        <button
          type="button"
          aria-haspopup="dialog"
          class="hit-area inline-flex items-center gap-2 text-small text-muted transition-colors duration-(--dur-fast) hover:text-fg"
          @click="palette.show()"
        >
          <Icon name="search" />
          <span>Search</span>
          <kbd class="meta hidden rounded-sm border border-line px-1.5 py-0.5 text-muted md:inline">{{ shortcut }}</kbd>
        </button>
        <div class="hidden md:flex"><ThemeToggle /></div>
        <MobileMenu class="md:hidden" :current="current" />
      </div>
    </div>
  </header>
</template>
