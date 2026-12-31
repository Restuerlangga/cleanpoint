import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin'), id = idOf(event)
  const b = await readValid(event, z.object({ approve: z.boolean(), notes: v.opt('Catatan', 500) }))
  if (!b.approve && !b.notes) fail(422, 'Tulis alasannya supaya pengirim tahu.')
  return tx(async (t) => {
    const [x] = await t('SELECT x.status,x.activity_id,a.report_id FROM cleanup_results x JOIN cleanup_activities a ON a.id=x.activity_id WHERE x.id=$1 FOR UPDATE', [id])
    if (!x) fail(404, 'Hasil tidak ditemukan.')
    if (x.status !== 'pending') fail(409, 'Hasil ini sudah diperiksa.')
    await t('UPDATE cleanup_results SET status=$2,verified_by=$3,verified_at=now(),review_notes=$4 WHERE id=$1', [id, b.approve ? 'approved' : 'rejected', u.id, b.notes])
    if (b.approve) await t(`UPDATE cleanup_activities SET status='completed',updated_at=now() WHERE id=$1`, [x.activity_id])
    await setStatus(t, x.report_id, b.approve ? 'resolved' : 'in_progress')
    await audit(t, u.id, b.approve ? 'Menyetujui hasil' : 'Menolak hasil', 'result', id, { status: 'pending' }, { approved: b.approve, notes: b.notes })
    return { ok: true }
  })
})
