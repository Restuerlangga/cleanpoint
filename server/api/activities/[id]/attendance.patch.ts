import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin', 'coordinator'), id = idOf(event)
  const b = await readValid(event, z.object({ user_id: z.number().int(), attended: z.boolean() }))
  return tx(async (t) => {
    const a = await ownActivity(t, id, u)
    if (a.status === 'cancelled' || new Date(a.starts_at) > new Date()) fail(409, 'Kehadiran baru bisa dicatat setelah kegiatan dimulai.')
    const r = await t('UPDATE activity_participants SET status=$3 WHERE activity_id=$1 AND user_id=$2 RETURNING id', [id, b.user_id, b.attended ? 'attended' : 'joined'])
    if (!r.length) fail(404, 'Peserta tidak ditemukan.')
    await audit(t, u.id, b.attended ? 'Mencatat kehadiran' : 'Membatalkan kehadiran', 'activity', id, null, { user_id: b.user_id })
    return { ok: true }
  })
})
