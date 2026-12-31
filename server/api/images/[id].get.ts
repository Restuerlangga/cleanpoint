export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  if (!/^[0-9a-f-]{36}$/.test(id)) fail(404, 'Foto tidak ditemukan.')
  const [m] = await q(`SELECT i.image_type, r.user_id, r.guest_key, r.status IN ${PUBLIC} AS public, x.status AS result, x.submitted_by, a.organizer_id
    FROM report_images i JOIN waste_reports r ON r.id=i.report_id LEFT JOIN cleanup_results x ON i.id IN (x.before_image_id,x.after_image_id) AND i.image_type<>'report'
    LEFT JOIN cleanup_activities a ON a.id=x.activity_id WHERE i.id=$1`, [id])
  if (!m) fail(404, 'Foto tidak ditemukan.')
  const open = m.image_type === 'report' ? m.public : m.result === 'approved'
  if (!open && !(m.image_type === 'report' && hasKey(event, m.guest_key))) {
    const u = await getUser(event)
    const allowed = u && (u.role === 'admin' || (m.image_type === 'report' ? m.user_id === u.id : [m.submitted_by, m.organizer_id].includes(u.id)))
    if (!allowed) fail(404, 'Foto tidak ditemukan.')
  }
  const [f] = await q('SELECT mime,data FROM report_images WHERE id=$1', [id])
  setHeaders(event, { 'Content-Type': f.mime, 'Cache-Control': open ? 'public, max-age=3600' : 'private, no-store', 'Content-Security-Policy': "default-src 'none'" })
  return Buffer.from(f.data)
})
