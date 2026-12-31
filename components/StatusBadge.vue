<template>
  <span class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold" :class="tones[item.tone]">
    <component :is="icons[item.tone]" class="h-4 w-4" aria-hidden="true" />{{ item.label }}
  </span>
</template>
<script setup lang="ts">
import { CircleAlert, CircleCheck, CircleDashed, Clock } from 'lucide-vue-next'
const props = defineProps<{ status: string, activity?: boolean }>()
const item = computed(() => (props.activity ? ACT_STATUS : STATUS)[props.status] || { label: props.status, tone: 'off' as const })
const tones = { bad: 'bg-[#FBE9E7] text-bad', wait: 'bg-[#FDEEDD] text-wait', good: 'bg-[#E2F3E8] text-[#14613A]', off: 'bg-[#E9EDEA] text-[#48524D]' }
const icons = { bad: CircleAlert, wait: Clock, good: CircleCheck, off: CircleDashed }
</script>
