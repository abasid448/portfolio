<script setup lang="ts">
const { scrolled, progress, showBackToTop } = useScrollState()
</script>

<template>
  <div>
    <IconSprite />
    <TheHeader :scrolled="scrolled" :progress="progress" />
    <main>
      <HeroSection />
    </main>
    <TheFooter />
    <BackToTop :show="showBackToTop" />
  </div>
</template>
