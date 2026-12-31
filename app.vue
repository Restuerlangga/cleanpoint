<template>
  <NuxtLayout><NuxtPage /></NuxtLayout>
  <div class="pointer-events-none fixed inset-x-4 bottom-20 z-[2000] flex flex-col items-center gap-2 md:bottom-6" aria-live="polite">
    <p v-for="t in toasts" :key="t.id" class="pointer-events-auto max-w-md rounded-lg px-4 py-3 font-semibold text-white shadow-lg" :class="t.bad ? 'bg-bad' : 'bg-ink'">{{ t.text }}</p>
  </div>
</template>
<script setup lang="ts">
const toasts = useToasts()
</script>
