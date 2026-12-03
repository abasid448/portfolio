<script setup lang="ts">
import { readingMinutes, visibleNotes } from '~/data/notes'

const NOTES_ON_HOME = 3
const notes = visibleNotes.slice(0, NOTES_ON_HOME)
</script>

<template>
  <PageSection id="notes" title="Engineering notes" lede="Write-ups of technical decisions, mostly from my own projects.">
    <ol class="border-t border-line">
      <li v-for="note in notes" :key="note.slug" class="border-b border-line">
        <NuxtLink
          :to="`/notes/${note.slug}`"
          class="group grid gap-x-(--gutter) gap-y-2 py-6 md:grid-cols-[8rem_minmax(0,1fr)_6rem] md:items-baseline"
        >
          <span class="meta text-faint">
            <time :datetime="note.published">{{ formatDay(note.published) }}</time>
          </span>
          <span>
            <span class="block text-heading transition-transform duration-(--dur-fast) group-hover:translate-x-2">
              {{ note.title }}
              <span v-if="note.draft" class="meta ml-2 align-middle text-accent">draft</span>
            </span>
            <span class="mt-2 block text-muted">{{ note.summary }}</span>
          </span>
          <span class="meta text-faint md:text-right">{{ readingMinutes(note) }} min read</span>
        </NuxtLink>
      </li>
    </ol>
  </PageSection>
</template>
