<script setup>
import { RotateCw } from 'lucide-vue-next'

defineProps({ title: { type: String, required: true } })
defineEmits(['retry'])
</script>

<template>
  <div class="panel flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:justify-between" role="alert">
    <div>
      <h2 class="text-2xl">{{ title }}</h2>
      <p class="mt-1 max-w-[60ch] text-slate-300">
        The clan server or the Clash of Clans API isn't responding. Wait a minute, then try again.
      </p>
    </div>
    <button type="button" class="btn btn-gold" @click="$emit('retry')">
      <RotateCw class="h-5 w-5" aria-hidden="true" />
      Try again
    </button>
  </div>
</template>
