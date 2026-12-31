<template>
  <div class="page"><LoadState :loading="loading" :error="error" :has="!!a" @retry="reload"><div v-if="a" class="grid gap-8 lg:grid-cols-[1fr_22rem]">
    <div class="min-w-0">
      <StatusBadge :status="a.status" activity /><h1 class="mt-2 break-words text-3xl">{{ a.title }}</h1><p class="mt-1 text-muted">Koordinator {{ a.organizer }}</p>
      <div v-if="edit" class="card mt-6 p-5"><ActivityForm :initial="a" @saved="edit = false; reload()" /><button class="btn mt-3 w-full" @click="edit = false">Batal</button></div>
      <template v-else>
        <p class="mt-5 whitespace-pre-line break-words">{{ a.description }}</p>
        <dl class="mt-6 divide-y divide-line border-y border-line"><div v-for="[k, x] in info" :key="k" class="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]"><dt class="text-muted">{{ k }}</dt><dd class="whitespace-pre-line break-words">{{ x }}</dd></div></dl>
      </template>
      <section v-for="x in a.results" :key="x.id" class="mt-8"><h2 class="mb-3 text-xl">{{ x.status === 'approved' ? 'Hasil tervalidasi' : x.status === 'pending' ? 'Hasil menunggu diperiksa' : 'Hasil ditolak' }}</h2>
        <p v-if="x.status === 'rejected'" class="mb-3 rounded-lg bg-[#FDEEDD] p-4">{{ x.review_notes }}</p><BeforeAfter :before="x.before_image_id" :after="x.after_image_id" /><p class="mt-2 break-words">{{ x.notes }}</p><p class="text-sm text-muted">Dibersihkan {{ fmtDate(x.cleaned_on) }}, {{ x.disposal_method }}<template v-if="x.waste_weight_kg">, {{ x.waste_weight_kg.toLocaleString('id-ID') }} kg tertimbang</template></p></section>
      <section v-if="a.list" class="mt-8"><h2 class="mb-3 text-xl">Kehadiran peserta</h2><p v-if="!a.list.length" class="text-muted">Belum ada peserta.</p>
        <ul class="divide-y divide-line"><li v-for="p in a.list" :key="p.id"><label class="flex min-h-12 cursor-pointer items-center gap-3"><input type="checkbox" class="h-5 w-5 accent-forest" :checked="p.status === 'attended'" :disabled="busy" @change="attend(p, $event)">{{ p.name }}</label></li></ul></section>
      <section v-if="canSend" class="card mt-8 p-5"><h2 class="mb-4 text-xl">Kirim hasil bersih-bersih</h2><ResultForm :activity-id="a.id" @saved="reload" /></section>
    </div>
    <aside class="space-y-4">
      <div class="h-56 overflow-hidden rounded-xl border border-line"><BaseMap :points="[{ id: a.report_id, title: a.report_title, status: a.report_status, latitude: a.latitude, longitude: a.longitude }]" :center="{ lat: a.latitude, lng: a.longitude }" :zoom="16" still /></div>
      <NuxtLink :to="`/reports/${a.report_id}`" class="link block break-words">{{ code(a.report_id) }}: {{ a.report_title }}</NuxtLink>
      <div class="card p-4"><p class="mb-3"><strong class="text-2xl">{{ a.participants }}</strong> dari {{ a.capacity }} relawan</p>
        <template v-if="live"><NuxtLink v-if="!me" :to="`/login?next=/activities/${a.id}`" class="btn btn-main w-full">Masuk untuk bergabung</NuxtLink>
          <template v-else-if="a.joined"><p class="mb-3 font-semibold text-forest">{{ a.joined === 'attended' ? 'Kehadiranmu sudah dicatat.' : 'Kamu sudah terdaftar.' }}</p><button v-if="a.joined === 'joined'" class="btn w-full" :disabled="busy" @click="leave">Batal ikut</button></template>
          <button v-else class="btn btn-main w-full" :disabled="busy || a.participants >= a.capacity || past" @click="join">{{ past ? 'Pendaftaran ditutup' : a.participants >= a.capacity ? 'Kuota penuh' : 'Ikut kegiatan' }}</button></template>
        <p v-else class="text-muted">Kegiatan ini sudah ditutup.</p></div>
      <div v-if="a.manage && live" class="grid gap-2"><button class="btn" @click="edit = !edit">Ubah kegiatan</button><button v-if="a.status === 'scheduled'" class="btn" :disabled="busy" @click="set('ongoing')">Tandai berlangsung</button><button class="btn btn-bad" :disabled="busy" @click="set('cancelled')">Batalkan kegiatan</button></div>
    </aside>
  </div></LoadState></div>
</template>
<script setup lang="ts">
const me = useMe(), id = useRoute().params.id, { data: a, loading, error, reload } = useLoad<any>(() => `/api/activities/${id}`), { busy, send } = useSend(), edit = ref(false)
const live = computed(() => ['scheduled', 'ongoing'].includes(a.value?.status)), past = computed(() => new Date(a.value?.ends_at) < new Date())
const canSend = computed(() => live.value && new Date(a.value.starts_at) <= new Date() && (a.value.manage || a.value.joined) && a.value.report_status !== 'resolved_pending_review')
const info = computed(() => ([['Mulai', fmtTime(a.value.starts_at)], ['Selesai', fmtTime(a.value.ends_at)], ['Titik kumpul', a.value.location_text], ['Perlengkapan', a.value.equipment], ['Keselamatan', a.value.safety_notes], ['Kontak', a.value.contact || (me.value ? '' : 'Masuk untuk melihat kontak')]] as [string, string][]).filter(x => x[1]))
async function join() { if (await send(`/api/activities/${id}/join`, 'POST', undefined, 'Kamu terdaftar. Sampai ketemu di lokasi!')) reload() }
async function leave() { if (confirm('Batal ikut kegiatan ini?') && await send(`/api/activities/${id}/join`, 'DELETE', undefined, 'Keikutsertaan dibatalkan.')) reload() }
async function set(status: string) { if (status === 'cancelled' && !confirm('Batalkan kegiatan ini? Titiknya kembali berstatus belum ditangani.')) return; if (await send(`/api/activities/${id}`, 'PATCH', { status }, 'Status kegiatan diperbarui.')) reload() }
async function attend(p: any, e: Event) { const box = e.target as HTMLInputElement; if (await send(`/api/activities/${id}/attendance`, 'PATCH', { user_id: p.id, attended: box.checked })) p.status = box.checked ? 'attended' : 'joined'; else box.checked = !box.checked }
</script>
