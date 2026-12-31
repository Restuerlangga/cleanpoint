<template>
  <div class="page"><div class="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 class="text-3xl">Kegiatan bersih</h1><NuxtLink v-if="me && me.role !== 'user'" to="/activities/create" class="btn btn-main">Buat kegiatan</NuxtLink></div>
    <label class="label" for="st">Status</label><select id="st" v-model="status" class="field mb-6 sm:w-64" @change="page = 1"><option value="">Semua</option><option v-for="(s, k) in ACT_STATUS" :key="k" :value="k">{{ s.label }}</option></select>
    <LoadState :loading="loading" :error="error" :has="!!data" @retry="reload"><div v-if="data?.data.length" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3"><ActivityCard v-for="a in data.data" :key="a.id" :a="a" /></div><p v-else class="card p-6 text-muted">Belum ada kegiatan di sini.</p><Pager v-model="page" :pages="data?.pages || 0" /></LoadState></div>
</template>
<script setup lang="ts">
const me = useMe(), status = ref(''), page = ref(1), { data, loading, error, reload } = useLoad<any>(() => `/api/activities?status=${status.value}&page=${page.value}`)
</script>
