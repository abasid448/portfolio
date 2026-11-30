<script setup lang="ts">
import { navSections } from '~/data/navigation'
import { site, profile } from '~/data/site'

/**
 * The small-screen menu: a native modal <dialog>, so the browser handles focus
 * containment, Escape, and making the page behind it inert. Focus returns to the
 * Menu button on close.
 */
defineProps<{ current: string }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const isOpen = ref(false)
const route = useRoute()

const resumeHref = publicPath(site.resume.path)
const github = profile('github')
const linkedin = profile('linkedin')

function open() {
  dialog.value?.showModal()
  isOpen.value = true
}

function close() {
  dialog.value?.close()
}

function onClose() {
  isOpen.value = false
  trigger.value?.focus()
}

// Clicks on the backdrop land on the <dialog> element itself.
function onDialogClick(event: MouseEvent) {
  if (event.target === dialog.value) close()
}

watch(() => route.fullPath, close)
</script>

<template>
  <div>
    <button
      ref="trigger"
      type="button"
      class="hit-area text-small text-muted transition-colors duration-(--dur-fast) hover:text-fg"
      aria-haspopup="dialog"
      aria-controls="mobile-menu"
      :aria-expanded="isOpen"
      @click="open"
    >
      Menu
    </button>

    <dialog
      id="mobile-menu"
      ref="dialog"
      aria-label="Menu"
      class="overlay fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-bg p-0"
      @close="onClose"
      @click="onDialogClick"
    >
      <div class="page-container flex min-h-full flex-col pb-10">
        <div class="flex h-(--header-height) items-center justify-between">
          <Wordmark />
          <button type="button" class="hit-area text-small text-muted hover:text-fg" autofocus @click="close">Close</button>
        </div>

        <nav aria-label="Menu" class="mt-10">
          <ol class="border-t border-line">
            <li v-for="section in navSections" :key="section.id" class="border-b border-line">
              <NuxtLink
                :to="{ path: '/', hash: `#${section.id}` }"
                :aria-current="current === section.id ? 'true' : undefined"
                class="flex items-baseline gap-5 py-4 text-heading"
                @click="close"
              >
                <span class="meta text-faint">{{ section.number }}</span>
                <span :class="current === section.id && 'text-accent'">{{ section.label }}</span>
              </NuxtLink>
            </li>
          </ol>
        </nav>

        <ul class="mt-10 grid gap-4 text-body">
          <li><ArrowLink :href="resumeHref" download>{{ site.resume.label }}</ArrowLink></li>
          <li><ArrowLink :href="`mailto:${site.email}`">Email</ArrowLink></li>
          <li><ArrowLink :href="github.href" external>{{ github.label }}</ArrowLink></li>
          <li><ArrowLink :href="linkedin.href" external>{{ linkedin.label }}</ArrowLink></li>
        </ul>

        <div class="mt-auto pt-10">
          <ThemeToggle show-label />
        </div>
      </div>
    </dialog>
  </div>
</template>
