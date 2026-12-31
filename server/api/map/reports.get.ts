export default defineEventHandler(async (event) => {
  const query = getQuery(event), f = filters(query)
  const [s, w, n, e] = String(query.bbox || '').split(',').map(Number)
  if (![s, w, n, e].every(Number.isFinite)) fail(422, 'Area peta tidak valid.')
  f.where.push(`r.status IN ${PUBLIC}`)
  f.add(`${LAT} >= ?::float8`, s); f.add(`${LAT} <= ?::float8`, n); f.add(`${LNG} >= ?::float8`, w); f.add(`${LNG} <= ?::float8`, e)
  return q(`SELECT ${COLS} ${FROM} WHERE ${f.where.join(' AND ')} ORDER BY r.created_at DESC LIMIT 500`, f.params)
})
