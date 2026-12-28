<script setup>
import { computed } from 'vue'

const MAX_LEVEL = 19

const props = defineProps({
  level: { type: Number, default: null },
  // Hide the number when the level is already written next to the image.
  plain: { type: Boolean, default: false }
})

// Levels newer than our artwork fall back to the newest one we have.
const image = computed(() => Math.min(Math.max(props.level ?? 1, 1), MAX_LEVEL))
</script>

<template>
  <span class="relative inline-block h-14 w-14 shrink-0">
    <img :src="`/townhalls/${image}.webp`" alt="" width="256" height="256" class="h-full w-full object-contain" />
    <span v-if="!plain" class="lettering absolute -bottom-1.5 -right-1 text-xl leading-none">
      <span class="sr-only">Town Hall </span>{{ level ?? '?' }}
    </span>
  </span>
</template>
