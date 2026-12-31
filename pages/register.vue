<template>
  <div class="page max-w-md"><h1 class="mb-6 text-3xl">Buat akun</h1>
    <form class="space-y-5" novalidate @submit.prevent="go"><div><label class="label" for="nm">Nama</label><input id="nm" v-model="f.name" autocomplete="name" class="field" maxlength="60"></div><div><label class="label" for="em">Email</label><input id="em" v-model="f.email" type="email" autocomplete="email" class="field"></div>
      <div><label class="label" for="pw">Password</label><input id="pw" v-model="f.password" type="password" autocomplete="new-password" class="field"><p class="hint">Minimal 8 karakter.</p></div><div><label class="label" for="cp">Kampus atau komunitas (boleh kosong)</label><input id="cp" v-model="f.campus_affiliation" class="field" maxlength="100"></div>
      <label class="flex cursor-pointer gap-3"><input v-model="f.agree" type="checkbox" class="mt-1 h-5 w-5 shrink-0 accent-forest"><span>Aku setuju dengan <NuxtLink to="/privacy" target="_blank" class="link">kebijakan privasi</NuxtLink>.</span></label>
      <p v-if="error" class="font-medium text-bad" role="alert">{{ error }}</p><button class="btn btn-main w-full" :disabled="busy">{{ busy ? 'Membuat akun…' : 'Daftar' }}</button></form>
    <p class="mt-6">Sudah punya akun? <NuxtLink :to="{ path: '/login', query: route.query }" class="link">Masuk</NuxtLink></p></div>
</template>
<script setup lang="ts">
const route = useRoute(), error = ref(''), busy = ref(false), f = reactive({ name: '', email: '', password: '', campus_affiliation: '', agree: false })
async function go() { busy.value = true; error.value = ''; try { useMe().value = await $fetch<any>('/api/register', { method: 'POST', body: f }); await navigateTo(safeNext(route.query.next)) } catch (e) { error.value = errText(e) } finally { busy.value = false } }
</script>
