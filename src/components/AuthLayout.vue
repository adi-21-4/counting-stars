<script setup>
import GameIcon from './GameIcon.vue'

defineProps({
  title: { type: String, required: true },
  text: { type: String, required: true },
  icon: { type: String, required: true }
})
</script>

<template>
  <div class="gate flex-1">
    <div class="wrap grid items-center gap-8 pt-8 pb-20 sm:pt-12 lg:grid-cols-[1fr_28rem] lg:gap-16 lg:pt-20 lg:pb-28">
      <div class="flex items-center justify-between gap-4 lg:block">
        <div>
          <h1 class="lettering text-4xl leading-none sm:text-6xl lg:text-7xl">{{ title }}</h1>
          <p class="mt-4 max-w-[40ch] text-lg leading-relaxed text-white">{{ text }}</p>
        </div>
        <GameIcon :name="icon" class="hidden h-36 w-36 sm:block lg:mt-10 lg:h-64 lg:w-64" />
      </div>
      <div class="paper p-6 sm:p-9">
        <slot />
      </div>
    </div>
    <div class="battlement"></div>
  </div>
</template>

<style scoped>
.gate {
  position: relative;
  min-height: calc(100svh - 4.5rem);
  background: linear-gradient(#16245a, #35539b 55%, #5a74bb 80%, #d79a88);
}

.battlement {
  position: absolute;
  inset: auto 0 -1px;
  height: 1.5rem;
  background: conic-gradient(from 90deg at 50% 50%, var(--color-slate-950) 180deg, transparent 0 270deg, var(--color-slate-950) 0) 0 0 / 5rem 100% repeat-x;
}
</style>
