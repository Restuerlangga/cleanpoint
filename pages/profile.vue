<template>
  <div class="page max-w-3xl"><LoadState :loading="loading" :error="error" :has="!!data" @retry="reload"><div v-if="data?.user">
    <div class="flex flex-wrap items-start justify-between gap-3"><div class="min-w-0"><h1 class="break-words text-3xl">{{ data.user.name }}</h1><p class="break-words text-muted">{{ data.user.email }}, {{ ROLE[data.user.role] }}</p></div><button class="btn" @click="logout">Keluar</button></div>
    <dl class="my-6 grid grid-cols-2 gap-6 border-y border-line py-5"><div class="flex flex-col-reverse"><dt class="text-muted">laporan terverifikasi</dt><dd class="text-4xl font-extrabold">{{ data.contribution.reports }}</dd></div><div class="flex flex-col-reverse"><dt class="text-muted">kegiatan dihadiri</dt><dd class="text-4xl font-extrabold">{{ data.contribution.attended }}</dd></div></dl>
    <NuxtLink to="/my-reports" class="btn btn-main w-full sm:w-auto">Lihat laporanku</NuxtLink>
    <section class="mt-10"><h2 class="mb-3 text-xl">Kegiatan yang kuikuti</h2><p v-if="!data.joined.length" class="text-muted">Belum ada. <NuxtLink to="/activities" class="link">Cari kegiatan</NuxtLink></p><ul class="divide-y divide-line"><li v-for="j in data.joined" :key="j.id" class="py-3"><NuxtLink :to="`/activities/${j.id}`" class="link">{{ j.title }}</NuxtLink><p class="text-sm text-muted">{{ fmtTime(j.starts_at) }}, {{ j.participation === 'attended' ? 'hadir' : 'terdaftar' }}</p></li></ul></section>
    <form class="card mt-10 space-y-5 p-5" novalidate @submit.prevent="save"><h2 class="text-xl">Pengaturan akun</h2><div><label class="label" for="nm">Nama</label><input id="nm" v-model="f.name" class="field" maxlength="60"></div><div><label class="label" for="cp">Kampus atau komunitas</label><input id="cp" v-model="f.campus_affiliation" class="field" maxlength="100"></div>
      <div class="grid gap-5 sm:grid-cols-2"><div><label class="label" for="op">Password lama</label><input id="op" v-model="f.old_password" type="password" autocomplete="current-password" class="field"></div><div><label class="label" for="np">Password baru</label><input id="np" v-model="f.new_password" type="password" autocomplete="new-password" class="field"></div></div><p class="hint">Kosongkan kalau tidak ingin mengganti password.</p><button class="btn btn-main" :disabled="busy">Simpan</button></form>
    <section class="mt-10"><h2 class="mb-1 text-xl">Hapus akun</h2><p class="mb-3 text-muted">Nama dan emailmu dihapus. Laporanmu tetap tersimpan tanpa identitas.</p><button class="btn btn-bad" :disabled="busy" @click="remove">Hapus akunku</button></section>
  </div></LoadState></div>
</template>
<script setup lang="ts">
definePageMeta({ auth: true })
const me = useMe(), { data, loading, error, reload } = useLoad<any>(() => '/api/me'), { busy, send } = useSend(), f = reactive({ name: me.value?.name || '', campus_affiliation: me.value?.campus_affiliation || '', old_password: '', new_password: '' })
async function save() { if (await send('/api/me', 'PATCH', f, 'Profil tersimpan.')) { f.old_password = f.new_password = ''; await reload(); me.value = data.value.user } }
async function logout() { if (await send('/api/logout', 'POST')) { me.value = null; navigateTo('/') } }
async function remove() { if (confirm('Hapus akunmu? Tidak bisa dikembalikan.') && await send('/api/me', 'DELETE', undefined, 'Akun dihapus.')) { me.value = null; navigateTo('/') } }
</script>
