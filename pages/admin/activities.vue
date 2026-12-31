<template><div class="page"><div class="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 class="text-3xl">Kelola kegiatan</h1><NuxtLink to="/activities/create" class="btn btn-main">Buat kegiatan</NuxtLink></div><p class="mb-6 text-muted">Buka kegiatan untuk mengubah jadwal, mencatat kehadiran, atau membatalkannya.</p>
  <LoadState :loading="loading" :error="error" :has="!!data" @retry="reload"><div v-if="data?.data.length" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3"><ActivityCard v-for="a in data.data" :key="a.id" :a="a" /></div><p v-else class="card p-6 text-muted">Belum ada kegiatan. Setujui laporan dulu, lalu buat kegiatan dari titik itu.</p><Pager v-model="page" :pages="data?.pages || 0" /></LoadState></div></template>
<script setup lang="ts">
const page = ref(1), { data, loading, error, reload } = useLoad<any>(() => `/api/activities?page=${page.value}`)
</script>
