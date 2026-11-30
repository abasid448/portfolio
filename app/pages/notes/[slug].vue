<script setup lang="ts">
import { noteBySlug, readingMinutes } from '~/data/notes'

const route = useRoute()
const note = noteBySlug(String(route.params.slug))

if (!note) {
  throw createError({ statusCode: 404, statusMessage: 'Note not found', fatal: true })
}

usePageSeo({ title: note.title, description: note.summary, path: `/notes/${note.slug}`, type: 'article' })
</script>

<template>
  <article v-if="note">
    <DraftBanner v-if="note.draft" />
    <DetailHeader section="notes" crumb="Note" :title="note.title" :lede="note.summary">
      <p class="meta mt-8 flex flex-wrap gap-x-6 gap-y-1 text-faint">
        <span>Published <time :datetime="note.published">{{ formatDay(note.published) }}</time></span>
        <span v-if="note.updated">Updated <time :datetime="note.updated">{{ formatDay(note.updated) }}</time></span>
        <span>{{ readingMinutes(note) }} min read</span>
        <span>{{ note.tags.join(' · ') }}</span>
      </p>
    </DetailHeader>

    <div class="page-container page-grid border-t border-line pt-12 pb-(--section-space) md:pt-16">
      <div class="col-span-full lg:col-start-3 lg:col-end-10">
        <ContentBlocks :blocks="note.blocks" />
        <footer class="measure mt-16 grid gap-3 border-t border-line pt-6">
          <p v-if="note.source" class="meta text-faint">Source: {{ note.source }}</p>
          <p v-if="note.related"><ArrowLink :to="note.related.to">{{ note.related.label }}</ArrowLink></p>
        </footer>
      </div>
    </div>
  </article>
</template>
