<template><div class="page"><div class="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 class="text-3xl">Analitik</h1><a href="/api/admin/export" class="btn" download>Unduh CSV</a></div><LoadState :loading="loading" :error="error" :has="!!d" @retry="reload"><div v-if="d" class="grid gap-4 md:grid-cols-2"><BarList title="Laporan per bulan" :rows="d.monthly" :name="month" /><BarList title="Kategori" :rows="d.category" /><BarList title="Status" :rows="d.status" :name="s => STATUS[s]?.label || s" /><BarList title="Wilayah" :rows="d.areas"><p v-if="d.areas.length" class="hint">Titik dikelompokkan per kotak koordinat sekitar 1 km.</p></BarList></div>
  <p v-if="d" class="mt-6">Berat sampah tertimbang dari hasil yang disetujui: <strong>{{ d.kpi.weight ? d.kpi.weight.toLocaleString('id-ID') + ' kg' : 'belum ada data' }}</strong></p></LoadState></div></template>
<script setup lang="ts">
const { data: d, loading, error, reload } = useLoad<any>(() => '/api/admin/analytics')
const month = (s: string) => new Date(s + '-15').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
</script>
