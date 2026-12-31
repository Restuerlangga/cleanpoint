export default defineEventHandler(async (event) => {
  const s = String(getQuery(event).q || '').trim().slice(0, 100), pg = pageOf(event, 20)
  const w = `WHERE deleted_at IS NULL AND (name || ' ' || email) ILIKE '%' || $1::text || '%'`
  const [{ n }] = await q(`SELECT count(*)::int AS n FROM users ${w}`, [s])
  return { total: n, pages: Math.ceil(n / pg.size), data: await q(`SELECT id,name,email,role,campus_affiliation,created_at FROM users ${w} ORDER BY id LIMIT ${pg.size} OFFSET ${pg.offset}`, [s]) }
})
