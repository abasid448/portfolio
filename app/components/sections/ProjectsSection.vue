<script setup lang="ts">
import { projects } from '~/data/projects'

const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
useTiltEffect(rootRef)
</script>

<template>
  <section id="projects" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6">
      <SectionHeading
        number="04"
        label="Selected work"
        title="Projects"
        description="From a multi-role native Android app to real-time dashboards and a GraphQL backend."
      />

      <div class="grid md:grid-cols-2 gap-[22px]">
        <article
          v-for="project in projects"
          :key="project.title"
          data-tilt
          class="reveal relative bg-surface border border-border rounded-[18px] p-[30px] overflow-hidden transition-colors hover:border-gold-line"
        >
          <div class="flex items-center justify-between mb-4">
            <span class="text-[0.72rem] uppercase tracking-[0.12em] text-gold font-display border border-gold-line rounded-full px-[11px] py-1">
              {{ project.tag }}
            </span>
          </div>
          <h3 class="font-display text-[1.3rem] mb-1.5">
            {{ project.title }}
            <span v-if="project.note" class="opacity-50 text-[1.1rem]">{{ project.note }}</span>
          </h3>
          <p class="text-[0.8rem] text-gold-deep mb-3 font-medium">{{ project.role }}</p>
          <p class="text-muted text-[0.94rem] mb-[18px]">{{ project.description }}</p>
          <div class="flex flex-wrap gap-[7px]">
            <span
              v-for="tech in project.stack"
              :key="tech"
              class="text-[0.76rem] text-faint border border-border rounded-md px-[9px] py-[3px]"
            >
              {{ tech }}
            </span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
