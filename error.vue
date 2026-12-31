<template>
  <main class="grid min-h-screen place-items-center p-6 text-center">
    <div><h1 class="text-3xl">{{ error?.statusCode === 404 ? 'Halaman tidak ditemukan' : 'Ada yang salah' }}</h1>
      <p class="my-4 text-muted">{{ error?.statusCode === 404 ? 'Link-nya mungkin salah atau sudah dipindah.' : 'Muat ulang halaman, lalu coba lagi.' }}</p>
      <button class="btn btn-main" @click="clearError({ redirect: '/' })">Ke beranda</button></div>
  </main>
</template>
<script setup lang="ts">
defineProps<{ error: any }>()
</script>
