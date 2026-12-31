<template><div class="page max-w-xl"><h1 class="mb-6 text-3xl">Ubah laporan</h1>
  <LoadState :loading="loading" :error="error" :has="!!r" @retry="reload">
    <template v-if="r?.mine && r.status === 'pending'"><p v-if="r.revision_note" class="mb-6 rounded-lg bg-[#FDEEDD] p-4"><strong>Yang perlu diperbaiki:</strong> {{ r.revision_note }}</p><ReportForm :initial="r" /></template>
    <p v-else>Laporan ini sudah tidak bisa diubah.</p></LoadState></div></template>
<script setup lang="ts">
definePageMeta({ auth: true })
const id = useRoute().params.id, { data: r, loading, error, reload } = useLoad<any>(() => `/api/reports/${id}`)
</script>
