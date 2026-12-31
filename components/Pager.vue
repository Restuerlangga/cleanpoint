<template>
  <nav v-if="pages > 1" class="mt-6 flex items-center justify-center gap-3" aria-label="Halaman">
    <button class="btn" :disabled="page <= 1" @click="page--">Sebelumnya</button><span class="text-sm">{{ page }} dari {{ pages }}</span><button class="btn" :disabled="page >= pages" @click="page++">Berikutnya</button>
  </nav>
</template>
<script setup lang="ts">
defineProps<{ pages: number }>()
const page = defineModel<number>({ required: true })
</script>
