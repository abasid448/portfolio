<script setup lang="ts">
import { skillCategories } from '~/data/skills'

const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)

const activeId = ref(skillCategories[0]!.id)
const activeCategory = computed(() => skillCategories.find((c) => c.id === activeId.value)!)

let finePointer = false
onMounted(() => {
  finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
})

function activate(id: string) {
  activeId.value = id
}
function onHover(id: string) {
  if (finePointer) activeId.value = id
}
</script>

<template>
  <section id="skills" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6">
      <SectionHeading
        number="02"
        label="What I work with"
        title="Skills &amp; toolbox"
        description="A full-stack skill set centred on native Android, extending into web and backend."
      />

      <div class="reveal grid md:grid-cols-[300px_1fr] gap-11 items-start">
        <div class="flex md:flex-col flex-row flex-wrap gap-2 md:gap-0.5" role="tablist">
          <button
            v-for="cat in skillCategories"
            :key="cat.id"
            role="tab"
            :aria-selected="cat.id === activeId"
            class="flex items-center gap-3 md:w-full text-left px-4 py-[15px] rounded-xl relative font-display font-semibold transition-colors"
            :class="cat.id === activeId ? 'text-text bg-[rgba(198,161,91,0.06)]' : 'text-muted hover:text-text hover:bg-white/[0.025]'"
            @click="activate(cat.id)"
            @mouseenter="onHover(cat.id)"
          >
            <span class="inline-flex flex-none" :class="cat.id === activeId ? 'text-gold' : 'text-faint'">
              <svg width="18" height="18"><use :href="`#${cat.icon}`" /></svg>
            </span>
            <span class="flex-1">
              {{ cat.label }} <b v-if="cat.boldLabel" class="text-gold font-semibold">{{ cat.boldLabel }}</b>
            </span>
            <span
              class="text-[0.72rem] border rounded-full px-2 py-px font-medium"
              :class="cat.id === activeId ? 'text-gold border-gold-line' : 'text-faint border-border'"
            >
              {{ cat.count }}
            </span>
          </button>
        </div>

        <div class="relative min-h-[240px] border-l border-border pl-11 py-1.5">
          <span class="absolute -top-[26px] right-1 font-display font-bold text-[7rem] leading-none text-gold opacity-[0.07] pointer-events-none select-none">
            {{ activeCategory.index }}
          </span>
          <div class="relative z-10 flex flex-wrap gap-x-[30px] gap-y-[15px]">
            <span
              v-for="skill in activeCategory.skills"
              :key="skill.name"
              class="skill-tag group relative inline-flex items-center gap-2.5 text-[0.98rem] text-muted hover:text-gold-2 transition-colors cursor-default"
            >
              <span class="w-[5px] h-[5px] rounded-full bg-gold opacity-40 group-hover:opacity-100 group-hover:scale-[1.7] transition-all" />
              {{ skill.name }}
              <span
                class="pointer-events-none absolute left-1/2 bottom-[calc(100%+11px)] -translate-x-1/2 translate-y-1 w-max max-w-[240px] text-center text-[0.76rem] leading-[1.45] text-text bg-[#15120d] border border-gold-line rounded-[10px] px-3 py-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all z-[60] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)]"
              >
                {{ skill.tip }}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
