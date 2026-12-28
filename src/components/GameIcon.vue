<script setup>
defineProps({
  name: { type: String, required: true },
  alt: { type: String, default: '' }
})
</script>

<template>
  <img :src="`/3d/${name}.webp`" :alt="alt" width="256" height="256" class="shrink-0 object-contain" />
</template>
