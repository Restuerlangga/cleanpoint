import { z } from 'zod'
export const ACT = `a.id,a.report_id,a.title,a.description,a.location_text,a.starts_at,a.ends_at,a.capacity,a.status,r.title AS report_title,
  ${LAT} AS latitude, ${LNG} AS longitude, (SELECT count(*)::int FROM activity_participants p WHERE p.activity_id=a.id) AS participants`
export const ACT_FROM = 'FROM cleanup_activities a JOIN waste_reports r ON r.id=a.report_id JOIN waste_locations l ON l.report_id=r.id'
const when = (l: string) => z.string({ message: `${l} wajib diisi.` }).datetime({ offset: true, message: `${l} tidak valid.` })
export const activitySchema = z.object({
  title: v.str('Judul', 5, 100), description: v.str('Tujuan kegiatan', 10, 1500), location_text: v.str('Titik kumpul', 3, 200),
  starts_at: when('Waktu mulai'), ends_at: when('Waktu selesai'), capacity: z.number({ message: 'Kuota wajib diisi.' }).int('Kuota harus bilangan bulat.').min(1, 'Kuota minimal 1.').max(500, 'Kuota maksimal 500.'),
  equipment: v.opt('Perlengkapan', 500), safety_notes: v.opt('Ketentuan keselamatan', 1000), contact: v.opt('Kontak', 100)
})
export const checkTime = (b: { starts_at: string, ends_at: string }) => { if (Date.parse(b.ends_at) <= Date.parse(b.starts_at)) fail(422, 'Waktu selesai harus setelah waktu mulai.') }
export async function ownActivity(t: Run, id: number, u: User) {
  const [a] = await t('SELECT * FROM cleanup_activities WHERE id=$1 FOR UPDATE', [id])
  if (!a) fail(404, 'Kegiatan tidak ditemukan.')
  if (u.role !== 'admin' && !(u.role === 'coordinator' && a.organizer_id === u.id)) fail(403, 'Hanya koordinator kegiatan ini atau admin yang bisa mengubahnya.')
  return a
}
