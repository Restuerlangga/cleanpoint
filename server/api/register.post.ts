import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const b = await readValid(event, z.object({ name: v.str('Nama', 2, 60), email: z.string({ message: 'Email wajib diisi.' }).trim().toLowerCase().email('Format email tidak valid.').max(200),
    password: z.string({ message: 'Password wajib diisi.' }).min(8, 'Password minimal 8 karakter.').max(200), campus_affiliation: v.opt('Afiliasi', 100),
    agree: z.literal(true, { message: 'Setujui kebijakan privasi dulu.' }) }))
  await limit(event, 'register', null, 40, 60)
  const hash = await hashPass(b.password)
  const [u] = await q(`INSERT INTO users(name,email,password,campus_affiliation) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO NOTHING RETURNING id,name,email,role,campus_affiliation`, [b.name, b.email, hash, b.campus_affiliation])
  if (!u) fail(409, 'Email ini sudah terdaftar. Coba masuk.')
  await (await session(event)).update({ uid: u.id, pv: passMark(hash) })
  return u
})
