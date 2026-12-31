<template>
  <div class="page"><LoadState :loading="loading" :error="error" :has="!!r" @retry="reload"><div v-if="r" class="grid gap-8 lg:grid-cols-[1fr_22rem]">
    <article class="min-w-0">
      <StatusBadge :status="r.status" /><h1 class="mt-2 break-words text-3xl">{{ r.title }}</h1>
      <p class="mt-1 text-muted">{{ code(r.id) }}, dilaporkan {{ fmtDate(r.created_at) }}</p>
      <div v-if="(r.mine || r.guest) && (r.revision_note || r.rejection_reason)" class="mt-4 rounded-lg bg-[#FDEEDD] p-4"><strong>{{ r.rejection_reason ? 'Alasan ditolak' : 'Perlu diperbaiki' }}:</strong> {{ r.rejection_reason || r.revision_note }}</div>
      <p v-else class="mt-4">{{ STATUS[r.status].next }}</p>
      <div v-if="r.guest" class="mt-4 rounded-lg bg-[#E6F1EC] p-4"><p>Simpan link halaman ini untuk memantau laporanmu. Tanpa akun, link ini tidak bisa dikirim ulang.</p><button class="btn mt-3" @click="copy">Salin link</button></div>
      <div v-if="r.mine && r.status === 'pending'" class="mt-4 flex gap-3"><NuxtLink :to="`/reports/${r.id}/edit`" class="btn">Ubah</NuxtLink><button class="btn btn-bad" :disabled="busy" @click="remove">Hapus</button></div>
      <img :src="pic(photo || r.images[0])" :alt="`Foto ${r.title}`" class="mt-5 max-h-[30rem] w-full rounded-xl bg-[#E4E9E5] object-contain">
      <div v-if="r.images.length > 1" class="mt-3 flex gap-3"><button v-for="(i, n) in r.images" :key="i" :aria-label="`Lihat foto ${n + 1}`" @click="photo = i"><img :src="pic(i)" alt="" class="h-20 w-20 rounded-lg object-cover"></button></div>
      <dl class="my-6 grid gap-4 border-y border-line py-4 sm:grid-cols-3"><div><dt class="text-sm text-muted">Kategori</dt><dd class="font-semibold">{{ r.category }}</dd></div><div><dt class="text-sm text-muted">Keparahan</dt><dd class="font-semibold">{{ SEVERITY[r.severity].label }}</dd></div><div><dt class="text-sm text-muted">Koordinat</dt><dd class="font-semibold">{{ r.latitude.toFixed(5) }}, {{ r.longitude.toFixed(5) }}</dd></div></dl>
      <p class="whitespace-pre-line break-words">{{ r.description }}</p>
      <section v-for="x in r.results" :key="x.after_image_id" class="mt-8"><h2 class="mb-3 text-xl">Hasil pembersihan, {{ fmtDate(x.cleaned_on) }}</h2><BeforeAfter :before="x.before_image_id" :after="x.after_image_id" /><p class="mt-2 break-words">{{ x.notes }}<template v-if="x.waste_weight_kg"> Berat tertimbang {{ x.waste_weight_kg.toLocaleString('id-ID') }} kg.</template></p></section>
      <section class="mt-8"><h2 class="mb-3 text-xl">Riwayat status</h2><ol class="space-y-3"><li v-for="(h, i) in r.history" :key="i" class="flex flex-wrap items-center gap-3"><StatusBadge :status="h.status" /><span class="text-sm text-muted">{{ fmtTime(h.created_at) }}</span></li></ol></section>
    </article>
    <aside class="space-y-5">
      <div class="h-64 overflow-hidden rounded-xl border border-line"><BaseMap :points="[r]" :center="{ lat: r.latitude, lng: r.longitude }" :zoom="16" :origin="origin" :route="route" @tap="tap" /></div>
      <p class="break-words text-sm">{{ r.hide_exact && !r.mine && !r.guest && me?.role !== 'admin' ? 'Lokasi disamarkan sekitar 100 m untuk menjaga privasi.' : r.address || 'Alamat belum tersedia.' }}</p>
      <div class="card p-4"><DistancePanel v-model:origin="origin" v-model:picking="picking" v-model:route="route" :dest="{ lat: r.latitude, lng: r.longitude }" /></div>
      <template v-if="PUBLIC_STATUS.includes(r.status)">
        <NuxtLink v-if="current" :to="`/activities/${current.id}`" class="btn btn-main w-full">Bantu bersihkan</NuxtLink>
        <NuxtLink v-else-if="['verified', 'reopened'].includes(r.status) && me && me.role !== 'user'" :to="`/activities/create?report=${r.id}`" class="btn btn-main w-full">Buat kegiatan bersih</NuxtLink>
        <form class="card p-4" @submit.prevent="tell"><h2 class="mb-3 text-lg">Laporkan kondisi terbaru</h2>
          <template v-if="me"><select v-model="cond" class="field" aria-label="Kondisi"><option value="" disabled>Pilih kondisi</option><option v-for="(l, k) in CONDITION" :key="k" :value="k">{{ l }}</option></select><input v-model="note" class="field mt-3" maxlength="500" placeholder="Catatan (boleh kosong)" aria-label="Catatan"><button class="btn mt-3 w-full" :disabled="busy || !cond">Kirim kondisi</button></template>
          <p v-else><NuxtLink :to="`/login?next=/reports/${r.id}`" class="link">Masuk</NuxtLink> untuk mengirim kondisi.</p></form>
      </template>
    </aside>
  </div></LoadState></div>
</template>
<script setup lang="ts">
const me = useMe(), id = useRoute().params.id, key = String(useRoute().query.key || ''), qs = key ? '?key=' + encodeURIComponent(key) : '', pic = (i: string) => img(i) + qs, { data: r, loading, error, reload } = useLoad<any>(() => `/api/reports/${id}${qs}`), { busy, send } = useSend()
const photo = ref(''), origin = ref<any>(null), route = ref<any>(null), picking = ref(false), cond = ref(''), note = ref('')
const current = computed(() => r.value?.activities.find((a: any) => ['scheduled', 'ongoing'].includes(a.status)))
function tap(p: any) { if (picking.value) { origin.value = p; picking.value = false } }
async function copy() { try { await navigator.clipboard.writeText(location.href); toast('Link disalin.') } catch { toast('Tidak bisa menyalin otomatis. Salin dari kolom alamat browser.', true) } }
async function tell() { if (await send(`/api/reports/${id}/condition`, 'POST', { condition: cond.value, note: note.value }, 'Terima kasih, admin akan melihat info ini.')) { cond.value = ''; note.value = '' } }
async function remove() { if (confirm('Hapus laporan ini? Tidak bisa dikembalikan.') && await send(`/api/reports/${id}`, 'DELETE', undefined, 'Laporan dihapus.')) navigateTo('/my-reports') }
</script>
