export type Me = { id: number, name: string, email: string, role: 'user' | 'coordinator' | 'admin', campus_affiliation: string | null }
export const useMe = () => useState<Me | null>('me', () => null)
export const useToasts = () => useState<{ id: number, text: string, bad: boolean }[]>('toasts', () => [])
export function toast(text: string, bad = false) {
  const list = useToasts(), id = Date.now() + Math.random()
  list.value.push({ id, text, bad })
  setTimeout(() => { list.value = list.value.filter(t => t.id !== id) }, 4500)
}
export const errText = (e: any): string => e?.data?.message || 'Tidak bisa terhubung ke server. Cek internet, lalu coba lagi.'

/** Ambil data untuk halaman: data, error, loading, dan reload(). */
export function useLoad<T = any>(url: () => string, opts: { append?: boolean } = {}) {
  const data = ref<T | null>(null) as Ref<T | null>, error = ref(''), loading = ref(true)
  let turn = 0
  async function reload() {
    const mine = ++turn
    loading.value = true; error.value = ''
    try { const r = await $fetch<any>(url()); if (mine === turn) data.value = r } catch (e) { if (mine === turn) error.value = errText(e) }
    if (mine === turn) loading.value = false
  }
  watch(url, reload, { immediate: true })
  return { data, error, loading, reload }
}
/** Kirim data dengan penanda "sibuk" dan pesan sukses/gagal. */
export function useSend() {
  const busy = ref(false)
  async function send(url: string, method: string, body?: any, ok?: string): Promise<any | null> {
    if (busy.value) return null
    busy.value = true
    try { const r = await $fetch<any>(url, { method: method as any, body }); if (ok) toast(ok); return r ?? {} } catch (e) { toast(errText(e), true); return null } finally { busy.value = false }
  }
  return { busy, send }
}
