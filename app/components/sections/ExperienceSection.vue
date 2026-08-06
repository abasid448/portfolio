<script setup lang="ts">
import { experienceColumns } from '~/data/experience'

const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
</script>

<template>
  <section id="experience" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6">
      <SectionHeading number="03" label="Where I've been" title="Experience &amp; education" />

      <div class="grid md:grid-cols-2 gap-14">
        <div
          v-for="(col, colIndex) in experienceColumns"
          :key="col.heading"
          class="reveal"
          :data-delay="colIndex === 1 ? '1' : undefined"
        >
          <h3 class="font-display text-[1.25rem] mb-[26px] flex items-center gap-2.5">
            <span class="text-gold flex-none"><svg width="20" height="20"><use :href="`#${col.icon}`" /></svg></span>
            {{ col.heading }}
          </h3>

          <div class="relative pl-7">
            <div class="absolute left-[6px] top-1.5 bottom-1.5 w-0.5" style="background: linear-gradient(#c6a15b, #c7cad1, transparent)" />

            <div
              v-for="(item, itemIndex) in col.items"
              :key="item.title"
              class="relative"
              :class="itemIndex === col.items.length - 1 ? 'pb-0' : 'pb-8'"
            >
              <span
                class="absolute -left-7 top-1 w-3.5 h-3.5 rounded-full bg-bg border-2 border-gold"
                style="box-shadow: 0 0 0 4px rgba(198, 161, 91, 0.12)"
              />
              <span class="text-[0.78rem] text-gold font-display tracking-[0.05em]">{{ item.when }}</span>
              <h4 class="text-[1.08rem] mt-1 mb-0.5">{{ item.title }}</h4>
              <p class="text-muted text-[0.9rem] mb-2.5">{{ item.org }}</p>
              <ul class="flex flex-col gap-2">
                <li v-for="point in item.points" :key="point" class="relative pl-[18px] text-muted text-[0.92rem]">
                  <span class="absolute left-0 text-gold">▹</span>
                  {{ point }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
