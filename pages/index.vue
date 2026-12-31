<template>
  <div>
    <section class="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-[5fr_6fr] md:items-center md:py-14">
      <div>
        <h1 class="text-5xl font-extrabold leading-[1.05] lg:text-6xl">Temukan. Petakan. Bersihkan.</h1>
        <p class="mt-5 max-w-md text-lg text-muted">Laporkan sampah liar di sekitar {{ cfg.campusName }}, lalu ikut membersihkannya bareng relawan.</p>
        <div class="mt-7 flex flex-wrap gap-3"><NuxtLink to="/reports/create" class="btn btn-main px-6">Laporkan sampah</NuxtLink><NuxtLink to="/map" class="btn px-6">Jelajahi peta</NuxtLink></div>
      </div>
      <div class="relative h-80 overflow-hidden rounded-2xl border border-line md:h-[27rem]">
        <BaseMap ref="map" :points="points" :zoom="14" @select="navigateTo(`/reports/${$event.id}`)" />
        <p v-if="reports && !points.length" class="absolute inset-x-3 bottom-8 rounded-lg bg-white p-3 text-sm shadow">Belum ada titik yang terverifikasi. Laporan pertamamu bisa muncul di sini.</p>
      </div>
    </section>
    <section id="dampak" class="bg-forest text-white"><div class="mx-auto max-w-6xl px-4 py-10 sm:px-6"><h2 class="mb-5 text-xl">Dampak sejauh ini</h2>
      <dl class="grid gap-6 sm:grid-cols-3"><div v-for="[k, l] in impact" :key="k" class="flex flex-col-reverse"><dt>{{ l }}</dt><dd class="text-5xl font-extrabold tabular-nums text-lime">{{ stats?.[k] ?? '–' }}</dd></div></dl>
    </div></section>
    <section id="cara-kerja" class="page py-14"><h2 class="mb-6 text-3xl">Dari laporan sampai bersih</h2>
      <ol class="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4"><li v-for="(s, i) in how" :key="s[0]" class="border-t-4 border-lime pt-4"><h3 class="text-lg">{{ i + 1 }}. {{ s[0] }}</h3><p class="mt-1 text-muted">{{ s[1] }}</p></li></ol></section>
    <section class="page pt-0"><div class="mb-5 flex items-end justify-between gap-4"><h2 class="text-3xl">Kegiatan terdekat</h2><NuxtLink to="/activities" class="link">Lihat semua</NuxtLink></div>
      <div v-if="acts?.data.length" class="grid gap-4 md:grid-cols-3"><ActivityCard v-for="a in acts.data.slice(0, 3)" :key="a.id" :a="a" /></div>
      <p v-else-if="acts" class="card p-6 text-muted">Belum ada kegiatan terjadwal. Kegiatan muncul setelah titik sampah diverifikasi.</p></section>
  </div>
</template>
<script setup lang="ts">
const cfg = useRuntimeConfig().public, map = ref<any>()
const { data: stats } = useLoad<any>(() => '/api/stats'), { data: reports } = useLoad<any>(() => '/api/reports'), { data: acts } = useLoad<any>(() => '/api/activities?status=scheduled')
const points = computed(() => reports.value?.data || [])
watch(points, async (p) => { await nextTick(); setTimeout(() => map.value?.fit(p), 300) })
const impact = [['verified', 'laporan terverifikasi'], ['resolved', 'titik selesai dibersihkan'], ['volunteers', 'relawan yang hadir']]
const how = [['Laporkan', 'Kirim foto dan titik lokasinya dari HP.'], ['Verifikasi', 'Admin memeriksa foto, lokasi, dan duplikat.'], ['Aksi', 'Relawan bergabung dan membersihkan bersama.'], ['Dokumentasikan', 'Foto sebelum dan sesudah diperiksa sebelum titik dinyatakan selesai.']]
</script>
