<script setup lang="ts">
import { caseStudyFor } from '~/data/case-studies'
import { figureFor } from '~/data/figures'
import type { Project } from '~/types/content'
import type { SpecRow } from '~/types/ui'

const props = defineProps<{ project: Project; number: string; sectionNumber: string }>()

const study = caseStudyFor(props.project.slug)
const figure = figureFor(props.project.slug)
const rows: SpecRow[] = [
  { label: 'Role', value: props.project.involvement },
  { label: 'For', value: props.project.context },
  ...(props.project.status ? [{ label: 'Status', slot: 'status' }] : []),
  { label: 'Platform', value: props.project.category },
  { label: 'Stack', value: props.project.stack.join(', ') },
]
</script>

<!-- The flagship project as a full-width plate: figure on the left, spec sheet on the right. -->
<template>
  <article :aria-labelledby="`${project.slug}-title`" class="grid gap-x-(--gutter) gap-y-10 lg:grid-cols-10">
    <div v-if="figure" class="lg:col-span-6" :style="{ viewTransitionName: `project-${project.slug}` }">
      <LayerDiagram :figure="figure" :number="`${sectionNumber}.1`" />
    </div>

    <div :class="figure ? 'lg:col-span-4' : 'lg:col-span-6'">
      <p class="meta text-faint">{{ number }}</p>
      <h3 :id="`${project.slug}-title`" class="mt-2 text-heading">{{ project.title }}</h3>
      <p class="mt-4 text-muted">{{ project.description }}</p>

      <SpecTable :rows="rows" class="mt-8">
        <template #status>
          <StatusMark v-if="project.status" :status="project.status" />
        </template>
      </SpecTable>

      <p v-if="study" class="mt-8">
        <ArrowLink :to="`/work/${project.slug}`">Read the case study</ArrowLink>
      </p>
    </div>
  </article>
</template>
