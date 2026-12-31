import { mkdirSync } from 'node:fs'
import { SCHEMA } from './schema'

export type Run = <T = any>(sql: string, params?: any[]) => Promise<T[]>
type Db = { q: Run, tx: <T>(fn: (t: Run) => Promise<T>) => Promise<T> }
let ready: Promise<Db> | undefined

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
  let db: Db
  if (url) {
    const { default: pg } = await import('pg')
    const pool = new pg.Pool({ connectionString: url, max: 5 })
    pool.on('error', e => console.error('Koneksi database terputus:', e.message))
    const c = await pool.connect()
    try { // kunci supaya dua server tidak membuat tabel bersamaan
      await c.query('BEGIN; SELECT pg_advisory_xact_lock(72401)')
      await c.query(SCHEMA)
      await c.query('COMMIT')
    } catch (e) { await c.query('ROLLBACK'); throw e } finally { c.release() }
    db = {
      q: async (s, p) => (await pool.query(s, p)).rows,
      tx: async (fn) => {
        const c = await pool.connect()
        try {
          await c.query('BEGIN')
          const r = await fn(async (s, p) => (await c.query(s, p)).rows)
          await c.query('COMMIT')
          return r
        } catch (e) { await c.query('ROLLBACK'); throw e } finally { c.release() }
      }
    }
  } else {
    if (process.env.VERCEL) throw new Error('DATABASE_URL belum diisi. Hubungkan database PostgreSQL dulu.')
    const dir = process.env.LOCAL_DB_DIR || '.data/db'
    mkdirSync(dir, { recursive: true })
    const { PGlite } = await import('@electric-sql/pglite')
    const lite = await PGlite.create(dir)
    await lite.exec(SCHEMA)
    db = {
      q: async (s, p) => (await lite.query(s, p)).rows as any,
      tx: fn => lite.transaction(t => fn(async (s, p) => (await t.query(s, p)).rows as any)) as any
    }
  }
  await seedAdmin(db.q)
  return db
}

async function seedAdmin(run: Run) {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pass } = process.env
  if ((await run(`SELECT 1 FROM users WHERE role='admin' AND deleted_at IS NULL LIMIT 1`)).length) return
  if (!email || !pass || pass.length < 8) return console.warn('Belum ada admin. Isi ADMIN_EMAIL dan ADMIN_PASSWORD (min. 8 karakter) di .env.')
  await run(`INSERT INTO users(name,email,password,role) VALUES('Admin',$1,$2,'admin') ON CONFLICT(email) DO NOTHING`, [email.trim().toLowerCase(), await hashPass(pass)])
}

const open = () => ready ??= connect().catch((e) => { ready = undefined; throw e })
export const q: Run = async (sql, params) => (await open()).q(sql, params)
export const tx = async <T>(fn: (t: Run) => Promise<T>) => (await open()).tx(fn)
