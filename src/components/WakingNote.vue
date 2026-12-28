<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Shown only when a request is slow, which usually means the server was asleep.
const visible = ref(false)
let timer

onMounted(() => { timer = setTimeout(() => { visible.value = true }, 5000) })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <p role="status" class="min-h-6 text-slate-300">
    <template v-if="visible">Waking up the clan server. This can take about a minute.</template>
  </p>
</template>
