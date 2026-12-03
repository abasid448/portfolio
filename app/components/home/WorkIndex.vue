<script setup lang="ts">
import { caseStudyFor } from '~/data/case-studies'
import type { Project } from '~/types/content'

/**
 * The rest of the work as an index: one row per project, each a native <details>
 * disclosure. Collapsed rows show the essentials; opening one shows the full record.
 */
defineProps<{ projects: readonly Project[]; sectionNumber: string; startAt: number }>()

const STACK_PREVIEW_COUNT = 3
</script>

<template>
  <ol class="border-t border-line">
    <li v-for="(project, i) in projects" :key="project.slug" class="border-b border-line transition-colors duration-(--dur-fast) hover:border-line-strong">
      <details class="disclosure group">
        <summary
          class="grid grid-cols-[2.75rem_minmax(0,1fr)_1.25rem] items-baseline gap-x-4 py-5 md:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,13rem)_8rem_1.25rem] md:gap-x-(--gutter) md:py-6"
        >
          <span class="meta text-faint">{{ sectionNumber }}.{{ i + startAt }}</span>
          <span class="min-w-0">
            <span class="block text-heading transition-transform duration-(--dur-fast) group-hover:translate-x-2">
              {{ project.title }}<span v-if="project.alias" class="meta ml-3 align-middle text-faint">{{ project.alias }}</span>
            </span>
            <span class="mt-2 flex flex-wrap gap-x-4 md:hidden">
              <StatusMark v-if="project.status" :status="project.status" />
              <span class="meta text-muted">{{ project.involvement }}</span>
            </span>
          </span>
          <span class="meta hidden truncate text-muted md:block">{{ project.stack.slice(0, STACK_PREVIEW_COUNT).join(' · ') }}</span>
          <span class="hidden md:block">
            <StatusMark v-if="project.status" :status="project.status" />
            <span v-else class="meta text-muted">{{ project.involvement }}</span>
          </span>
          <Icon name="plus" class="self-center justify-self-end text-muted transition-transform duration-(--dur-base) group-open:rotate-45" />
        </summary>

        <div class="grid gap-x-(--gutter) gap-y-6 pb-8 md:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,21rem)] md:pb-10">
          <p class="measure text-muted md:col-start-2">{{ project.description }}</p>
          <SpecTable
            :rows="[
              { label: 'Role', value: project.involvement },
              { label: 'For', value: project.context },
              { label: 'Platform', value: project.category },
              { label: 'Stack', value: project.stack.join(', ') },
            ]"
          />
          <ul v-if="project.links?.length || caseStudyFor(project.slug)" class="flex flex-wrap gap-x-7 gap-y-3 md:col-start-2">
            <li v-if="caseStudyFor(project.slug)">
              <ArrowLink :to="`/work/${project.slug}`">Read the case study</ArrowLink>
            </li>
            <li v-for="link in project.links" :key="link.href">
              <ArrowLink :href="link.href" external>{{ link.label }}</ArrowLink>
            </li>
          </ul>
        </div>
      </details>
    </li>
  </ol>
</template>
