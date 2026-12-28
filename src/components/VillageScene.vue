<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const canvas = ref(null)
const ready = ref(false)
const failed = ref(false)
let village = null
let gone = false

onMounted(async () => {
  try {
    const { createVillage } = await import('../three/village')
    if (gone) return

    village = createVillage(canvas.value, {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      onReady: () => {
        ready.value = true
      }
    })
    failed.value = !village
  } catch (error) {
    console.error('Village scene failed to load:', error)
    failed.value = true
  }
})

onBeforeUnmount(() => {
  gone = true
  village?.destroy()
})
</script>

<template>
  <div class="absolute inset-0" aria-hidden="true">
    <img v-if="failed" src="/townhalls/19.webp" alt="" class="fallback" />
    <canvas v-else ref="canvas" :class="{ ready }"></canvas>
  </div>
</template>

<style scoped>
canvas {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 700ms ease, transform 1100ms var(--ease-out);
  cursor: grab;
  touch-action: pan-y;
}

canvas.ready {
  opacity: 1;
  transform: none;
}

.fallback {
  position: absolute;
  right: 50%;
  bottom: 8%;
  width: min(60vw, 20rem);
  height: auto;
  transform: translateX(50%);
}

@media (min-width: 900px) {
  .fallback {
    right: 27%;
    bottom: 18%;
    width: 30rem;
  }
}
</style>
