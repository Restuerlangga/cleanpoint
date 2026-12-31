<template>
  <NuxtLink :to="`/reports/${r.id}`" class="card flex gap-4 p-3 transition-colors hover:border-forest">
    <img v-if="r.image_id" :src="img(r.image_id)" alt="" loading="lazy" class="h-24 w-24 shrink-0 rounded-lg object-cover">
    <span class="min-w-0"><StatusBadge :status="r.status" /><strong class="mt-1.5 block break-words leading-snug">{{ r.title }}</strong><span class="text-sm text-muted">{{ code(r.id) }}, {{ r.category }}, {{ fmtDate(r.created_at) }}</span><slot /></span>
  </NuxtLink>
</template>
<script setup lang="ts">
defineProps<{ r: any }>()
</script>
