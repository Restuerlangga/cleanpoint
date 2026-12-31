<template>
  <div class="page max-w-md"><h1 class="text-3xl">Masuk</h1><p class="mb-6 mt-1 text-muted">Untuk relawan, koordinator, dan admin. Melapor bisa tanpa akun.</p>
    <form class="space-y-5" novalidate @submit.prevent="go"><div><label class="label" for="em">Email</label><input id="em" v-model="email" type="email" autocomplete="email" class="field"></div><div><label class="label" for="pw">Password</label><input id="pw" v-model="password" type="password" autocomplete="current-password" class="field"></div>
      <p v-if="error" class="font-medium text-bad" role="alert">{{ error }}</p><button class="btn btn-main w-full" :disabled="busy">{{ busy ? 'Memeriksa…' : 'Masuk' }}</button></form>
    <p class="mt-6">Belum punya akun? <NuxtLink :to="{ path: '/register', query: route.query }" class="link">Daftar</NuxtLink></p></div>
</template>
<script setup lang="ts">
const route = useRoute(), email = ref(''), password = ref(''), error = ref(''), busy = ref(false)
async function go() { busy.value = true; error.value = ''; try { useMe().value = await $fetch<any>('/api/login', { method: 'POST', body: { email: email.value, password: password.value } }); await navigateTo(safeNext(route.query.next)) } catch (e) { error.value = errText(e) } finally { busy.value = false } }
</script>
