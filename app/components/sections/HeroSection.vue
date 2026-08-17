<script setup lang="ts">
const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
useMagnetic(rootRef)

const canvasRef = useTemplateRef<HTMLElement>('canvas')
const layerRef = useTemplateRef<HTMLElement>('layer')
useIconParallax(canvasRef, layerRef, 8, 1.06)

// Superellipse |x|^4 + |y|^4 = 1 — the squircle behind Android's adaptive-icon
// mask. One point list drives both the clip and the visible outline.
const SQUIRCLE
  = '1.0000,0.5000 0.9995,0.6279 0.9979,0.6806 0.9952,0.7208 0.9914,0.7544 0.9866,0.7835 0.9806,0.8093 0.9735,0.8325 0.9653,0.8536 0.9559,0.8727 0.9454,0.8901 0.9335,0.9060 0.9204,0.9204 0.9060,0.9335 0.8901,0.9454 0.8727,0.9559 0.8536,0.9653 0.8325,0.9735 0.8093,0.9806 0.7835,0.9866 0.7544,0.9914 0.7208,0.9952 0.6806,0.9979 0.6279,0.9995 0.5000,1.0000 0.3721,0.9995 0.3194,0.9979 0.2792,0.9952 0.2456,0.9914 0.2165,0.9866 0.1907,0.9806 0.1675,0.9735 0.1464,0.9653 0.1273,0.9559 0.1099,0.9454 0.0940,0.9335 0.0796,0.9204 0.0665,0.9060 0.0546,0.8901 0.0441,0.8727 0.0347,0.8536 0.0265,0.8325 0.0194,0.8093 0.0134,0.7835 0.0086,0.7544 0.0048,0.7208 0.0021,0.6806 0.0005,0.6279 0.0000,0.5000 0.0005,0.3721 0.0021,0.3194 0.0048,0.2792 0.0086,0.2456 0.0134,0.2165 0.0194,0.1907 0.0265,0.1675 0.0347,0.1464 0.0441,0.1273 0.0546,0.1099 0.0665,0.0940 0.0796,0.0796 0.0940,0.0665 0.1099,0.0546 0.1273,0.0441 0.1464,0.0347 0.1675,0.0265 0.1907,0.0194 0.2165,0.0134 0.2456,0.0086 0.2792,0.0048 0.3194,0.0021 0.3721,0.0005 0.5000,0.0000 0.6279,0.0005 0.6806,0.0021 0.7208,0.0048 0.7544,0.0086 0.7835,0.0134 0.8093,0.0194 0.8325,0.0265 0.8536,0.0347 0.8727,0.0441 0.8901,0.0546 0.9060,0.0665 0.9204,0.0796 0.9335,0.0940 0.9454,0.1099 0.9559,0.1273 0.9653,0.1464 0.9735,0.1675 0.9806,0.1907 0.9866,0.2165 0.9914,0.2456 0.9952,0.2792 0.9979,0.3194 0.9995,0.3721'

const { text: typedText } = useTypedText([
  'Kotlin & Jetpack Compose',
  'Full-Stack Mobile Engineer',
  'React / Next.js Developer',
  'Node.js GraphQL APIs',
])
</script>

