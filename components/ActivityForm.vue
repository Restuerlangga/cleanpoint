<template>
  <form class="space-y-5" novalidate @submit.prevent="save">
    <div v-if="!initial"><label class="label" for="rep">Titik laporan</label><select id="rep" v-model="report" class="field"><option :value="null" disabled>Pilih titik yang belum ditangani</option><option v-for="r in reports?.data" :key="r.id" :value="r.id">{{ code(r.id) }}: {{ r.title }}</option></select><p v-if="reports && !reports.data.length" class="hint">Belum ada titik terverifikasi yang menunggu penanganan.</p></div>
    <div><label class="label" for="t">Judul kegiatan</label><input id="t" v-model="f.title" class="field" maxlength="100"></div>
    <div><label class="label" for="d">Tujuan</label><textarea id="d" v-model="f.description" class="field" rows="3" maxlength="1500" /></div>
    <div><label class="label" for="l">Titik kumpul</label><input id="l" v-model="f.location_text" class="field" maxlength="200"></div>
    <div class="grid gap-5 sm:grid-cols-2"><div><label class="label" for="s">Mulai (WIB)</label><input id="s" v-model="f.starts_at" type="datetime-local" class="field"></div><div><label class="label" for="e">Selesai (WIB)</label><input id="e" v-model="f.ends_at" type="datetime-local" class="field"></div></div>
    <div class="grid gap-5 sm:grid-cols-2"><div><label class="label" for="c">Kuota relawan</label><input id="c" v-model.number="f.capacity" type="number" min="1" max="500" class="field"></div><div><label class="label" for="k">Kontak koordinator</label><input id="k" v-model="f.contact" class="field" maxlength="100"><p class="hint">Hanya terlihat oleh pengguna yang sudah masuk.</p></div></div>
    <div><label class="label" for="q">Perlengkapan</label><input id="q" v-model="f.equipment" class="field" maxlength="500" placeholder="Sarung tangan, kantong sampah, masker"></div>
    <div><label class="label" for="n">Ketentuan keselamatan</label><textarea id="n" v-model="f.safety_notes" class="field" rows="3" maxlength="1000" /></div>
    <button class="btn btn-main w-full" :disabled="busy">{{ busy ? 'Menyimpan…' : initial ? 'Simpan perubahan' : 'Buat kegiatan' }}</button>
  </form>
</template>
<script setup lang="ts">
const props = defineProps<{ initial?: any }>(), emit = defineEmits<{ saved: [id: number] }>()
const o = props.initial, { busy, send } = useSend(), report = ref<number | null>(Number(useRoute().query.report) || null)
const f = reactive({ title: o?.title || '', description: o?.description || '', location_text: o?.location_text || '', starts_at: o ? toLocal(o.starts_at) : '', ends_at: o ? toLocal(o.ends_at) : '', capacity: o?.capacity || 10, contact: o?.contact || '', equipment: o?.equipment || '',
  safety_notes: o ? o.safety_notes || '' : 'Pakai sarung tangan dan alas kaki tertutup. Jangan menyentuh benda tajam, limbah medis, atau bahan kimia. Laporkan ke koordinator.' })
const { data: reports } = o ? { data: ref<any>(null) } : useLoad<any>(() => '/api/reports?status=verified,reopened')
async function save() {
  const body: any = { ...f, starts_at: toIso(f.starts_at), ends_at: toIso(f.ends_at) }
  if (!o) body.report_id = report.value
  const r = await send(o ? `/api/activities/${o.id}` : '/api/activities', o ? 'PATCH' : 'POST', body, o ? 'Kegiatan diperbarui.' : 'Kegiatan dibuat.')
  if (r) emit('saved', o?.id || r.id)
}
</script>
