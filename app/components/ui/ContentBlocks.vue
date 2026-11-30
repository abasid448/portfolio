<script setup lang="ts">
import type { Block } from '~/types/content'

/** Renders typed long-form content (case studies, notes) with the prose rhythm. */
defineProps<{ blocks: readonly Block[] }>()
</script>

<template>
  <div class="prose-flow measure">
    <template v-for="(block, i) in blocks" :key="i">
      <p v-if="block.type === 'p'"><InlineText :text="block.text" /></p>
      <h3 v-else-if="block.type === 'h3'" class="text-lead font-medium"><InlineText :text="block.text" /></h3>
      <component
        :is="block.ordered ? 'ol' : 'ul'"
        v-else-if="block.type === 'list'"
        class="grid gap-2.5"
      >
        <li v-for="(item, j) in block.items" :key="j" class="grid grid-cols-[1.25rem_minmax(0,1fr)]">
          <span aria-hidden="true" class="meta pt-1 text-faint">{{ block.ordered ? `${j + 1}.` : '–' }}</span>
          <span><InlineText :text="item" /></span>
        </li>
      </component>
      <figure v-else-if="block.type === 'code'">
        <pre class="overflow-x-auto border border-line bg-surface p-4 text-small"><code>{{ block.code }}</code></pre>
        <figcaption v-if="block.caption" class="meta mt-2 text-faint">{{ block.caption }}</figcaption>
      </figure>
      <blockquote v-else-if="block.type === 'quote'" class="border-l border-accent pl-5 text-lead">
        <p><InlineText :text="block.text" /></p>
        <footer v-if="block.cite" class="meta mt-2 text-faint">{{ block.cite }}</footer>
      </blockquote>
    </template>
  </div>
</template>
