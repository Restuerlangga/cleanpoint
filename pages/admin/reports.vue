<template>
  <div class="page"><h1 class="mb-6 text-3xl">Laporan</h1><label class="label" for="st">Status</label><select id="st" v-model="status" class="field mb-6 sm:w-64" @change="page = 1"><option value="">Semua status</option><option v-for="(s, k) in STATUS" :key="k" :value="k">{{ s.label }}</option></select>
    <LoadState :loading="loading" :error="error" :has="!!data" @retry="reload"><p v-if="!data?.data.length" class="card p-6 text-muted">Tidak ada laporan dengan status ini.</p>
      <article v-for="r in data?.data" :key="r.id" class="card mb-4 p-4"><button class="flex w-full gap-4 text-left" :aria-expanded="open === r.id" @click="toggle(r)"><img v-if="r.image_id" :src="img(r.image_id)" alt="" class="h-20 w-20 shrink-0 rounded-lg object-cover"><span class="min-w-0"><StatusBadge :status="r.status" /><strong class="mt-1 block break-words">{{ r.title }}</strong><span class="text-sm text-muted">{{ code(r.id) }}, {{ r.reporter }}, {{ fmtDate(r.created_at) }}</span><span v-if="r.revision_note" class="block text-sm font-medium text-wait">Menunggu revisi pelapor</span><span v-if="r.nearby" class="block text-sm font-medium text-wait">Ada {{ r.nearby.length }} titik dalam 75 m</span></span></button>
        <div v-if="open === r.id" class="mt-5 grid gap-6 border-t border-line pt-5 md:grid-cols-2">
          <div class="min-w-0"><div class="mb-4 grid grid-cols-3 gap-2"><a v-for="i in r.images" :key="i" :href="img(i)" target="_blank"><img :src="img(i)" alt="Buka foto laporan" class="aspect-square w-full rounded-lg object-cover"></a></div><p class="whitespace-pre-line break-words">{{ r.description }}</p>
            <div v-if="r.nearby" class="mt-4"><h3>Kemungkinan duplikat</h3><p v-for="n in r.nearby" :key="n.id"><NuxtLink :to="`/reports/${n.id}`" class="link">{{ code(n.id) }}: {{ n.title }}</NuxtLink>, {{ n.distance }} m</p></div>
            <div v-if="r.conditions" class="mt-4"><h3>Kondisi dari pengguna</h3><p v-for="(k, i) in r.conditions" :key="i" class="break-words">{{ CONDITION[k.condition] }}{{ k.note ? ': ' + k.note : '' }} <span class="text-sm text-muted">({{ fmtDate(k.created_at) }})</span></p></div>
            <p v-if="r.rejection_reason" class="mt-4"><strong>Alasan ditolak:</strong> {{ r.rejection_reason }}</p></div>
          <div class="space-y-4"><div class="h-56 overflow-hidden rounded-lg border border-line"><BaseMap v-model:pin="pin" :center="pin" :zoom="17" /></div><p class="break-words text-sm">{{ r.address || 'Alamat belum tersedia' }}<span class="block text-muted">Geser pin untuk memperbaiki titiknya.</span></p>
            <div class="grid grid-cols-2 gap-3"><label class="text-sm font-semibold">Kategori<select v-model="f.category_id" class="field mt-1"><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select></label><label class="text-sm font-semibold">Keparahan<select v-model="f.severity" class="field mt-1"><option v-for="(s, k) in SEVERITY" :key="k" :value="k">{{ s.label }}</option></select></label></div>
            <label class="flex min-h-11 cursor-pointer items-center gap-3"><input v-model="f.hide_exact" type="checkbox" class="h-5 w-5 accent-forest">Samarkan lokasi untuk publik</label><button class="btn w-full" :disabled="busy" @click="save(r)">Simpan perubahan data</button>
            <template v-if="r.status === 'pending'"><label class="block text-sm font-semibold">Catatan untuk pelapor<textarea v-model="notes" class="field mt-1" rows="2" maxlength="500" :placeholder="r.guest ? 'Wajib untuk penolakan' : 'Wajib untuk revisi dan penolakan'" /></label><div class="grid gap-2 sm:grid-cols-3"><button class="btn btn-main" :disabled="busy" @click="decide(r, 'approve')">Setujui</button><button v-if="!r.guest" class="btn" :disabled="busy" @click="decide(r, 'revise')">Minta revisi</button><button class="btn btn-bad" :disabled="busy" @click="decide(r, 'reject')">Tolak</button></div></template>
            <NuxtLink v-if="['verified', 'reopened'].includes(r.status)" :to="`/activities/create?report=${r.id}`" class="btn btn-main w-full">Buat kegiatan bersih</NuxtLink><button v-if="r.status === 'resolved'" class="btn w-full" :disabled="busy" @click="reopen(r)">Tandai kotor lagi</button></div>
        </div></article><Pager v-model="page" :pages="data?.pages || 0" /></LoadState></div>
</template>
<script setup lang="ts">
const status = ref('pending'), page = ref(1), open = ref(0), notes = ref(''), pin = ref<any>(null), f = reactive({ category_id: 0, severity: '', hide_exact: false }), { busy, send } = useSend()
const { data, loading, error, reload } = useLoad<any>(() => `/api/admin/reports?status=${status.value}&page=${page.value}`), { data: cats } = useLoad<any[]>(() => '/api/admin/categories')
function toggle(r: any) { open.value = open.value === r.id ? 0 : r.id; notes.value = ''; pin.value = { lat: r.latitude, lng: r.longitude }; Object.assign(f, { category_id: r.category_id, severity: r.severity, hide_exact: r.hide_exact }) }
const edits = () => ({ ...f, latitude: pin.value.lat, longitude: pin.value.lng })
const dirty = (r: any) => pin.value.lat !== r.latitude || pin.value.lng !== r.longitude || f.category_id !== r.category_id || f.severity !== r.severity || f.hide_exact !== r.hide_exact
async function save(r: any) { if (await send(`/api/admin/reports/${r.id}`, 'PATCH', edits(), 'Data laporan diperbarui.')) reload() }
async function decide(r: any, action: string) {
  if (action !== 'approve' && !notes.value.trim()) return toast('Tulis alasannya supaya pelapor tahu.', true)
  if (action === 'reject' && !confirm('Tolak laporan ini? Keputusan ini tidak bisa diubah.')) return
  if (action === 'approve' && dirty(r) && !await send(`/api/admin/reports/${r.id}`, 'PATCH', edits())) return
  if (await send(`/api/admin/reports/${r.id}/verify`, 'PATCH', { action, notes: notes.value }, { approve: 'Laporan tampil di peta.', revise: 'Permintaan revisi terkirim.', reject: 'Laporan ditolak.' }[action])) { open.value = 0; reload() }
}
async function reopen(r: any) { if (confirm('Buka lagi titik ini?') && await send(`/api/admin/reports/${r.id}`, 'PATCH', { reopen: true }, 'Titik dibuka lagi.')) { open.value = 0; reload() } }
</script>
