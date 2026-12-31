<template>
  <figure>
    <div class="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink">
      <img :src="img(after)" alt="Kondisi sesudah dibersihkan" class="absolute inset-0 h-full w-full object-cover">
      <img :src="img(before)" alt="Kondisi sebelum dibersihkan" class="absolute inset-0 h-full w-full object-cover" :style="{ clipPath: `inset(0 ${100 - x}% 0 0)` }">
      <div class="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white" :style="{ left: x + '%' }" />
      <span class="absolute left-2 top-2 rounded bg-ink px-2 py-0.5 text-sm font-semibold text-white">Sebelum</span><span class="absolute right-2 top-2 rounded bg-forest px-2 py-0.5 text-sm font-semibold text-white">Sesudah</span>
    </div>
    <input v-model.number="x" type="range" min="0" max="100" class="mt-3 w-full accent-forest" aria-label="Geser perbandingan sebelum dan sesudah">
  </figure>
</template>
<script setup lang="ts">
defineProps<{ before: string, after: string }>()
const x = ref(50)
</script>
