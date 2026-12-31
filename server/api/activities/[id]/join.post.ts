export default defineEventHandler(async (event) => {
  const u = await needUser(event), id = idOf(event)
  return tx(async (t) => {
    const [a] = await t('SELECT capacity,status,ends_at<now() AS past FROM cleanup_activities WHERE id=$1 FOR UPDATE', [id])
    if (!a) fail(404, 'Kegiatan tidak ditemukan.')
    if (!['scheduled', 'ongoing'].includes(a.status) || a.past) fail(409, 'Pendaftaran kegiatan ini sudah ditutup.')
    if ((await t('SELECT 1 FROM activity_participants WHERE activity_id=$1 AND user_id=$2', [id, u.id])).length) fail(409, 'Kamu sudah terdaftar di kegiatan ini.')
    const [{ c }] = await t('SELECT count(*)::int AS c FROM activity_participants WHERE activity_id=$1', [id])
    if (c >= a.capacity) fail(409, 'Kuota kegiatan sudah penuh.')
    await t('INSERT INTO activity_participants(activity_id,user_id) VALUES($1,$2)', [id, u.id])
    return { ok: true }
  })
})
