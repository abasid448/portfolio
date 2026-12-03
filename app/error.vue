<script setup lang="ts">
import type { NuxtError } from '#app'
import { site } from '~/data/site'

const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)
const palette = useCommandPalette()
const shortcut = useShortcutLabel('K')

useSeoMeta({
  title: () => `${notFound.value ? 'Not found' : 'Something went wrong'} — ${site.name}`,
  robots: 'noindex',
})
</script>

<template>
  <NuxtLayout>
    <section class="page-container page-grid section-space gap-y-8" aria-labelledby="error-title">
      <p class="rail-label col-span-full lg:col-span-2">Error {{ error.statusCode }}</p>
      <div class="col-span-full lg:col-start-3 lg:col-end-11">
        <h1 id="error-title" class="text-title">
          {{ notFound ? 'Nothing at this address.' : 'Something broke on this page.' }}
        </h1>
        <p class="measure mt-6 text-lead text-muted">
          {{
            notFound
              ? 'The link may be old, or the page may have moved. These still work:'
              : 'It’s not you. Try one of these instead:'
          }}
        </p>
        <ul class="mt-10 flex flex-wrap gap-x-8 gap-y-3">
          <li><ArrowLink to="/">Home</ArrowLink></li>
          <li><ArrowLink :to="{ path: '/', hash: '#work' }">Selected work</ArrowLink></li>
          <li><ArrowLink to="/lab/exeglyph">Exeglyph</ArrowLink></li>
          <li>
            <button type="button" class="group inline-flex items-center gap-2" @click="palette.show()">
              <span class="link-draw">Search</span>
              <kbd class="meta rounded-sm border border-line px-1.5 py-0.5 text-muted">{{ shortcut }}</kbd>
            </button>
          </li>
        </ul>
      </div>
    </section>
  </NuxtLayout>
</template>
