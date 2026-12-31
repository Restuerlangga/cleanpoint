<template>
  <div class="page"><div class="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 class="text-3xl">Laporanku</h1><NuxtLink to="/reports/create" class="btn btn-main">Laporkan sampah</NuxtLink></div>
    <label class="label" for="st">Status</label><select id="st" v-model="status" class="field mb-6 sm:w-64" @change="page = 1"><option value="">Semua status</option><option v-for="(s, k) in STATUS" :key="k" :value="k">{{ s.label }}</option></select>
    <LoadState :loading="loading" :error="error" :has="!!data" @retry="reload"><div v-if="data?.data.length" class="grid gap-4 md:grid-cols-2"><ReportCard v-for="r in data.data" :key="r.id" :r="r"><span v-if="r.revision_note || r.rejection_reason" class="mt-1 block break-words text-sm font-medium text-wait">{{ r.rejection_reason || 'Perlu diperbaiki: ' + r.revision_note }}</span></ReportCard></div>
      <p v-else class="card p-6 text-muted">{{ status ? 'Tidak ada laporan dengan status ini.' : 'Kamu belum pernah melapor.' }}</p><Pager v-model="page" :pages="data?.pages || 0" /></LoadState></div>
</template>
<script setup lang="ts">
definePageMeta({ auth: true })
const status = ref(''), page = ref(1), { data, loading, error, reload } = useLoad<any>(() => `/api/reports?mine=1&status=${status.value}&page=${page.value}`)
</script>
