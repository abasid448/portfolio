<script setup lang="ts">
defineProps<{
  scrolled: boolean
  progress: number
  activeId: string
}>()

const navOpen = ref(false)
const navLinks = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
]

function closeNav() {
  navOpen.value = false
}

const headerRef = useTemplateRef<HTMLElement>('header')
useMagnetic(headerRef)
</script>

<template>
  <div
    class="fixed top-0 left-0 h-[3px] z-[1000] transition-[width] duration-100 ease-linear"
    :style="{ width: `${progress}%`, background: 'linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)' }"
  />

  <header
    ref="header"
    class="fixed top-0 left-0 right-0 z-[900] transition-all duration-300"
    :class="scrolled ? 'py-[11px] bg-[rgba(9,9,11,0.94)] border-b border-border' : 'py-5 border-b border-transparent'"
  >
    <div class="max-w-[1160px] mx-auto px-6 flex items-center justify-between">
      <a href="#hero" class="inline-flex items-center gap-3" aria-label="Abdul Basid — home">
        <img
          src="https://res.cloudinary.com/f9elij5b/image/upload/f_auto,q_auto,h_120/logo_ewvjlk"
          alt="Abdul Basid"
          class="h-[42px] w-auto"
        />
        <span class="font-display font-semibold text-[1.05rem] tracking-[0.14em] uppercase hidden sm:inline">
          Abdul <b class="text-gold">Basid</b>
        </span>
      </a>

      <nav class="hidden md:flex items-center gap-1" aria-label="Primary">
        <a
          v-for="link in navLinks"
          :key="link.href"
          :href="link.href"
          class="px-[15px] py-2 text-[0.9rem] font-display rounded-full transition-colors"
          :class="link.href.slice(1) === activeId ? 'text-text' : 'text-muted hover:text-text'"
        >
          {{ link.label }}
        </a>
      </nav>

      <a
        href="#contact"
        data-magnetic
        class="hidden md:inline-flex ml-2.5 items-center gap-2.5 px-[26px] py-[13px] rounded-full font-display font-semibold text-[0.94rem]"
        style="background: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%); color: #16130c"
      >
        Let's talk
      </a>

      <button
        class="md:hidden flex items-center justify-center w-11 h-11 rounded-xl border border-border-strong text-text text-[1.3rem]"
        aria-label="Toggle menu"
        @click="navOpen = !navOpen"
      >
        {{ navOpen ? '×' : '☰' }}
      </button>
    </div>

    <nav
      v-if="navOpen"
      class="md:hidden absolute top-[68px] left-4 right-4 flex flex-col gap-1 bg-[rgba(14,14,17,0.98)] border border-border rounded-2xl p-3"
      aria-label="Primary"
    >
      <a
        v-for="link in navLinks"
        :key="link.href"
        :href="link.href"
        class="px-3.5 py-3 text-[0.9rem] font-display text-muted"
        @click="closeNav"
      >
        {{ link.label }}
      </a>
    </nav>
  </header>
</template>
