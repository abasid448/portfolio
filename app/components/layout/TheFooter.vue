<template>
  <footer class="border-t border-border pt-[54px] pb-10 mt-[30px] text-center">
    <div class="max-w-[1160px] mx-auto px-6">
      <img
        class="h-[76px] w-auto mx-auto mb-[22px] opacity-95"
        src="https://res.cloudinary.com/f9elij5b/image/upload/f_auto,q_auto,h_160/logo_ewvjlk"
        alt="Abdul Basid"
      />
    </div>
    <div class="max-w-[1160px] mx-auto px-6 flex items-center justify-between flex-wrap gap-[18px] mt-[26px]">
      <p class="text-muted text-[0.9rem]">
        © {{ new Date().getFullYear() }} Abdul Basid — Built from scratch, now on Nuxt.
      </p>
      <div class="flex gap-3">
        <a href="https://github.com/abasid448" target="_blank" rel="noopener" aria-label="GitHub" class="text-muted hover:text-gold text-[1.25rem] transition-colors">
          <svg width="20" height="20"><use href="#i-github" /></svg>
        </a>
        <a href="https://www.linkedin.com/in/abdul-bazzi" target="_blank" rel="noopener" aria-label="LinkedIn" class="text-muted hover:text-gold text-[1.25rem] transition-colors">
          <svg width="20" height="20"><use href="#i-linkedin" /></svg>
        </a>
        <a href="https://www.instagram.com/abdul_bazzi/" target="_blank" rel="noopener" aria-label="Instagram" class="text-muted hover:text-gold text-[1.25rem] transition-colors">
          <svg width="20" height="20"><use href="#i-instagram" /></svg>
        </a>
        <a href="https://www.facebook.com/abdubazzi/" target="_blank" rel="noopener" aria-label="Facebook" class="text-muted hover:text-gold text-[1.25rem] transition-colors">
          <svg width="20" height="20"><use href="#i-facebook" /></svg>
        </a>
      </div>
    </div>
  </footer>
</template>
