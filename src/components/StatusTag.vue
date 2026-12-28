<script setup>
import { computed } from 'vue'

const props = defineProps({ status: { type: String, default: 'pending' } })
const look = computed(() => ({
  approved: ['Approved', 'tag-good'],
  rejected: ['Rejected', 'tag-bad']
}[props.status] || ['Pending', 'tag-wait']))
</script>

<template>
  <span class="tag" :class="look[1]">{{ look[0] }}</span>
</template>
