<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import GameIcon from './GameIcon.vue'

const box = ref(null)
const canvas = ref(null)
const ready = ref(false)
const failed = ref(false)
let camp = null
let gone = false
let nearby = null

const load = async () => {
  try {
    const { createWarCamp } = await import('../three/warCamp')
    if (gone) return

    camp = createWarCamp(canvas.value, {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      onReady: () => { ready.value = true }
    })
    failed.value = !camp
  } catch (error) {
    console.error('War camp scene failed to load:', error)
    failed.value = true
  }
}

// It sits below the fold, so build it only when the visitor gets close.
onMounted(() => {
  nearby = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    nearby.disconnect()
    load()
  }, { rootMargin: '300px' })
  nearby.observe(box.value)
})

onBeforeUnmount(() => {
  gone = true
  nearby?.disconnect()
  camp?.destroy()
})
</script>

<template>
  <div ref="box" aria-hidden="true">
    <GameIcon v-if="failed" name="shield" class="mx-auto h-full w-auto p-8" />
    <canvas v-else ref="canvas" :class="{ ready }"></canvas>
  </div>
</template>

<style scoped>
canvas {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 500ms ease;
  cursor: grab;
  touch-action: pan-y;
}

canvas:active {
  cursor: grabbing;
}

canvas.ready {
  opacity: 1;
}
</style>
