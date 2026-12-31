<template>
  <form class="space-y-5" novalidate @submit.prevent="save">
    <div class="grid gap-5 sm:grid-cols-2">
      <div><p class="label">Foto sebelum</p><PhotoPicker v-model="before" :max="1" label="Pilih foto sebelum" /><p class="hint">Kalau kosong, dipakai foto dari laporan awal.</p></div>
      <div><p class="label">Foto sesudah</p><PhotoPicker v-model="after" :max="1" label="Pilih foto sesudah" /><p class="hint">Ambil dari sudut yang sama dengan foto sebelum.</p></div>
    </div>
    <div class="grid gap-5 sm:grid-cols-2"><div><label class="label" for="rd">Tanggal dibersihkan</label><input id="rd" v-model="f.cleaned_on" type="date" class="field"></div>
      <div><label class="label" for="rw">Berat sampah (kg)</label><input id="rw" v-model="f.weight" type="number" step="0.1" min="0" class="field"><p class="hint">Isi hanya kalau benar-benar ditimbang.</p></div></div>
    <div><label class="label" for="rp">Cara pembuangan</label><input id="rp" v-model="f.disposal_method" class="field" maxlength="300" placeholder="Contoh: dibawa ke TPS, plastik ke bank sampah"></div>
    <div><label class="label" for="rn">Catatan hasil</label><textarea id="rn" v-model="f.notes" class="field" rows="3" maxlength="1500" /></div>
    <button class="btn btn-main w-full" :disabled="busy">{{ busy ? 'Mengirim…' : 'Kirim hasil untuk diperiksa' }}</button>
  </form>
</template>
<script setup lang="ts">
const props = defineProps<{ activityId: number }>(), emit = defineEmits<{ saved: [] }>()
const before = ref<string[]>([]), after = ref<string[]>([]), { busy, send } = useSend()
const f = reactive({ cleaned_on: toLocal(new Date().toISOString()).slice(0, 10), weight: '' as any, disposal_method: '', notes: '' })
async function save() {
  if (!after.value.length) return toast('Tambahkan foto sesudah dibersihkan.', true)
  if (await send(`/api/activities/${props.activityId}/results`, 'POST', { before: before.value[0] || null, after: after.value[0], notes: f.notes, disposal_method: f.disposal_method, cleaned_on: f.cleaned_on, waste_weight_kg: f.weight === '' ? null : Number(f.weight) }, 'Hasil terkirim. Admin akan memeriksanya.')) emit('saved')
}
</script>
