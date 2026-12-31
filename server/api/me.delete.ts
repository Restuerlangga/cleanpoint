// Data pribadi dihapus; laporan yang sudah jadi bukti kegiatan tetap ada tanpa identitas.
export default defineEventHandler(async (event) => {
  const u = await needUser(event)
  if (u.role === 'admin') fail(422, 'Akun admin harus diturunkan rolenya dulu oleh admin lain.')
  await tx(async (t) => {
    await t(`UPDATE users SET name='Akun dihapus', email='dihapus-' || id || '@invalid', password='-', campus_affiliation=NULL, role='user', deleted_at=now() WHERE id=$1`, [u.id])
    await t(`DELETE FROM activity_participants p USING cleanup_activities a WHERE a.id=p.activity_id AND p.user_id=$1 AND a.status='scheduled'`, [u.id])
  })
  await (await session(event)).clear()
  return { ok: true }
})
