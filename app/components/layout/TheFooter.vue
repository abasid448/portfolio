<script setup lang="ts">
import { site, profile } from '~/data/site'

const resumeHref = publicPath(site.resume.path)
const github = profile('github')
const linkedin = profile('linkedin')
const shortcut = useShortcutLabel('K')
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-line">
    <div class="page-container page-grid gap-y-12 py-16 md:py-20">
      <div class="col-span-full md:col-span-4 lg:col-span-5">
        <Wordmark />
        <p class="meta mt-3 text-faint">
          {{ site.location.city }}, {{ site.location.region }} · <LocalTime />
        </p>
      </div>

      <nav aria-label="Elsewhere" class="col-span-2 md:col-span-2 lg:col-start-7 lg:col-span-3">
        <ul class="grid gap-3 text-small">
          <li><ArrowLink :href="github.href" external>{{ github.label }}</ArrowLink></li>
          <li><ArrowLink :href="linkedin.href" external>{{ linkedin.label }}</ArrowLink></li>
          <li><ArrowLink :href="`mailto:${site.email}`">Email</ArrowLink></li>
          <li><ArrowLink :href="resumeHref" download>{{ site.resume.label }}</ArrowLink></li>
        </ul>
      </nav>

      <div class="col-span-2 grid content-start gap-3 text-small md:col-span-2 lg:col-span-3">
        <a href="#main" class="link-draw justify-self-start text-muted hover:text-fg">Back to top</a>
        <p class="text-muted">Press <kbd class="meta rounded-sm border border-line px-1.5 py-0.5">{{ shortcut }}</kbd> to jump anywhere.</p>
      </div>

      <div class="meta col-span-full flex flex-col gap-2 border-t border-line pt-6 text-faint md:flex-row md:justify-between">
        <p>© {{ year }} {{ site.name }}</p>
        <p>Set in Geist and Geist Mono. Built with Nuxt, statically generated.</p>
      </div>
    </div>
  </footer>
</template>
