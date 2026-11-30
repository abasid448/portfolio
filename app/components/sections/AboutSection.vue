<script setup lang="ts">
const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
useTiltEffect(rootRef)

const facts = [
  { k: 'Name', v: 'Abdul Basid' },
  { k: 'Role', v: 'Android Developer' },
  { k: 'Location', v: 'Kottayam, Kerala, India' },
  { k: 'Email', v: 'theabdulbasid@gmail.com' },
]

const stat1Ref = useTemplateRef<HTMLElement>('stat1')
const stat2Ref = useTemplateRef<HTMLElement>('stat2')
const stat3Ref = useTemplateRef<HTMLElement>('stat3')
const stat4Ref = useTemplateRef<HTMLElement>('stat4')

const { display: stat1 } = useCountUp(stat1Ref, 2, '+')
const { display: stat2 } = useCountUp(stat2Ref, 6, '+')
const { display: stat3 } = useCountUp(stat3Ref, 4)
const { display: stat4 } = useCountUp(stat4Ref, 15, '+')
</script>

<template>
  <section id="about" ref="root" class="py-[120px] relative">
    <div class="max-w-[1160px] mx-auto px-6 grid md:grid-cols-[0.9fr_1.1fr] gap-14 items-start">
      <div
        data-tilt
        class="reveal font-mono bg-gradient-to-b from-[#131316] to-[#0f0f12] border border-gold-line rounded-[18px] overflow-hidden shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)]"
        aria-hidden="true"
      >
        <div class="flex items-center gap-3 px-4 py-3 bg-white/[0.02] border-b border-border">
          <span class="flex gap-1.5">
            <i class="w-[11px] h-[11px] rounded-full bg-[#c6a15b] block" />
            <i class="w-[11px] h-[11px] rounded-full bg-[#c7cad1] block" />
            <i class="w-[11px] h-[11px] rounded-full bg-[#3a3a3f] block" />
          </span>
          <span class="text-[0.8rem] text-muted tracking-[0.02em]">Developer.kt</span>
        </div>
        <pre class="m-0 px-[22px] pt-[22px] pb-[26px] text-[0.9rem] leading-[1.9] text-text overflow-x-auto whitespace-pre"><code><span class="text-gold">val</span> <span class="text-text">abdulBasid</span> = <span class="text-silver">Developer</span>(
  <span class="text-muted">role</span>       = <span class="text-[#b9c99f]">"Android Developer"</span>,
  <span class="text-muted">stack</span>      = <span class="text-gold-2">listOf</span>(<span class="text-[#b9c99f]">"Kotlin"</span>, <span class="text-[#b9c99f]">"Compose"</span>),
  <span class="text-muted">years</span>      = <span class="text-gold-2">1</span>,          <span class="text-faint italic">// and counting</span>
  <span class="text-muted">base</span>       = <span class="text-[#b9c99f]">"Kerala, India"</span>,
  <span class="text-muted">focus</span>      = <span class="text-[#b9c99f]">"Clean Architecture"</span>,
  <span class="text-muted">openToWork</span> = <span class="text-gold-deep">true</span>
)</code></pre>
      </div>

      <div>
        <span class="reveal inline-flex items-center gap-2.5 font-display text-[0.78rem] tracking-[0.24em] uppercase text-gold mb-4">
          <span class="w-7 h-px bg-gold opacity-70" />
          <span class="text-faint tracking-[0.1em]">01</span> About me
        </span>
        <h2 data-delay="1" class="reveal font-display text-[clamp(1.95rem,4vw,3rem)] leading-[1.08] font-bold tracking-[-0.02em]">
          Turning ideas into shippable apps.
        </h2>
        <p data-delay="2" class="reveal text-[1.15rem] text-text mt-[18px] mb-[18px]">
          Android Developer with 1+ year of hands-on experience building production mobile apps
          with Kotlin and Jetpack Compose.
        </p>
        <div class="space-y-4">
          <p data-delay="2" class="reveal text-muted">
            I'm the sole developer architecting and building Deelo's native Android app end-to-end —
            a multi-module, Clean Architecture codebase serving customer, agent, freelancer and shop flows.
            Beyond Android, I contribute across React/Next.js web consoles and a Node.js GraphQL backend.
          </p>
          <p data-delay="3" class="reveal text-muted">
            I care about scalable multi-module architecture, real-time GraphQL APIs, payment and
            push-notification integrations, DSA and SOLID principles — the things that keep an app
            fast and maintainable as it grows.
          </p>
        </div>

        <ul data-delay="3" class="reveal grid grid-cols-2 gap-x-6 gap-y-3.5 my-[26px]">
          <li v-for="fact in facts" :key="fact.k" class="flex flex-col gap-0.5">
            <span class="text-[0.75rem] uppercase tracking-[0.12em] text-faint">{{ fact.k }}</span>
            <span class="text-text font-medium">{{ fact.v }}</span>
          </li>
        </ul>

        <div data-delay="4" class="reveal grid grid-cols-4 mt-11">
          <div class="relative text-center px-5 py-1">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat1" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat1 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">Years experience</div>
          </div>
          <div class="relative text-center px-5 py-1 before:content-[''] before:absolute before:left-0 before:top-[12%] before:bottom-[12%] before:w-px before:bg-border">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat2" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat2 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">Projects shipped</div>
          </div>
          <div class="relative text-center px-5 py-1 before:content-[''] before:absolute before:left-0 before:top-[12%] before:bottom-[12%] before:w-px before:bg-border">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat3" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat3 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">App roles built</div>
          </div>
          <div class="relative text-center px-5 py-1 before:content-[''] before:absolute before:left-0 before:top-[12%] before:bottom-[12%] before:w-px before:bg-border">
            <div class="font-display text-[2.5rem] font-bold tracking-[-0.02em]">
              <span ref="stat4" class="bg-clip-text text-transparent" style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)">{{ stat4 }}</span>
            </div>
            <div class="text-muted text-[0.85rem] mt-1.5">Technologies</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
