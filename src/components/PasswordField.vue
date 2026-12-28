<script setup>
import { ref } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'

defineOptions({ inheritAttrs: false })
const value = defineModel({ type: String, default: '' })
const shown = ref(false)
</script>

<template>
  <div class="relative">
    <input v-model="value" v-bind="$attrs" :type="shown ? 'text' : 'password'" class="field pr-14" />
    <button
      type="button"
      class="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl"
      :aria-label="shown ? 'Hide password' : 'Show password'"
      @click="shown = !shown"
    >
      <component :is="shown ? EyeOff : Eye" class="h-5 w-5" />
    </button>
  </div>
</template>
