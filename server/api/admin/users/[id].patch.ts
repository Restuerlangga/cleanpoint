import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin'), id = idOf(event)
  const { role } = await readValid(event, z.object({ role: z.enum(['user', 'coordinator', 'admin'], { message: 'Role tidak valid.' }) }))
  if (id === u.id) fail(422, 'Kamu tidak bisa mengubah role akunmu sendiri.')
  return tx(async (t) => {
    const [o] = await t('SELECT role FROM users WHERE id=$1 AND deleted_at IS NULL FOR UPDATE', [id])
    if (!o) fail(404, 'Pengguna tidak ditemukan.')
    await t('UPDATE users SET role=$2,updated_at=now() WHERE id=$1', [id, role])
    await audit(t, u.id, 'Mengubah role', 'user', id, o, { role })
    return { ok: true }
  })
})
