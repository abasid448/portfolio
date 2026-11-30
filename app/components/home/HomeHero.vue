<script setup lang="ts">
import { homeSection } from '~/data/navigation'
import { site, profile } from '~/data/site'

const section = homeSection('index')
const resumeHref = publicPath(site.resume.path)
const github = profile('github')
const linkedin = profile('linkedin')

const PORTRAIT_WIDTHS = [400, 640, 880, 1120] as const
const portraitSrc = cloudinaryUrl(site.portrait.cloudinaryId, 880)
const portraitSrcset = cloudinarySrcset(site.portrait.cloudinaryId, PORTRAIT_WIDTHS)

useHead({ link: [{ rel: 'preconnect', href: CLOUDINARY_ORIGIN }] })
</script>

<!--
  The hero "plate": the name set at display size, a framed photograph to its right, and the
  facts underneath. Desktop places the photo beside the name (columns 10–12, spanning two
  rows); on small screens content leads and the photo closes the section.
-->
<template>
  <section id="index" aria-labelledby="index-title">
    <div class="page-container page-grid gap-y-10 pt-12 pb-(--section-space) md:pt-16 lg:gap-y-14 lg:pt-20">
      <p class="rail-label col-span-full lg:col-span-2" aria-hidden="true">{{ section.number }} — {{ section.label }}</p>

      <dl class="meta col-span-full grid gap-y-1.5 text-muted sm:flex sm:flex-wrap sm:gap-x-10 lg:col-start-3 lg:col-end-13">
        <div>
          <dt class="sr-only">Role</dt>
          <dd>{{ site.role }}</dd>
        </div>
        <div>
          <dt class="sr-only">Based in</dt>
          <dd>{{ site.location.city }}, {{ site.location.region }} · <LocalTime /></dd>
        </div>
        <div v-if="site.availability.open" class="sm:ml-auto">
          <dt class="sr-only">Availability</dt>
          <dd class="flex items-center gap-2 text-fg">
            <span class="size-2 bg-accent" aria-hidden="true" />
            {{ site.availability.label }}
          </dd>
        </div>
      </dl>

      <h1 id="index-title" class="col-span-full text-display lg:col-start-3 lg:col-end-10 lg:row-start-2">
        <span class="block">Abdul</span>{{ ' ' }}<span class="block">Basid<span class="text-accent">.</span></span>
      </h1>

      <div class="col-span-full grid gap-10 border-t border-line pt-8 lg:col-start-3 lg:col-end-10 lg:row-start-3 lg:grid-cols-subgrid">
        <div class="lg:col-span-4">
          <p class="measure text-lead">
            I build native Android apps in Kotlin and Jetpack Compose, from the architecture up.
          </p>
          <ul class="mt-8 flex flex-wrap gap-x-7 gap-y-3">
            <li><ArrowLink :to="{ path: '/', hash: '#work' }">Selected work</ArrowLink></li>
            <li>
              <ArrowLink :href="resumeHref" download>
                {{ site.resume.label }} <span class="meta text-muted">{{ site.resume.detail }}</span>
              </ArrowLink>
            </li>
          </ul>
          <ul class="mt-4 flex flex-wrap gap-x-7 gap-y-3 text-small text-muted">
            <li><ArrowLink :href="github.href" external>{{ github.label }}</ArrowLink></li>
            <li><ArrowLink :href="linkedin.href" external>{{ linkedin.label }}</ArrowLink></li>
            <li><ArrowLink :href="`mailto:${site.email}`">Email</ArrowLink></li>
          </ul>
        </div>

        <div class="lg:col-span-3">
          <p class="rail-label">Now</p>
          <p class="mt-3 text-muted">
            Sole Android developer at Deelo, building a multi-module Clean Architecture app with Compose, Hilt and Apollo GraphQL.
          </p>
          <p class="mt-3 text-muted">
            On the side:
            <NuxtLink to="/lab/exeglyph" class="link-prose text-fg">Exeglyph</NuxtLink>,
            a local-first codebase visualizer, in early development.
          </p>
        </div>
      </div>

      <figure class="col-span-full mt-4 lg:col-start-10 lg:col-end-13 lg:row-start-2 lg:row-end-4 lg:mt-0 lg:self-start">
        <img
          :src="portraitSrc"
          :srcset="portraitSrcset"
          sizes="(min-width: 64rem) 24vw, (min-width: 48rem) 60vw, 100vw"
          :width="site.portrait.width"
          :height="site.portrait.height"
          :alt="site.portrait.alt"
          fetchpriority="high"
          decoding="async"
          class="aspect-square w-full border border-line object-cover object-(--portrait-focus) md:aspect-4/5 md:w-3/5 lg:w-full"
        >
        <figcaption class="meta mt-3 text-faint">Fig. 1 — {{ site.portrait.caption }}</figcaption>
      </figure>
    </div>
  </section>
</template>
