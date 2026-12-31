<template>
  <section aria-label="Jarak dan rute">
    <div class="mb-3 grid grid-cols-2 gap-2" role="group" aria-label="Mode perjalanan">
      <button v-for="m in modes" :key="m.id" type="button" class="btn" :class="mode === m.id && '!border-forest !bg-[#E6F1EC] text-forest'" :aria-pressed="mode === m.id" @click="mode = m.id"><component :is="m.icon" class="h-5 w-5" />{{ m.text }}</button>
    </div>
    <button type="button" class="btn btn-main w-full" :disabled="busy" @click="gps"><Navigation class="h-5 w-5" />{{ busy ? 'Menghitung…' : origin ? 'Hitung ulang dari lokasiku' : 'Hitung jarak dari lokasiku' }}</button>
    <button type="button" class="link mt-2 min-h-11 w-full text-sm" @click="picking = !picking">{{ picking ? 'Batal pilih titik asal' : 'Pilih titik asal di peta' }}</button>
    <p v-if="picking" class="rounded-lg bg-[#E6F1EC] p-3 text-sm" role="status">Ketuk peta di titik keberangkatanmu.</p>
    <p v-if="note" class="mt-2 rounded-lg bg-[#FDEEDD] p-3 text-sm" role="status">{{ note }}</p>
    <dl v-if="result" ref="box" class="mt-3 divide-y divide-line border-y border-line">
      <div class="flex justify-between gap-4 py-2"><dt>Garis lurus</dt><dd class="font-bold">{{ fmtDist(result.straight_meters) }}</dd></div>
      <template v-if="result.route">
        <div class="flex justify-between gap-4 py-2"><dt>Lewat jalan</dt><dd class="font-bold">{{ fmtDist(result.route.distance_meters) }}</dd></div>
        <div class="flex justify-between gap-4 py-2"><dt>Perkiraan waktu {{ mode === 'foot' ? 'jalan kaki' : 'mobil' }}</dt><dd class="font-bold">{{ fmtDur(result.route.duration_seconds) }}</dd></div>
      </template>
    </dl>
    <p v-if="result?.route" class="hint">Perkiraan dari {{ result.route.provider }}, bisa berbeda dengan kondisi lapangan.</p>
  </section>
</template>
<script setup lang="ts">
import { Car, Footprints, Navigation } from 'lucide-vue-next'
type LL = { lat: number, lng: number }
const props = defineProps<{ dest: LL }>()
const origin = defineModel<LL | null>('origin', { required: true }), picking = defineModel<boolean>('picking', { required: true }), route = defineModel<any>('route', { required: true })
const modes = [{ id: 'foot', text: 'Jalan kaki', icon: Footprints }, { id: 'car', text: 'Mobil', icon: Car }] as const
const mode = ref<'foot' | 'car'>('foot'), busy = ref(false), note = ref(''), result = ref<any>(null), box = ref<HTMLElement>()
let turn = 0
async function gps() {
  note.value = ''; busy.value = true
  try { const p = await locate(); picking.value = false; origin.value = { lat: p.lat, lng: p.lng } } catch (e: any) { note.value = e.message + ' Pilih titik asal di peta.'; picking.value = true; busy.value = false }
}
watch([origin, mode, () => props.dest.lat, () => props.dest.lng], async () => {
  const mine = ++turn
  result.value = null; route.value = null
  if (!origin.value) return
  note.value = ''; busy.value = true
  try {
    const r = await $fetch<any>('/api/routes', { method: 'POST', body: { origin: origin.value, destination: { lat: props.dest.lat, lng: props.dest.lng }, profile: mode.value } })
    if (mine !== turn) return
    result.value = r; route.value = r.route?.geometry || null; note.value = r.message || ''
    await nextTick(); box.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  } catch (e) { if (mine === turn) note.value = errText(e) } finally { if (mine === turn) busy.value = false }
})
</script>
