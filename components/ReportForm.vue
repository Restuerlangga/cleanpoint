<template>
  <form novalidate @submit.prevent="next">
    <ol class="mb-6 grid grid-cols-4 gap-2" aria-label="Tahap laporan">
      <li v-for="(s, i) in steps" :key="s" class="border-t-4 pt-2 text-sm font-semibold" :class="i <= step ? 'border-forest text-forest' : 'border-line text-muted'" :aria-current="i === step ? 'step' : undefined">{{ s }}</li>
    </ol>
    <section v-show="step === 0">
      <h2 class="text-xl">Foto sampahnya</h2><p class="mb-4 mt-1 text-muted">1 sampai 3 foto. Hindari wajah orang dan plat nomor.</p>
      <div v-if="initial && !f.photos.length" class="mb-3"><p class="mb-2 text-sm">Foto sekarang. Menambah foto baru akan mengganti semuanya.</p><div class="grid grid-cols-3 gap-3"><img v-for="id in initial.images" :key="id" :src="img(id)" alt="Foto laporan" class="aspect-square w-full rounded-lg object-cover"></div></div>
      <PhotoPicker v-model="f.photos" />
    </section>
    <section v-show="step === 1" class="space-y-5">
      <h2 class="text-xl">Detail laporan</h2>
      <div><label class="label" for="title">Judul</label><input id="title" v-model="f.title" class="field" maxlength="100" placeholder="Tumpukan plastik di samping jembatan"></div>
      <div><label class="label" for="cat">Kategori</label><select id="cat" v-model="f.category_id" class="field"><option :value="null" disabled>Pilih kategori</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}{{ c.description ? ` (${c.description})` : '' }}</option></select></div>
      <div><label class="label" for="desc">Deskripsi</label><textarea id="desc" v-model="f.description" class="field" rows="4" maxlength="1500" placeholder="Kondisi, perkiraan luas, akses ke lokasi, dan bahaya kalau ada" /></div>
      <fieldset><legend class="label">Tingkat keparahan</legend><div class="space-y-2">
        <label v-for="(s, k) in SEVERITY" :key="k" class="card flex cursor-pointer gap-3 p-3 has-[:checked]:border-forest has-[:checked]:bg-[#E6F1EC]"><input v-model="f.severity" type="radio" :value="k" name="severity" class="mt-1 h-4 w-4 accent-forest"><span><strong>{{ s.label }}</strong><span class="block text-sm text-muted">{{ s.hint }}</span></span></label></div></fieldset>
    </section>
    <section v-if="step === 2">
      <h2 class="text-xl">Lokasi sampah</h2><p class="mb-4 mt-1 text-muted">Pakai GPS kalau kamu sedang di lokasi, atau ketuk peta dan geser pinnya.</p>
      <button type="button" class="btn mb-3 w-full" :disabled="finding" @click="gps"><LocateFixed class="h-5 w-5" />{{ finding ? 'Mencari lokasi…' : 'Pakai lokasiku sekarang' }}</button>
      <p v-if="note" class="mb-3 rounded-lg bg-[#FDEEDD] p-3 text-sm" role="status">{{ note }}</p>
      <div class="h-80 overflow-hidden rounded-xl border border-line"><BaseMap ref="map" v-model:pin="pin" :center="pin" :zoom="pin ? 17 : 15" @tap="pin = $event" /></div>
      <p class="hint">{{ pin ? `Koordinat ${pin.lat.toFixed(6)}, ${pin.lng.toFixed(6)}` : 'Belum ada titik yang dipilih.' }}</p>
      <label class="label mt-4" for="addr">Alamat atau patokan</label><input id="addr" v-model="f.address" class="field" maxlength="300" placeholder="Terisi otomatis kalau tersedia" @input="typed = true">
    </section>
    <section v-show="step === 3">
      <h2 class="mb-4 text-xl">Tinjau laporan</h2>
      <div class="mb-4 grid grid-cols-3 gap-3"><img v-for="(p, i) in f.photos.length ? f.photos : (initial?.images || []).map(img)" :key="i" :src="p" alt="Foto laporan" class="aspect-square w-full rounded-lg object-cover"></div>
      <dl class="divide-y divide-line border-y border-line"><div v-for="[k, x] in summary" :key="k" class="grid grid-cols-[7rem_1fr] gap-3 py-2.5"><dt class="text-muted">{{ k }}</dt><dd class="whitespace-pre-line break-words">{{ x }}</dd></div></dl>
      <div v-if="!initial && !me" class="mt-5"><label class="label" for="gn">Namamu (boleh kosong)</label><input id="gn" v-model="f.guest_name" class="field" maxlength="60" autocomplete="name"><p class="hint">Hanya terlihat oleh admin.</p></div>
      <label v-if="!initial" class="mt-5 flex cursor-pointer gap-3"><input v-model="agree" type="checkbox" class="mt-1 h-5 w-5 shrink-0 accent-forest"><span>Lokasinya benar, dan aku paham laporan ini bisa tampil untuk publik setelah diverifikasi.</span></label>
    </section>
    <p v-if="error" class="mt-4 font-medium text-bad" role="alert">{{ error }}</p>
    <div class="mt-6 flex gap-3"><button v-if="step" type="button" class="btn" @click="step--; error = ''">Kembali</button><button class="btn btn-main flex-1" :disabled="busy">{{ busy ? 'Mengirim…' : step < 3 ? 'Lanjut' : initial ? 'Simpan perubahan' : 'Kirim laporan' }}</button></div>
  </form>
