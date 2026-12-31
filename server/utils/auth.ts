import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import type { H3Event } from 'h3'

const kdf = promisify(scrypt) as (p: string, s: string, n: number) => Promise<Buffer>
export async function hashPass(p: string) {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${(await kdf(p, salt, 64)).toString('hex')}`
}
export async function checkPass(p: string, stored: string) {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  return timingSafeEqual(await kdf(p, salt, 64), Buffer.from(hash, 'hex'))
}

export function session(event: H3Event) {
  const password = process.env.SESSION_SECRET || (import.meta.dev ? 'kunci-khusus-laptop-jangan-dipakai-online' : '')
  if (password.length < 32) throw new Error('SESSION_SECRET wajib diisi minimal 32 karakter.')
  return useSession<{ uid?: number, pv?: string }>(event, { name: 'cleanpoint', password, maxAge: 7 * 86400,
    cookie: { httpOnly: true, sameSite: 'lax', path: '/', secure: getRequestProtocol(event) === 'https' } })
}
// Penanda password: sesi lama otomatis gugur saat password diganti.
export const passMark = (hash: string) => createHash('sha256').update(hash).digest('hex').slice(0, 16)

export type User = { id: number, name: string, email: string, role: 'user' | 'coordinator' | 'admin', campus_affiliation: string | null }
export async function getUser(event: H3Event): Promise<User | null> {
  const s = await session(event)
  if (!s.data.uid) return null
  const [u] = await q('SELECT id,name,email,role,campus_affiliation,password FROM users WHERE id=$1 AND deleted_at IS NULL', [s.data.uid])
  if (!u || passMark(u.password) !== s.data.pv) return null
  delete u.password
  return u
}
export async function needUser(event: H3Event, ...roles: User['role'][]) {
  const u = await getUser(event)
  if (!u) return fail(401, 'Masuk dulu untuk melanjutkan.')
  if (roles.length && !roles.includes(u.role)) return fail(403, 'Akunmu tidak punya akses ke bagian ini.')
  return u
}
