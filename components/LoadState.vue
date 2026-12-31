<template>
  <div v-if="loading && !has" class="space-y-3" role="status" aria-label="Memuat"><div v-for="i in 3" :key="i" class="h-24 animate-pulse rounded-xl bg-[#E4E9E5]" /></div>
  <div v-else-if="error" class="card p-6"><p class="mb-3">{{ error }}</p><button class="btn" @click="$emit('retry')">Coba lagi</button></div>
  <slot v-else />
</template>
<script setup lang="ts">
defineProps<{ loading: boolean, error: string, has?: boolean }>()
defineEmits<{ retry: [] }>()
</script>
