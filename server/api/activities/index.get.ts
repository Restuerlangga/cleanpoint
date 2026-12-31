export default defineEventHandler(async (event) => {
  const { status } = getQuery(event), pg = pageOf(event)
  const st = ['scheduled', 'ongoing', 'completed', 'cancelled'].includes(String(status)) ? String(status) : ''
  const w = `WHERE ($1::text='' OR a.status=$1::text)`
  const [{ n }] = await q(`SELECT count(*)::int AS n ${ACT_FROM} ${w}`, [st])
  return { total: n, pages: Math.ceil(n / pg.size), data: await q(`SELECT ${ACT} ${ACT_FROM} ${w} ORDER BY a.status IN ('scheduled','ongoing') DESC, abs(extract(epoch FROM a.starts_at-now())) LIMIT ${pg.size} OFFSET ${pg.offset}`, [st]) }
})
