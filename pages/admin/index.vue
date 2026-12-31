<template>
  <div class="page"><h1 class="mb-6 text-3xl">Ringkasan</h1><LoadState :loading="loading" :error="error" :has="!!d" @retry="reload"><template v-if="d">
    <div class="mb-8 grid gap-4 md:grid-cols-2"><NuxtLink to="/admin/reports" class="card flex items-center justify-between gap-4 p-5 hover:border-forest"><span class="font-semibold">Laporan menunggu verifikasi</span><strong class="text-4xl" :class="d.kpi.pending && 'text-wait'">{{ d.kpi.pending }}</strong></NuxtLink><NuxtLink to="/admin/cleanup-results" class="card flex items-center justify-between gap-4 p-5 hover:border-forest"><span class="font-semibold">Hasil bersih menunggu diperiksa</span><strong class="text-4xl" :class="d.kpi.results_pending && 'text-wait'">{{ d.kpi.results_pending }}</strong></NuxtLink></div>
    <dl class="grid grid-cols-2 gap-6 border-y border-line py-6 md:grid-cols-5"><div v-for="[k, l] in kpis" :key="k" class="flex flex-col-reverse"><dt class="text-sm text-muted">{{ l }}</dt><dd class="text-3xl font-extrabold tabular-nums">{{ d.kpi[k] }}</dd></div></dl>
    <h2 class="mb-3 mt-8 text-xl">Aktivitas terbaru</h2><ul class="divide-y divide-line"><li v-for="l in log?.data.slice(0, 8)" :key="l.id" class="py-3">{{ l.action }} #{{ l.entity_id }}<span class="block text-sm text-muted">{{ l.actor }}, {{ fmtTime(l.created_at) }}</span></li></ul><p v-if="log && !log.data.length" class="text-muted">Belum ada tindakan admin.</p>
  </template></LoadState></div>
</template>
<script setup lang="ts">
const { data: d, loading, error, reload } = useLoad<any>(() => '/api/admin/analytics'), { data: log } = useLoad<any>(() => '/api/admin/audit')
const kpis = [['total', 'total laporan'], ['active', 'titik aktif'], ['resolved', 'titik selesai'], ['activities', 'kegiatan selesai'], ['volunteers', 'relawan hadir']]
</script>
