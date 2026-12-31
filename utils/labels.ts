export const STATUS: Record<string, { label: string, tone: 'bad' | 'wait' | 'good' | 'off', next: string }> = {
  pending: { label: 'Menunggu verifikasi', tone: 'off', next: 'Admin akan memeriksa laporan ini sebelum tampil di peta.' },
  verified: { label: 'Belum ditangani', tone: 'bad', next: 'Titik ini menunggu koordinator membuat kegiatan bersih.' },
  in_progress: { label: 'Dalam penanganan', tone: 'wait', next: 'Sudah ada kegiatan bersih untuk titik ini.' },
  resolved_pending_review: { label: 'Hasil diperiksa', tone: 'wait', next: 'Hasil pembersihan sedang diperiksa admin.' },
  resolved: { label: 'Selesai', tone: 'good', next: 'Pembersihan titik ini sudah divalidasi.' },
  reopened: { label: 'Kotor lagi', tone: 'bad', next: 'Masalah muncul lagi dan menunggu kegiatan baru.' },
  rejected: { label: 'Ditolak', tone: 'off', next: 'Laporan ini tidak dipublikasikan.' }
}
export const PUBLIC_STATUS = ['verified', 'reopened', 'in_progress', 'resolved_pending_review', 'resolved']
export const SEVERITY: Record<string, { label: string, hint: string }> = {
  low: { label: 'Rendah', hint: 'Sedikit, bisa dibersihkan satu orang.' },
  medium: { label: 'Sedang', hint: 'Menumpuk, perlu beberapa orang.' },
  high: { label: 'Tinggi', hint: 'Banyak, menutup jalan atau saluran air, atau berbau kuat.' }
}
export const ACT_STATUS: Record<string, { label: string, tone: 'bad' | 'wait' | 'good' | 'off' }> = {
  scheduled: { label: 'Terjadwal', tone: 'wait' }, ongoing: { label: 'Berlangsung', tone: 'wait' }, completed: { label: 'Selesai', tone: 'good' }, cancelled: { label: 'Dibatalkan', tone: 'off' }
}
export const CONDITION: Record<string, string> = { same: 'Masih sama', worse: 'Makin parah', clean: 'Sudah bersih', dirty_again: 'Kotor lagi', invalid: 'Laporan tidak sesuai atau duplikat' }
export const ROLE: Record<string, string> = { user: 'Pengguna', coordinator: 'Koordinator', admin: 'Admin' }

const TZ = 'Asia/Jakarta'
export const code = (id: number) => 'CP-' + String(id).padStart(4, '0')
export const fmtDate = (d: string) => new Date(d).toLocaleDateString('id-ID', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' })
export const fmtTime = (d: string) => new Date(d).toLocaleString('id-ID', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + ' WIB'
export const fmtDist = (m: number) => m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} km`
export const fmtDur = (s: number) => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? `${m} menit` : `${Math.floor(m / 60)} jam ${m % 60} menit` }
export const img = (id: string) => `/api/images/${id}`
/** Input tanggal-jam browser selalu dianggap WIB. */
export const toIso = (local: string) => local ? local + ':00+07:00' : ''
export const toLocal = (iso: string) => new Date(Date.parse(iso) + 7 * 3600e3).toISOString().slice(0, 16)
