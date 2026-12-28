<script setup>
import GameIcon from './GameIcon.vue'

defineProps({ count: { type: Number, default: 0 } })
</script>

<template>
  <span class="inline-flex" role="img" :aria-label="`${count} of 3 stars`">
    <GameIcon v-for="n in 3" :key="n" :name="n <= count ? 'star' : 'star-empty'" class="-mr-0.5 h-6 w-6" />
  </span>
</template>