<template>
  <div id="hero" ref="root" class="relative min-h-[100svh] flex items-center pt-24 overflow-hidden">
    <span
      class="absolute rounded-full blur-[64px] opacity-45 -z-10 w-[460px] h-[460px] -top-20 -right-[60px]"
      style="background: rgba(198, 161, 91, 0.45)"
    />
    <span
      class="absolute rounded-full blur-[64px] opacity-45 -z-10 w-[380px] h-[380px] -bottom-[100px] -left-20"
      style="background: rgba(199, 202, 209, 0.28)"
    />

    <div class="max-w-[1160px] mx-auto px-6 grid md:grid-cols-[1.15fr_0.85fr] gap-[54px] items-center w-full">
      <div>
        <span class="reveal inline-flex items-center gap-2.5 px-[15px] py-[7px] border border-gold-line rounded-full text-[0.82rem] text-muted bg-[rgba(198,161,91,0.05)] mb-[26px]">
          <span class="w-2 h-2 rounded-full bg-gold" />
          Available for opportunities
        </span>

        <h1 data-delay="1" class="reveal font-display font-bold text-[clamp(2.6rem,6.4vw,4.7rem)] leading-[1.02] tracking-[-0.03em] mb-[18px]">
          Hi, I'm Abdul Basid<br />
          <span
            class="bg-clip-text text-transparent"
            style="background-image: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%)"
          >Android Developer</span>
        </h1>

        <p data-delay="2" class="reveal font-display text-[clamp(1.1rem,2.4vw,1.6rem)] text-muted min-h-[1.6em] mb-[22px]">
          <span class="text-text">{{ typedText }}</span><span class="inline-block w-[3px] h-[1.05em] bg-gold ml-0.5 align-text-bottom animate-pulse" />
        </p>

        <p data-delay="3" class="reveal text-muted text-[1.05rem] max-w-[520px] mb-8">
          I build production mobile apps with Kotlin and Jetpack Compose — currently the sole developer
          architecting Deelo's native Android app end-to-end, while also shipping React/Next.js web consoles
          and a Node.js GraphQL backend.
        </p>

        <div data-delay="4" class="reveal flex flex-wrap gap-3.5 mb-[34px]">
          <a
            href="#projects"
            data-magnetic
            class="inline-flex items-center gap-2.5 px-[26px] py-[13px] rounded-full font-display font-semibold text-[0.94rem]"
            style="background: linear-gradient(120deg, #c6a15b 0%, #e2c98f 45%, #c7cad1 100%); color: #16130c"
          >
            View my work <svg width="18" height="18"><use href="#i-arrow-right" /></svg>
          </a>
          <a
            href="/Abdul_Basid_Resume.pdf"
            download
            data-magnetic
            class="inline-flex items-center gap-2.5 px-[26px] py-[13px] rounded-full font-display font-semibold text-[0.94rem] border border-border-strong text-text"
          >
            Download CV <svg width="18" height="18"><use href="#i-download" /></svg>
          </a>
        </div>

        <div data-delay="5" class="reveal flex gap-3">
          <a href="https://github.com/abasid448" target="_blank" rel="noopener" aria-label="GitHub" class="w-11 h-11 grid place-items-center border border-border rounded-xl text-muted hover:text-gold-2 hover:border-gold transition-colors">
            <svg width="20" height="20"><use href="#i-github" /></svg>
          </a>
          <a href="https://www.linkedin.com/in/abdul-bazzi" target="_blank" rel="noopener" aria-label="LinkedIn" class="w-11 h-11 grid place-items-center border border-border rounded-xl text-muted hover:text-gold-2 hover:border-gold transition-colors">
            <svg width="20" height="20"><use href="#i-linkedin" /></svg>
          </a>
          <a href="https://www.instagram.com/abdul_bazzi/" target="_blank" rel="noopener" aria-label="Instagram" class="w-11 h-11 grid place-items-center border border-border rounded-xl text-muted hover:text-gold-2 hover:border-gold transition-colors">
            <svg width="20" height="20"><use href="#i-instagram" /></svg>
          </a>
          <a href="mailto:theabdulbasid@gmail.com" aria-label="Email" class="w-11 h-11 grid place-items-center border border-border rounded-xl text-muted hover:text-gold-2 hover:border-gold transition-colors">
            <svg width="20" height="20"><use href="#i-mail" /></svg>
          </a>
        </div>
      </div>

      <div data-delay="2" class="reveal relative flex justify-center">
        <div ref="canvas" class="group relative w-[min(340px,82%)] aspect-square">
          <svg width="0" height="0" class="absolute" aria-hidden="true">
            <defs>
              <clipPath id="hero-squircle" clipPathUnits="objectBoundingBox">
                <polygon :points="SQUIRCLE" />
              </clipPath>
            </defs>
          </svg>

          <div class="absolute inset-0 [filter:drop-shadow(0_26px_44px_rgba(0,0,0,0.72))]">
            <div class="absolute inset-0 [clip-path:url(#hero-squircle)]">
              <img
                ref="layer"
                src="https://res.cloudinary.com/f9elij5b/image/upload/f_auto,q_auto/v1783626932/abdulbasid_grwfgx.png"
                alt="Portrait of Abdul Basid"
                class="w-full h-full object-cover [object-position:50%_0%] scale-[1.06] will-change-transform transition-transform duration-[600ms] ease-[cubic-bezier(0.22,0.7,0.2,1)]"
              />
            </div>
          </div>

          <!-- Adaptive-icon construction guides: layer bounds and safe zone -->
          <svg
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            class="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
            aria-hidden="true"
          >
            <polygon
              :points="SQUIRCLE"
              fill="none"
              stroke="rgba(198,161,91,0.42)"
              stroke-width="1"
              vector-effect="non-scaling-stroke"
            />
            <g class="opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              <circle
                cx="0.5"
                cy="0.5"
                r="0.5"
                fill="none"
                stroke="rgba(199,202,209,0.3)"
                stroke-width="1"
                stroke-dasharray="3 5"
                vector-effect="non-scaling-stroke"
              />
              <path
                d="M0.02,0.11 L0.02,0.02 L0.11,0.02 M0.89,0.02 L0.98,0.02 L0.98,0.11 M0.98,0.89 L0.98,0.98 L0.89,0.98 M0.11,0.98 L0.02,0.98 L0.02,0.89"
                fill="none"
                stroke="rgba(198,161,91,0.55)"
                stroke-width="1"
                vector-effect="non-scaling-stroke"
              />
            </g>
          </svg>
        </div>
      </div>
    </div>

    <div class="absolute bottom-[26px] left-1/2 -translate-x-1/2 text-faint text-[0.72rem] tracking-[0.24em] uppercase flex flex-col items-center gap-2">
      <span class="w-[22px] h-9 border-[1.5px] border-faint rounded-xl relative" />
      Scroll
    </div>
  </div>
</template>
