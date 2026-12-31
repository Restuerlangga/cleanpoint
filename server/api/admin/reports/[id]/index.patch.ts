import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin'), id = idOf(event)
  const b = await readValid(event, z.object({ latitude: v.lat.optional(), longitude: v.lng.optional(), category_id: v.category.optional(), severity: v.severity.optional(), hide_exact: z.boolean().optional(), reopen: z.literal(true).optional() }))
  return tx(async (t) => {
    const [r] = await t('SELECT r.status,r.category_id,r.severity,r.hide_exact,l.latitude,l.longitude FROM waste_reports r JOIN waste_locations l ON l.report_id=r.id WHERE r.id=$1 FOR UPDATE', [id])
    if (!r) fail(404, 'Laporan tidak ditemukan.')
    if (b.category_id && !(await t('SELECT 1 FROM waste_categories WHERE id=$1', [b.category_id])).length) fail(422, 'Kategori tidak tersedia.')
    if (b.reopen && r.status !== 'resolved') fail(409, 'Hanya titik yang sudah selesai yang bisa dibuka lagi.')
    const n = { ...r, ...Object.fromEntries(Object.entries(b).filter(([k, x]) => x !== undefined && k !== 'reopen')) } as any
    await t('UPDATE waste_reports SET category_id=$2,severity=$3,hide_exact=$4,updated_at=now() WHERE id=$1', [id, n.category_id, n.severity, n.hide_exact])
    // Alamat lama dikosongkan kalau titiknya dipindah, karena bisa jadi tidak cocok lagi.
    if (n.latitude !== r.latitude || n.longitude !== r.longitude) await t('UPDATE waste_locations SET latitude=$2,longitude=$3,address=NULL WHERE report_id=$1', [id, n.latitude, n.longitude])
    if (b.reopen) { await setStatus(t, id, 'reopened'); n.status = 'reopened' }
    await audit(t, u.id, b.reopen ? 'Membuka lagi titik' : 'Mengubah laporan', 'report', id, r, n)
    return { ok: true }
  })
})
