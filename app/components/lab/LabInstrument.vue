<script setup lang="ts">
import { exeglyph } from '~/data/lab'
import { sampleGraph, sampleTrace } from '~/data/samples'

/**
 * The Lab's showcase, built like a small developer tool rather than a dashboard: a framed
 * window with three views. Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home/End,
 * automatic activation). Graph and trace use clearly labelled sample data.
 */
const tabs = [
  { id: 'overview', label: 'Overview', sample: false },
  { id: 'graph', label: 'Graph', sample: true },
  { id: 'trace', label: 'Trace', sample: true },
] as const

type TabId = (typeof tabs)[number]['id']

const captions: Record<TabId, string> = {
  overview: 'Exeglyph’s explorer, browsing its own repository. A real capture from the current build.',
  graph:
    'Sample data: a fictional API, labelled the way Exeglyph labels relationships. Not Exeglyph output: its file-level import graph is in progress, and call-level analysis like this is planned.',
  trace:
    'Sample data: how a traced request will be drawn. Runtime tracing in Exeglyph is planned, not built. Dashed bars are code between observed spans, inferred statically.',
}

const uid = useId()
const active = ref<TabId>('overview')
const tabList = useTemplateRef<HTMLElement>('tabList')

const screenshot = exeglyph.screenshots[0]
const screenshotSrc = screenshot ? publicPath(screenshot.src) : undefined

function onTabKeydown(event: KeyboardEvent, index: number) {
  const last = tabs.length - 1
  const moves: Record<string, number> = {
    ArrowRight: index === last ? 0 : index + 1,
    ArrowLeft: index === 0 ? last : index - 1,
    Home: 0,
    End: last,
  }
  const next = moves[event.key]
  if (next === undefined) return
  event.preventDefault()
  const tab = tabs[next]
  if (!tab) return
  active.value = tab.id
  tabList.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
}
</script>

<template>
  <figure :aria-labelledby="`${uid}-caption`" class="border border-line-strong bg-surface" data-reveal>
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-4 py-3 md:px-5">
      <span class="meta">{{ exeglyph.slug }}</span>
      <span class="meta flex items-center gap-4 text-muted">
        <StatusMark :status="exeglyph.status" />
        <span class="hidden sm:inline">{{ exeglyph.stage.toLowerCase() }}</span>
      </span>
    </div>

    <div ref="tabList" role="tablist" aria-label="Exeglyph views" class="flex overflow-x-auto border-b border-line">
      <button
        v-for="(tab, index) in tabs"
        :id="`${uid}-tab-${tab.id}`"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="active === tab.id"
        :aria-controls="`${uid}-panel-${tab.id}`"
        :tabindex="active === tab.id ? 0 : -1"
        class="relative -mb-px flex shrink-0 items-center gap-1.5 border-r border-line px-2.5 py-3 text-small transition-colors duration-(--dur-fast) sm:gap-2 sm:px-4 md:px-5"
        :class="active === tab.id ? 'bg-bg text-fg' : 'text-muted hover:text-fg'"
        @click="active = tab.id"
        @keydown="onTabKeydown($event, index)"
      >
        {{ tab.label }}
        <span v-if="tab.sample" class="meta text-muted">sample</span>
        <span
          v-if="active === tab.id"
          class="absolute inset-x-0 top-0 h-px bg-accent"
          aria-hidden="true"
        />
      </button>
    </div>

    <div
      :id="`${uid}-panel-overview`"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-overview`"
      :hidden="active !== 'overview'"
      tabindex="0"
      class="bg-bg"
    >
      <div class="grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div class="border-b border-line lg:border-r lg:border-b-0">
          <img
            v-if="screenshot && screenshotSrc"
            :src="screenshotSrc"
            :width="screenshot.width"
            :height="screenshot.height"
            :alt="screenshot.alt"
            loading="lazy"
            decoding="async"
            class="block h-auto w-full"
          >
        </div>
        <div class="grid content-start gap-7 p-5 md:p-6">
          <div>
            <h4 class="meta text-muted">Works today</h4>
            <ul class="mt-3 grid gap-2 text-small">
              <li v-for="item in exeglyph.worksToday" :key="item">{{ item }}</li>
            </ul>
          </div>
          <div>
            <h4 class="meta text-muted">In progress</h4>
            <ul class="mt-3 grid gap-2 text-small">
              <li v-for="item in exeglyph.inProgress" :key="item">{{ item }}</li>
            </ul>
          </div>
          <div>
            <h4 class="meta text-muted">Planned</h4>
            <ul class="mt-3 grid gap-2 text-small text-muted">
              <li v-for="item in exeglyph.planned" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div
      :id="`${uid}-panel-graph`"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-graph`"
      :hidden="active !== 'graph'"
      tabindex="-1"
      class="bg-bg p-4 md:p-6"
    >
      <DependencyGraph :graph="sampleGraph" />
    </div>

    <div
      :id="`${uid}-panel-trace`"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-trace`"
      :hidden="active !== 'trace'"
      tabindex="0"
      class="bg-bg p-4 md:p-6"
    >
      <TraceWaterfall :trace="sampleTrace" />
    </div>

    <figcaption :id="`${uid}-caption`" class="meta border-t border-line px-4 py-3 text-muted md:px-5">
      {{ captions[active] }}
    </figcaption>
  </figure>
</template>