</template>
<script setup lang="ts">
import { LocateFixed } from 'lucide-vue-next'
const props = defineProps<{ initial?: any }>()
const me = useMe(), o = props.initial, steps = ['Foto', 'Detail', 'Lokasi', 'Tinjau'], step = ref(0), error = ref(''), agree = ref(false), busy = ref(false)
const f = reactive({ photos: [] as string[], title: o?.title || '', description: o?.description || '', category_id: o?.category_id ?? null as number | null, severity: o?.severity || '', address: o?.address || '', guest_name: '' })
const pin = ref<{ lat: number, lng: number } | null>(o ? { lat: o.latitude, lng: o.longitude } : null)
const { data: cats } = useLoad<any[]>(() => '/api/categories')
const map = ref<any>(), finding = ref(false), note = ref(''), typed = ref(!!o?.address)
async function gps() {
  finding.value = true; note.value = ''
  try { const p = await locate(); pin.value = { lat: p.lat, lng: p.lng }; map.value?.go(p); if (p.accuracy > 50) note.value = `Akurasi GPS sekitar ${Math.round(p.accuracy)} m. Geser pin kalau belum pas.` } catch (e: any) { note.value = e.message + ' Ketuk peta untuk memilih titiknya.' }
  finding.value = false
}
let turn = 0
watch(pin, async (p) => {
  const mine = ++turn
  if (!p || typed.value) return
  await new Promise(r => setTimeout(r, 900)) // tunggu sampai pin berhenti digeser
  if (mine !== turn) return
  try { const r = await $fetch<any>('/api/reverse', { query: p }); if (mine === turn && !typed.value) f.address = r.address || '' } catch { /* alamat boleh kosong */ }
})
const summary = computed(() => [['Judul', f.title], ['Kategori', cats.value?.find(c => c.id === f.category_id)?.name], ['Keparahan', SEVERITY[f.severity]?.label], ['Deskripsi', f.description], ['Lokasi', f.address || (pin.value ? `${pin.value.lat.toFixed(6)}, ${pin.value.lng.toFixed(6)}` : '')]] as [string, string][])
const checks = [
  () => !f.photos.length && !o ? 'Tambahkan minimal 1 foto.' : '',
  () => f.title.trim().length < 5 ? 'Judul minimal 5 karakter.' : !f.category_id ? 'Pilih kategori.' : f.description.trim().length < 10 ? 'Deskripsi minimal 10 karakter.' : !f.severity ? 'Pilih tingkat keparahan.' : '',
  () => !pin.value ? 'Pilih lokasi sampahnya dulu.' : '',
  () => !agree.value && !o ? 'Centang persetujuan dulu.' : ''
]
async function next() {
  if (busy.value) return
  error.value = checks[step.value]!()
  if (error.value) return
  if (step.value < 3) { step.value++; scrollTo(0, 0); return }
  busy.value = true
  try {
    const r = await $fetch<any>(o ? `/api/reports/${o.id}` : '/api/reports', { method: o ? 'PATCH' : 'POST', body: { ...f, latitude: pin.value!.lat, longitude: pin.value!.lng, agree: agree.value } })
    toast(o ? 'Perubahan tersimpan.' : 'Laporan terkirim. Admin akan memeriksanya.')
    await navigateTo({ path: `/reports/${r.id}`, query: r.key ? { key: r.key } : {} })
  } catch (e) { error.value = errText(e) } finally { busy.value = false }
}
</script>
