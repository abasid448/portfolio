<script setup lang="ts">
import { exeglyph } from '~/data/lab'
import { sampleGraph } from '~/data/samples'
import type { SpecRow } from '~/types/ui'

const rows: SpecRow[] = [
  { label: 'Status', slot: 'status' },
  { label: 'Stage', value: exeglyph.stage },
  { label: 'Source', value: exeglyph.visibility },
  ...exeglyph.stack.map((s) => ({ label: s.label, value: s.items.join(', ') })),
]

const screenshots = exeglyph.screenshots.map((shot) => ({ ...shot, src: publicPath(shot.src) }))
const [lead, ...rest] = screenshots

usePageSeo({
  title: 'Exeglyph',
  description: `${exeglyph.tagline}. ${exeglyph.summary}`,
  path: '/lab/exeglyph',
  image: '/og/exeglyph.png',
  type: 'article',
})
</script>

<template>
  <article>
    <DetailHeader section="lab" crumb="Exeglyph" :title="exeglyph.title" :lede="exeglyph.tagline">
      <p class="measure mt-6 text-muted">{{ exeglyph.summary }}</p>
      <SpecTable :rows="rows" class="measure mt-10">
        <template #status><StatusMark :status="exeglyph.status" /></template>
      </SpecTable>
    </DetailHeader>

    <figure v-if="lead" class="page-container" style="view-transition-name: lab-exeglyph">
      <img
        :src="lead.src"
        :width="lead.width"
        :height="lead.height"
        :alt="lead.alt"
        decoding="async"
        class="block h-auto w-full border border-line-strong"
      >
      <figcaption class="meta mt-3 text-faint">Fig. 1 — {{ lead.caption }}</figcaption>
    </figure>

    <div class="page-container page-grid gap-y-24 pt-24 pb-(--section-space)">
      <section aria-labelledby="why" class="col-span-full lg:col-start-3 lg:col-end-10">
        <h2 id="why" class="text-heading">Why</h2>
        <p class="measure mt-6">{{ exeglyph.problem }}</p>
      </section>

      <section aria-labelledby="principles" class="col-span-full lg:col-start-3 lg:col-end-13">
        <h2 id="principles" class="text-heading">Principles</h2>
        <ul class="mt-8 grid gap-x-(--gutter) gap-y-8 border-t border-line pt-8 md:grid-cols-3">
          <li v-for="principle in exeglyph.principles" :key="principle.title">
            <h3 class="font-medium">{{ principle.title }}</h3>
            <p class="mt-2 text-small text-muted">{{ principle.text }}</p>
          </li>
        </ul>
      </section>

      <section aria-labelledby="status" class="col-span-full lg:col-start-3 lg:col-end-13">
        <h2 id="status" class="text-heading">Where it stands</h2>
        <div class="mt-8 grid gap-x-(--gutter) gap-y-10 border-t border-line pt-8 md:grid-cols-3">
          <div>
            <h3 class="meta text-faint">Works today</h3>
            <ul class="mt-4 grid gap-2.5 text-small">
              <li v-for="item in exeglyph.worksToday" :key="item">{{ item }}</li>
            </ul>
          </div>
          <div>
            <h3 class="meta text-faint">In progress</h3>
            <ul class="mt-4 grid gap-2.5 text-small">
              <li v-for="item in exeglyph.inProgress" :key="item">{{ item }}</li>
            </ul>
          </div>
          <div>
            <h3 class="meta text-faint">Planned</h3>
            <ul class="mt-4 grid gap-2.5 text-small text-muted">
              <li v-for="item in exeglyph.planned" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="architecture" class="col-span-full lg:col-start-3 lg:col-end-13">
        <h2 id="architecture" class="text-heading">Architecture</h2>
        <p class="measure mt-6 text-muted">
          A pnpm monorepo. The web app may import only the shared contracts and the pure graph package, and ESLint stops it
          reaching into server code. The server composes the indexer and the analyzer.
        </p>
        <div class="mt-8 grid gap-x-(--gutter) gap-y-8 lg:grid-cols-10">
          <dl class="border-t border-line lg:col-span-6">
            <div v-for="pkg in exeglyph.packages" :key="pkg.name" class="grid gap-1 border-b border-line py-3 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-4">
              <dt class="meta pt-0.5">{{ pkg.name }}</dt>
              <dd class="text-small text-muted">{{ pkg.role }}</dd>
            </div>
          </dl>
          <div class="lg:col-span-4">
            <h3 class="meta text-faint">Dependency direction</h3>
            <ul class="meta mt-4 grid gap-2">
              <li v-for="rule in exeglyph.dependencyRules" :key="rule">{{ rule }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="decisions" class="col-span-full lg:col-start-3 lg:col-end-13">
        <h2 id="decisions" class="text-heading">Decisions</h2>
        <p class="measure mt-6 text-muted">Each one is an architecture decision record in the repository.</p>
        <ol class="mt-8 border-t border-line">
          <li
            v-for="decision in exeglyph.decisions"
            :key="decision.id"
            class="grid gap-x-(--gutter) gap-y-1 border-b border-line py-4 md:grid-cols-[6rem_minmax(0,1fr)_7rem]"
          >
            <span class="meta text-faint">ADR {{ decision.id }}</span>
            <span class="text-small">{{ decision.title }}</span>
            <span class="meta text-faint md:text-right">{{ decision.planned ? 'planned' : 'in effect' }}</span>
          </li>
        </ol>
      </section>

      <section aria-labelledby="uncertainty" class="col-span-full lg:col-start-3 lg:col-end-13">
        <h2 id="uncertainty" class="text-heading">Saying what it can’t know</h2>
        <p class="measure mt-6 text-muted">
          Static analysis can’t follow dynamic dispatch, DI containers, event emitters or string-keyed calls. Exeglyph labels every
          relationship as confirmed, inferred or unresolved instead of guessing. The figure below shows the idea on a made-up API.
        </p>
        <figure class="mt-10 border border-line-strong bg-surface p-4 md:p-6">
          <div class="bg-bg p-4 md:p-6">
            <DependencyGraph :graph="sampleGraph" />
          </div>
          <figcaption class="meta mt-4 text-muted">
            Fig. 2 — Sample data: a fictional API, not Exeglyph output. Select a file to trace its dependencies.
          </figcaption>
        </figure>
      </section>

      <section v-if="rest.length" aria-labelledby="screens" class="col-span-full lg:col-start-3 lg:col-end-13">
        <h2 id="screens" class="text-heading">Screens</h2>
        <div class="mt-8 grid gap-x-(--gutter) gap-y-12">
          <figure v-for="(shot, i) in rest" :key="shot.src">
            <img
              :src="shot.src"
              :width="shot.width"
              :height="shot.height"
              :alt="shot.alt"
              loading="lazy"
              decoding="async"
              class="block h-auto w-full border border-line-strong"
            >
            <figcaption class="meta mt-3 text-faint">Fig. {{ i + 3 }} — {{ shot.caption }}</figcaption>
          </figure>
        </div>
      </section>
    </div>
  </article>
</template>
