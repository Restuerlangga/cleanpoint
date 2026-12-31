<template>
  <div class="flex min-h-dvh flex-col pb-16 md:pb-0">
    <header class="sticky top-0 z-[1000] border-b border-line bg-white">
      <div class="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 sm:px-6">
        <NuxtLink to="/" class="mr-auto flex items-center gap-2 text-xl font-extrabold tracking-tight"><img src="/favicon.svg" alt="" class="h-8 w-8">CleanPoint</NuxtLink>
        <nav class="hidden items-center gap-1 md:flex" aria-label="Utama">
          <NuxtLink v-for="l in links" :key="l[0]" :to="l[0]" class="rounded-lg px-3 py-2 font-medium hover:bg-paper" :active-class="l[0].includes('#') ? '' : 'text-forest !font-bold'" :exact-active-class="l[0].includes('#') ? '' : 'text-forest'">{{ l[1] }}</NuxtLink>
          <NuxtLink v-if="me?.role === 'admin'" to="/admin" class="rounded-lg px-3 py-2 font-medium hover:bg-paper" active-class="text-forest !font-bold">Admin</NuxtLink>
        </nav>
        <NuxtLink v-if="me" to="/profile" class="btn ml-2 max-w-40"><User class="h-5 w-5 shrink-0" /><span class="truncate">{{ me.name.split(' ')[0] }}</span></NuxtLink>
        <NuxtLink v-else to="/login" class="btn ml-2">Masuk</NuxtLink>
      </div>
      <nav v-if="route.path.startsWith('/admin')" class="border-t border-line" aria-label="Admin">
        <div class="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
          <NuxtLink v-for="l in admin" :key="l[0]" :to="l[0]" class="whitespace-nowrap border-b-[3px] border-transparent px-3 py-2.5 text-sm font-semibold text-muted hover:text-ink" exact-active-class="!border-forest !text-forest">{{ l[1] }}</NuxtLink>
        </div>
      </nav>
    </header>
    <main class="flex flex-1 flex-col"><slot /></main>
    <footer v-if="!route.meta.bare" class="border-t border-line bg-white">
      <div class="mx-auto flex max-w-6xl flex-wrap gap-x-8 gap-y-3 px-4 py-8 text-sm text-muted sm:px-6">
        <p class="mr-auto max-w-md">CleanPoint tidak menggantikan layanan pemerintah. Limbah medis, bahan kimia, atau titik berbahaya harus diteruskan ke pihak berwenang.</p>
        <NuxtLink to="/guide" class="link">Panduan pelaporan</NuxtLink><NuxtLink to="/privacy" class="link">Kebijakan privasi</NuxtLink>
      </div>
    </footer>
    <nav class="fixed inset-x-0 bottom-0 z-[1000] grid h-16 grid-cols-5 border-t border-line bg-white md:hidden" aria-label="Utama">
      <NuxtLink v-for="t in tabs" :key="t.to" :to="t.to" class="flex flex-col items-center justify-center gap-0.5 text-xs font-semibold text-muted" exact-active-class="!text-forest">
        <component :is="t.icon" class="h-6 w-6" :class="t.main && 'rounded-md bg-forest p-1 text-white'" />{{ t.text }}
      </NuxtLink>
    </nav>
  </div>
</template>
<script setup lang="ts">
import { CalendarDays, House, Map, Plus, ShieldCheck, User } from 'lucide-vue-next'
const me = useMe(), route = useRoute()
const links = [['/map', 'Peta'], ['/#cara-kerja', 'Cara kerja'], ['/activities', 'Kegiatan'], ['/#dampak', 'Dampak']] as const
const admin = [['/admin', 'Ringkasan'], ['/admin/reports', 'Laporan'], ['/admin/activities', 'Kegiatan'], ['/admin/cleanup-results', 'Hasil bersih'], ['/admin/users', 'Pengguna'], ['/admin/categories', 'Kategori'], ['/admin/analytics', 'Analitik'], ['/admin/audit', 'Audit']] as const
const tabs = computed(() => [{ to: '/', text: 'Beranda', icon: House }, { to: '/map', text: 'Peta', icon: Map }, { to: '/reports/create', text: 'Lapor', icon: Plus, main: true }, { to: '/activities', text: 'Kegiatan', icon: CalendarDays },
  me.value?.role === 'admin' ? { to: '/admin', text: 'Admin', icon: ShieldCheck } : { to: '/profile', text: 'Profil', icon: User }])
</script>
