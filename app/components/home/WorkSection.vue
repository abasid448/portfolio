<script setup lang="ts">
import { homeSection } from '~/data/navigation'
import { featuredProject, indexedProjects } from '~/data/projects'

const number = homeSection('work').number
</script>

<template>
  <PageSection id="work" title="Selected work" lede="Android first, with the web consoles and API work that grew around it.">
    <WorkFeature v-if="featuredProject" :project="featuredProject" :number="`${number}.1`" :section-number="number" />
    <WorkIndex :projects="indexedProjects" :section-number="number" :start-at="featuredProject ? 2 : 1" class="mt-20 md:mt-28" />
  </PageSection>
</template>
