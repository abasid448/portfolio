<script setup lang="ts">
import type { LayerFigure } from '~/data/figures'

/**
 * A layered-architecture schematic drawn in HTML: flows on top, layers in order, and a
 * column for what cuts across them. It reads in order without the visual, so it needs no
 * separate text alternative.
 */
defineProps<{ figure: LayerFigure; number: string }>()
</script>

<template>
  <figure :aria-labelledby="`${figure.id}-caption`" data-reveal>
    <div class="border border-line-strong bg-surface">
      <div class="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-line px-5 py-4">
        <span class="meta text-muted">Flows</span>
        <ul class="meta flex flex-wrap gap-x-4 gap-y-1">
          <li v-for="flow in figure.flows" :key="flow">{{ flow }}</li>
        </ul>
      </div>

      <div class="grid grid-cols-[minmax(0,1fr)_auto]">
        <ol class="divide-y divide-line">
          <li v-for="(layer, i) in figure.layers" :key="layer.name" class="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 px-5 py-5 md:py-6">
            <span class="meta text-muted">
              <span aria-hidden="true">{{ i + 1 }} · </span>{{ layer.name }}
            </span>
            <ul class="flex flex-wrap gap-x-5 gap-y-2 text-small">
              <li v-for="item in layer.items" :key="item">{{ item }}</li>
            </ul>
          </li>
        </ol>
        <div class="flex flex-col items-center justify-center gap-3 border-l border-line px-4 md:px-6">
          <span class="meta text-muted [writing-mode:vertical-rl]">across all layers</span>
          <ul class="grid gap-2 text-center text-small">
            <li v-for="item in figure.crossCutting" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>
    <figcaption :id="`${figure.id}-caption`" class="meta mt-3 text-faint">
      Fig. {{ number }} — {{ figure.caption }}
    </figcaption>
  </figure>
</template>
