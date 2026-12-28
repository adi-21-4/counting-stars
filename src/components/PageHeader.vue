<script setup>
import GameIcon from './GameIcon.vue'

defineProps({
  title: { type: String, required: true },
  icon: { type: String, required: true }
})
</script>

<template>
  <header class="page-header">
    <div class="wrap flex items-center justify-between gap-6 pt-10 pb-16 sm:pt-14 sm:pb-20">
      <div>
        <h1 class="lettering text-5xl leading-none sm:text-6xl lg:text-7xl">{{ title }}</h1>
        <p class="mt-5 max-w-[52ch] text-lg leading-relaxed text-white">
          <slot />
        </p>
      </div>
      <GameIcon :name="icon" class="hidden h-44 w-44 sm:block lg:h-52 lg:w-52" />
    </div>
    <div class="battlement"></div>
  </header>
</template>

<style scoped>
.page-header {
  position: relative;
  background: linear-gradient(#1b3066, #35539b 70%, #5a74bb);
}

.battlement {
  position: absolute;
  inset: auto 0 -1px;
  height: 1.5rem;
  background: conic-gradient(from 90deg at 50% 50%, var(--color-slate-950) 180deg, transparent 0 270deg, var(--color-slate-950) 0) 0 0 / 5rem 100% repeat-x;
}
</style>
