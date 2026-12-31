<template>
  <section class="card p-5"><h2 class="mb-4 text-lg">{{ title }}</h2>
    <p v-if="!rows.length" class="text-muted">Belum ada data.</p>
    <div v-for="r in rows" :key="r.label" class="mb-2.5 grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-3 text-sm"><span class="break-words">{{ name(r.label) }}</span><div class="h-3 rounded-sm bg-paper"><div class="h-full rounded-sm bg-forest" :style="{ width: r.n / max * 100 + '%' }" /></div><strong class="text-right tabular-nums">{{ r.n }}</strong></div>
    <slot />
  </section>
</template>
<script setup lang="ts">
const props = withDefaults(defineProps<{ title: string, rows: { label: string, n: number }[], name?: (s: string) => string }>(), { name: (s: string) => s })
const max = computed(() => Math.max(1, ...props.rows.map(r => r.n)))
</script>
