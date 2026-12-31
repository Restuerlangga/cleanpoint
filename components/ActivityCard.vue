<template>
  <NuxtLink :to="`/activities/${a.id}`" class="card block p-5 transition-colors hover:border-forest">
    <StatusBadge :status="a.status" activity />
    <h3 class="mt-2 break-words text-lg leading-snug">{{ a.title }}</h3>
    <p class="mt-2 text-sm">{{ fmtTime(a.starts_at) }}</p>
    <p class="break-words text-sm text-muted">Kumpul di {{ a.location_text }}</p>
    <p class="mt-3 text-sm"><strong>{{ a.participants }}</strong> dari {{ a.capacity }} relawan, untuk titik {{ code(a.report_id) }}</p>
  </NuxtLink>
</template>
<script setup lang="ts">
defineProps<{ a: any }>()
</script>
