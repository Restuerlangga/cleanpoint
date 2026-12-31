<template>
  <div>
    <div v-if="photos.length" class="mb-3 grid grid-cols-3 gap-3">
      <figure v-for="(p, i) in photos" :key="i" class="relative"><img :src="p" :alt="`Foto ${i + 1}`" class="aspect-square w-full rounded-lg object-cover">
        <button type="button" class="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-full bg-ink text-white" :aria-label="`Hapus foto ${i + 1}`" @click="photos = photos.filter((_, n) => n !== i)"><X class="h-5 w-5" /></button></figure>
    </div>
    <label v-if="photos.length < max" class="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#8B9890] bg-white p-4 text-center font-semibold focus-within:outline focus-within:outline-[3px] focus-within:outline-[#E59A1C] hover:border-forest">
      <Camera class="h-7 w-7 text-forest" />{{ busy ? 'Memproses foto…' : label }}
      <input type="file" accept="image/*" :multiple="max > 1" class="sr-only" :disabled="busy" @change="add">
    </label>
    <p v-if="error" class="mt-2 font-medium text-bad" role="alert">{{ error }}</p>
  </div>
</template>
<script setup lang="ts">
import { Camera, X } from 'lucide-vue-next'
const props = withDefaults(defineProps<{ max?: number, label?: string }>(), { max: 3, label: 'Ambil atau pilih foto' })
const photos = defineModel<string[]>({ required: true })
const busy = ref(false), error = ref('')
async function add(e: Event) {
  const input = e.target as HTMLInputElement, files = [...input.files || []]
  busy.value = true; error.value = ''
  for (const f of files.slice(0, props.max - photos.value.length)) {
    try { photos.value = [...photos.value, await shrinkPhoto(f)]; await nextTick() } catch (x: any) { error.value = x.message }
  }
  if (files.length > props.max) error.value = `Maksimal ${props.max} foto.`
  busy.value = false; input.value = ''
}
</script>
