export default defineEventHandler(async (event) => {
  const query = getQuery(event), f = filters(query), pg = pageOf(event)
  let cols = COLS
  if (query.mine) {
    f.add('r.user_id = ?::int', (await needUser(event)).id)
    cols += ',r.revision_note,r.rejection_reason'
  } else f.where.push(`r.status IN ${PUBLIC}`)
  const w = 'WHERE ' + f.where.join(' AND ')
  const [{ n }] = await q(`SELECT count(*)::int AS n ${FROM} ${w}`, f.params)
  return { total: n, pages: Math.ceil(n / pg.size), data: await q(`SELECT ${cols} ${FROM} ${w} ORDER BY r.created_at DESC LIMIT ${pg.size} OFFSET ${pg.offset}`, f.params) }
})
