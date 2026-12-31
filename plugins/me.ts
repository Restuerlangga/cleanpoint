export default defineNuxtPlugin(async () => {
  try { useMe().value = (await $fetch<any>('/api/me')).user } catch { /* tetap sebagai pengunjung */ }
})
