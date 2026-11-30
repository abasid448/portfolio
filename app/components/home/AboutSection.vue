<script setup lang="ts">
import { bio } from '~/data/about'
import { timeline } from '~/data/experience'
import { interests, skillGroups } from '~/data/skills'
</script>

<template>
  <PageSection id="about" title="About">
    <div class="grid gap-x-(--gutter) gap-y-20 lg:grid-cols-10">
      <div class="measure grid content-start gap-5 lg:col-span-5">
        <p
          v-for="(paragraph, i) in bio"
          :key="paragraph"
          :class="i === 0 ? 'text-lead' : 'text-muted'"
        >
          {{ paragraph }}
        </p>
      </div>

      <div class="lg:col-start-7 lg:col-span-4">
        <h3 class="rail-label">Experience and education</h3>
        <ol class="mt-5 border-t border-line">
          <li v-for="entry in timeline" :key="entry.title" class="border-b border-line py-5">
            <p class="meta text-faint">
              <time :datetime="entry.start">{{ formatPeriod(entry.start, entry.end) }}</time>
            </p>
            <p class="mt-1 font-medium">{{ entry.title }}</p>
            <p class="text-small text-muted">{{ entry.org }}</p>
            <ul class="mt-3 grid gap-2 text-small text-muted">
              <li v-for="point in entry.points" :key="point" class="grid grid-cols-[0.875rem_minmax(0,1fr)]">
                <span aria-hidden="true" class="text-faint">–</span>{{ point }}
              </li>
            </ul>
          </li>
        </ol>
      </div>

      <div class="lg:col-span-10">
        <h3 class="rail-label">Toolbox</h3>
        <div class="mt-5 grid gap-x-(--gutter) gap-y-10 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div v-for="group in skillGroups" :key="group.id">
            <h4 class="font-medium">{{ group.label }}</h4>
            <p class="meta mt-1 text-faint">{{ group.qualifier }}</p>
            <ul class="mt-4 grid gap-1.5 text-small text-muted">
              <li v-for="item in group.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="lg:col-span-10">
        <h3 class="rail-label">Interested in</h3>
        <ul class="mt-5 flex flex-wrap gap-x-3 gap-y-2 border-t border-line pt-6 text-lead">
          <li v-for="(interest, i) in interests" :key="interest">
            {{ interest }}<span v-if="i < interests.length - 1" class="text-faint" aria-hidden="true"> /</span>
          </li>
        </ul>
      </div>
    </div>
  </PageSection>
</template>
