<script setup lang="ts">
import geistFontUrl from '~/assets/fonts/geist-latin-wght.woff2?url'

useHead({
  link: [
    // The text face is needed for the first paint; the mono face can arrive later.
    { rel: 'preload', href: geistFontUrl, as: 'font', type: 'font/woff2', crossorigin: '' },
    { rel: 'icon', href: publicPath('/favicon.svg'), type: 'image/svg+xml' },
    { rel: 'icon', href: publicPath('/favicon.ico'), sizes: '32x32' },
    { rel: 'apple-touch-icon', href: publicPath('/apple-touch-icon.png') },
  ],
})

useCommandPaletteShortcuts()
const palette = useCommandPalette()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <SkipLink />
    <IconSprite />
    <TheHeader />
    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </main>
    <TheFooter />
    <LazyCommandPalette v-if="palette.requested.value" />
    <NuxtAnnouncer />
    <NuxtRouteAnnouncer />
  </div>
</template>
