<script setup lang="ts">
const rootRef = useTemplateRef<HTMLElement>('root')
useScrollReveal(rootRef)
useMagnetic(rootRef)

const visualRef = useTemplateRef<HTMLElement>('visual')
const portraitRef = useTemplateRef<HTMLElement>('portrait')
usePointerTilt3D(visualRef, portraitRef)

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

      <div data-delay="2" ref="visual" class="reveal relative flex justify-center" style="perspective: 900px">
        <div
          ref="portrait"
          class="relative w-[min(340px,80%)] aspect-[4/5] rounded-3xl overflow-hidden border border-gold-line shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] transition-transform duration-200"
          style="transform-style: preserve-3d"
        >
          <img
            src="https://res.cloudinary.com/f9elij5b/image/upload/f_auto,q_auto/v1783626932/abdulbasid_grwfgx.png"
            alt="Portrait of Abdul Basid"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="absolute top-[14%] -left-[6%] bg-[#161513] border border-gold-line rounded-2xl px-3.5 py-2.5 text-[0.82rem] font-semibold flex items-center gap-2 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] animate-[float_6s_ease-in-out_infinite]">
          <span class="text-gold font-display">&lt;/&gt;</span> Kotlin · Compose
        </div>
        <div class="absolute bottom-[12%] -right-[8%] bg-[#161513] border border-gold-line rounded-2xl px-3.5 py-2.5 text-[0.82rem] font-semibold flex items-center gap-2 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] [animation:float_6s_ease-in-out_infinite_-3s]">
          <span class="text-gold font-display">1+</span> yr shipping apps
        </div>
      </div>
    </div>

    <div class="absolute bottom-[26px] left-1/2 -translate-x-1/2 text-faint text-[0.72rem] tracking-[0.24em] uppercase flex flex-col items-center gap-2">
      <span class="w-[22px] h-9 border-[1.5px] border-faint rounded-xl relative" />
      Scroll
    </div>
  </div>
</template>
