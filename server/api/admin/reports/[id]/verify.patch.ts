import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin'), id = idOf(event)
  const b = await readValid(event, z.object({ action: z.enum(['approve', 'reject', 'revise'], { message: 'Keputusan tidak valid.' }), notes: v.opt('Catatan', 500) }))
  if (b.action !== 'approve' && !b.notes) fail(422, 'Tulis alasannya supaya pelapor tahu.')
  return tx(async (t) => {
    const [r] = await t('SELECT status,user_id FROM waste_reports WHERE id=$1 FOR UPDATE', [id])
    if (!r) fail(404, 'Laporan tidak ditemukan.')
    if (r.status !== 'pending') fail(409, 'Laporan ini sudah diperiksa.')
    if (b.action === 'revise' && !r.user_id) fail(422, 'Laporan tamu tidak bisa direvisi pelapornya. Perbaiki datanya langsung atau tolak.')
    if (b.action === 'revise') await t('UPDATE waste_reports SET revision_note=$2,updated_at=now() WHERE id=$1', [id, b.notes])
    else {
      await t('UPDATE waste_reports SET verified_by=$2,verified_at=now(),revision_note=NULL,rejection_reason=$3 WHERE id=$1', [id, u.id, b.action === 'reject' ? b.notes : null])
      await setStatus(t, id, b.action === 'approve' ? 'verified' : 'rejected')
    }
    await t('INSERT INTO report_verifications(report_id,admin_id,action,notes) VALUES($1,$2,$3,$4)', [id, u.id, b.action, b.notes])
    await audit(t, u.id, { approve: 'Menyetujui laporan', reject: 'Menolak laporan', revise: 'Meminta revisi laporan' }[b.action], 'report', id, { status: r.status }, { action: b.action, notes: b.notes })
    return { ok: true }
  })
})
