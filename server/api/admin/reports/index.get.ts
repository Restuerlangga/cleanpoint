export default defineEventHandler(async (event) => {
  const f = filters(getQuery(event)), pg = pageOf(event, 10)
  const w = f.where.length ? 'WHERE ' + f.where.join(' AND ') : ''
  const [{ n }] = await q(`SELECT count(*)::int AS n ${FROM} ${w}`, f.params)
  const dist = meters('l.latitude', 'l.longitude', 'l2.latitude', 'l2.longitude')
  const data = await q(`SELECT ${COLS},l.latitude AS latitude,l.longitude AS longitude,l.address AS address,r.description,r.revision_note,r.rejection_reason,coalesce(u.name, 'Tamu' || coalesce(' (' || r.guest_name || ')','')) AS reporter,r.user_id IS NULL AS guest,
    (SELECT json_agg(i.id ORDER BY i.sort_order) FROM report_images i WHERE i.report_id=r.id AND i.image_type='report') AS images,
    (SELECT json_agg(d) FROM (SELECT r2.id,r2.title,r2.status,round(${dist})::int AS distance FROM waste_reports r2 JOIN waste_locations l2 ON l2.report_id=r2.id
      WHERE r2.id<>r.id AND r2.status<>'rejected' AND ${dist}<=75 ORDER BY distance LIMIT 3) d) AS nearby,
    (SELECT json_agg(k) FROM (SELECT condition,note,created_at FROM report_conditions WHERE report_id=r.id ORDER BY id DESC LIMIT 5) k) AS conditions
    ${FROM} LEFT JOIN users u ON u.id=r.user_id ${w} ORDER BY r.created_at ${getQuery(event).status === 'pending' ? 'ASC' : 'DESC'} LIMIT ${pg.size} OFFSET ${pg.offset}`, f.params)
  return { total: n, pages: Math.ceil(n / pg.size), data }
})
