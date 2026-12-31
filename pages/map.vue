<template>
  <div class="relative h-[calc(100dvh-8rem)] md:h-[calc(100dvh-4rem)]">
    <h1 class="sr-only">Peta titik sampah</h1>
    <BaseMap ref="map" left :points="points" :active="sel?.id" :origin="origin" :route="route" @bounds="bbox = $event" @select="pick" @tap="tap" />
    <div class="pointer-events-none absolute inset-x-3 top-3 z-[500] flex flex-col gap-2 md:right-auto md:w-[30rem]">
      <form class="pointer-events-auto flex gap-2" role="search" @submit.prevent="search"><input v-model="text" class="field shadow" type="search" placeholder="Cari tempat" aria-label="Cari alamat atau tempat"><button class="btn shadow" aria-label="Cari"><Search class="h-5 w-5" /></button><button type="button" class="btn shadow" aria-label="Lokasi saya" @click="mine"><LocateFixed class="h-5 w-5" /></button><button type="button" class="btn shadow" :class="active && '!border-forest text-forest'" :aria-expanded="open" aria-label="Filter" @click="open = !open"><SlidersHorizontal class="h-5 w-5" />{{ active || '' }}</button></form>
      <ul v-if="places.length" class="card pointer-events-auto max-h-60 overflow-auto shadow"><li v-for="p in places" :key="p.name"><button class="w-full border-b border-line px-4 py-3 text-left text-sm hover:bg-paper" @click="map.go(p, 16); places = []">{{ p.name }}</button></li></ul>
      <div v-if="open" class="card pointer-events-auto grid grid-cols-2 gap-3 p-4 shadow">
        <label class="text-sm font-semibold">Status<select v-model="f.status" class="field mt-1"><option value="">Semua</option><option value="verified,reopened">Belum ditangani</option><option value="in_progress,resolved_pending_review">Dalam penanganan</option><option value="resolved">Selesai</option></select></label>
        <label class="text-sm font-semibold">Keparahan<select v-model="f.severity" class="field mt-1"><option value="">Semua</option><option v-for="(s, k) in SEVERITY" :key="k" :value="k">{{ s.label }}</option></select></label>
        <label class="col-span-2 text-sm font-semibold">Kategori<select v-model="f.category" class="field mt-1"><option value="">Semua</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select></label>
        <label class="text-sm font-semibold">Dari<input v-model="f.from" type="date" class="field mt-1"></label><label class="text-sm font-semibold">Sampai<input v-model="f.to" type="date" class="field mt-1"></label>
        <button class="btn col-span-2" @click="Object.assign(f, blank)">Hapus filter</button>
      </div>
    </div>
    <p v-if="msg && !sel" class="absolute bottom-8 left-1/2 z-[500] w-max max-w-[60%] -translate-x-1/2 rounded-lg bg-white px-3 py-2 text-sm font-medium shadow" role="status">{{ msg }}</p>
    <aside v-if="sel" class="absolute inset-x-0 bottom-0 z-[600] overflow-y-auto rounded-t-2xl border border-line bg-white p-4 shadow-xl md:inset-x-auto md:bottom-3 md:right-3 md:top-3 md:w-96 md:rounded-2xl" :class="picking ? 'max-h-[35%]' : 'max-h-[65%] md:max-h-none'" aria-label="Detail titik">
      <button class="btn float-right ml-2 !px-2.5" aria-label="Tutup" @click="close"><X class="h-5 w-5" /></button>
      <StatusBadge :status="sel.status" /><h2 class="mt-2 break-words text-lg leading-snug">{{ sel.title }}</h2><p class="text-sm text-muted">{{ code(sel.id) }}, {{ sel.category }}, keparahan {{ SEVERITY[sel.severity].label.toLowerCase() }}</p>
      <img v-if="sel.image_id && !picking" :src="img(sel.image_id)" :alt="`Foto ${sel.title}`" class="clear-both mt-3 h-40 w-full rounded-lg object-cover">
      <p class="my-3 break-words text-sm">{{ sel.hide_exact ? 'Lokasi disamarkan sekitar 100 m.' : sel.address || 'Alamat belum tersedia.' }}</p>
      <NuxtLink :to="`/reports/${sel.id}`" class="btn mb-4 w-full">Lihat detail laporan</NuxtLink>
      <DistancePanel :key="sel.id" v-model:origin="origin" v-model:picking="picking" v-model:route="route" :dest="{ lat: sel.latitude, lng: sel.longitude }" />
    </aside>
  </div>
</template>
<script setup lang="ts">
import { LocateFixed, Search, SlidersHorizontal, X } from 'lucide-vue-next'
definePageMeta({ bare: true })
const map = ref<any>(), bbox = ref(''), points = ref<any[]>([]), sel = ref<any>(null), origin = ref<any>(null), route = ref<any>(null), picking = ref(false), open = ref(false), text = ref(''), places = ref<any[]>([]), msg = ref('')
const blank = { status: '', severity: '', category: '' as any, from: '', to: '' }, f = reactive({ ...blank })
const active = computed(() => Object.values(f).filter(Boolean).length)
const { data: cats } = useLoad<any[]>(() => '/api/categories')
let timer: any, turn = 0
watch([bbox, f], () => { clearTimeout(timer); timer = setTimeout(load, 250) })
async function load() {
  const me = ++turn
  try {
    const r = await $fetch<any[]>('/api/map/reports', { query: { bbox: bbox.value, ...f } })
    if (me !== turn) return
    points.value = r
    msg.value = r.length ? `${r.length} titik di area ini` : active.value ? 'Tidak ada titik yang cocok. Coba ubah filter.' : 'Belum ada titik di area ini.'
  } catch (e) { if (me === turn) msg.value = errText(e) }
}
function pick(p: any) { sel.value = p; origin.value = null; route.value = null; picking.value = false; open.value = false }
function close() { sel.value = null; origin.value = null; route.value = null; picking.value = false }
function tap(p: any) { if (picking.value) { origin.value = p; picking.value = false } }
async function search() { places.value = []; try { places.value = await $fetch<any[]>('/api/geocode', { query: { q: text.value } }); if (!places.value.length) toast('Tempat tidak ditemukan.', true) } catch (e) { toast(errText(e), true) } }
async function mine() { try { const p = await locate(); map.value.go(p, 16) } catch (e: any) { toast(e.message, true) } }
onBeforeUnmount(() => clearTimeout(timer))
</script>
