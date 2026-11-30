<script setup lang="ts">
import { homeSections } from '~/data/navigation'
import { visibleNotes } from '~/data/notes'
import { site, profile } from '~/data/site'

usePageSeo({ description: site.description, path: '/' })

const { siteUrl } = useRuntimeConfig().public
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: site.name,
        jobTitle: site.role,
        ...(siteUrl ? { url: siteUrl } : {}),
        address: {
          '@type': 'PostalAddress',
          addressLocality: site.location.city,
          addressRegion: site.location.region,
          addressCountry: site.location.country,
        },
        sameAs: [profile('github').href, profile('linkedin').href],
      }),
    },
  ],
})

useScrollSpy(homeSections.map((s) => s.id))
</script>

<template>
  <div>
    <HomeHero />
    <WorkSection />
    <LabSection />
    <NotesSection v-if="visibleNotes.length" />
    <AboutSection />
    <ContactSection />
  </div>
</template>
