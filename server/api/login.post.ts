import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const b = await readValid(event, z.object({ email: z.string({ message: 'Email wajib diisi.' }).trim().toLowerCase().min(1, 'Email wajib diisi.').max(200), password: z.string({ message: 'Password wajib diisi.' }).min(1, 'Password wajib diisi.').max(200) }))
  await limit(event, 'login', b.email, 10, 15)
  await limit(event, 'login-ip', null, 100, 15)
  const [u] = await q('SELECT id,name,email,role,campus_affiliation,password FROM users WHERE email=$1 AND deleted_at IS NULL', [b.email])
  if (!u || !await checkPass(b.password, u.password)) fail(401, 'Email atau password salah.')
  await (await session(event)).update({ uid: u.id, pv: passMark(u.password) })
  delete u.password
  return u
})
