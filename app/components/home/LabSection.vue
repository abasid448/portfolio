<script setup lang="ts">
import { exeglyph, moreExperimentsHref } from '~/data/lab'
</script>

<template>
  <PageSection
    id="lab"
    title="Engineering lab"
    lede="Tools and experiments outside the day job. Status is stated plainly: most of it is unfinished."
  >
    <div class="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
      <h3 class="text-heading">
        {{ exeglyph.title }}
        <span class="block text-lead text-muted md:inline md:pl-3">{{ exeglyph.tagline }}</span>
      </h3>
      <span class="meta text-faint">{{ exeglyph.visibility }}</span>
    </div>

    <div style="view-transition-name: lab-exeglyph">
      <LazyLabInstrument hydrate-on-visible />
    </div>

    <div class="mt-10 grid gap-x-(--gutter) gap-y-6 lg:grid-cols-10">
      <p class="measure text-muted lg:col-span-6">{{ exeglyph.summary }}</p>
      <ul class="grid content-start gap-3 lg:col-span-4 lg:justify-self-end">
        <li><ArrowLink to="/lab/exeglyph">Read about Exeglyph</ArrowLink></li>
        <li><ArrowLink :href="moreExperimentsHref" external>Smaller experiments on GitHub</ArrowLink></li>
      </ul>
    </div>
  </PageSection>
</template>
