import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event)
  const b = await readValid(event, z.object({ name: v.str('Nama', 2, 60), campus_affiliation: v.opt('Afiliasi', 100), old_password: z.string().max(200).optional(), new_password: z.string().max(200).optional() }))
  if (b.new_password) {
    if (b.new_password.length < 8) fail(422, 'Password baru minimal 8 karakter.')
    await limit(event, 'password', u.id, 10, 15)
    const [row] = await q('SELECT password FROM users WHERE id=$1', [u.id])
    if (!await checkPass(b.old_password || '', row.password)) fail(422, 'Password lama salah.')
    const hash = await hashPass(b.new_password)
    await q('UPDATE users SET password=$2 WHERE id=$1', [u.id, hash])
    await (await session(event)).update({ uid: u.id, pv: passMark(hash) })
  }
  await q('UPDATE users SET name=$2,campus_affiliation=$3,updated_at=now() WHERE id=$1', [u.id, b.name, b.campus_affiliation])
  return { ok: true }
})
