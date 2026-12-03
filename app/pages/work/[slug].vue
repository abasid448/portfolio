<script setup lang="ts">
import { caseStudyFor } from '~/data/case-studies'
import { figureFor } from '~/data/figures'
import { projectBySlug, projects } from '~/data/projects'
import { caseSectionOrder, type CaseSectionId } from '~/types/content'
import type { SpecRow } from '~/types/ui'

const route = useRoute()
const slug = String(route.params.slug)
const project = projectBySlug(slug)
const study = caseStudyFor(slug)
const figure = figureFor(slug)

if (!project || !study) {
  throw createError({ statusCode: 404, statusMessage: 'Case study not found', fatal: true })
}

const sectionTitles: Record<CaseSectionId, string> = {
  overview: 'Overview',
  problem: 'The problem',
  role: 'My role',
  architecture: 'Architecture',
  technology: 'Technology choices',
  implementation: 'Implementation',
  challenges: 'Challenges',
  tradeoffs: 'Trade-offs',
  outcomes: 'Outcomes',
  lessons: 'Lessons learned',
}

// Only sections with content exist on the page, in the brief's order.
const sections = caseSectionOrder
  .filter((id) => (study.sections[id]?.length ?? 0) > 0)
  .map((id) => ({ id, title: sectionTitles[id], blocks: study.sections[id] ?? [] }))

const active = useScrollSpy(
  sections.map((s) => s.id),
  'case-section',
)

const rows: SpecRow[] = [
  { label: 'Role', value: project.involvement },
  { label: 'For', value: project.context },
  ...(project.status ? [{ label: 'Status', slot: 'status' }] : []),
  { label: 'Platform', value: project.category },
  { label: 'Stack', value: project.stack.join(', ') },
]

const next = projects.filter((p) => caseStudyFor(p.slug) && p.slug !== slug)[0]

usePageSeo({ title: project.title, description: project.summary, path: `/work/${project.slug}`, type: 'article' })
</script>

<template>
  <article v-if="project && study">
    <DraftBanner v-if="study.draft" />
    <DetailHeader section="work" crumb="Case study" :title="project.title" :lede="project.summary">
      <SpecTable :rows="rows" class="measure mt-10">
        <template #status>
          <StatusMark v-if="project.status" :status="project.status" />
        </template>
      </SpecTable>
    </DetailHeader>

    <div class="page-container page-grid gap-y-16 border-t border-line pt-16 pb-(--section-space)">
      <div
        v-if="figure"
        class="col-span-full lg:col-start-3 lg:col-end-13"
        :style="{ viewTransitionName: `project-${project.slug}` }"
      >
        <LayerDiagram :figure="figure" number="1" />
      </div>

      <nav aria-label="On this page" class="col-span-full hidden lg:col-span-2 lg:block lg:rail-sticky">
        <p class="rail-label">Contents</p>
        <ol class="mt-4 grid gap-2 text-small">
          <li v-for="section in sections" :key="section.id">
            <a
              :href="`#${section.id}`"
              class="transition-colors duration-(--dur-fast)"
              :class="active === section.id ? 'text-fg' : 'text-muted hover:text-fg'"
              :aria-current="active === section.id ? 'true' : undefined"
            >
              {{ section.title }}
            </a>
          </li>
        </ol>
      </nav>

      <div class="col-span-full grid gap-16 lg:col-start-3 lg:col-end-10">
        <section v-for="section in sections" :id="section.id" :key="section.id" :aria-labelledby="`${section.id}-title`">
          <h2 :id="`${section.id}-title`" class="text-heading">{{ section.title }}</h2>
          <ContentBlocks :blocks="section.blocks" class="mt-6" />
        </section>
      </div>

      <div v-if="next" class="col-span-full border-t border-line pt-8 lg:col-start-3">
        <p class="rail-label">Next</p>
        <p class="mt-3 text-heading"><ArrowLink :to="`/work/${next.slug}`">{{ next.title }}</ArrowLink></p>
      </div>
    </div>
  </article>
</template>
