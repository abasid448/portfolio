<script setup lang="ts">
const { scrolled, progress, showBackToTop } = useScrollState()
const { activeId } = useScrollSpy(['hero', 'about', 'skills', 'experience', 'projects', 'contact'])
</script>

<template>
  <div>
    <IconSprite />
    <CustomCursor />
    <TheHeader :scrolled="scrolled" :progress="progress" :active-id="activeId" />
    <main>
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ExperienceSection />
      <ProjectsSection />
      <ContactSection />
    </main>
    <TheFooter />
    <BackToTop :show="showBackToTop" />
  </div>
</template>
