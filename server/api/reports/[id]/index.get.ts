export default defineEventHandler(async (event) => {
  const id = idOf(event), u = await getUser(event)
  const [r] = await q(`SELECT ${COLS},r.description,r.user_id,r.guest_key,r.revision_note,r.rejection_reason,l.latitude AS lat0,l.longitude AS lng0,l.address AS addr0,r.status IN ${PUBLIC} AS public ${FROM} WHERE r.id=$1`, [id])
  const mine = !!u && r?.user_id === u.id, guest = hasKey(event, r?.guest_key), priv = mine || guest || u?.role === 'admin'
  if (!r || (!r.public && !priv)) fail(404, 'Laporan tidak ditemukan atau belum dipublikasikan.')
  if (priv) Object.assign(r, { latitude: r.lat0, longitude: r.lng0, address: r.addr0 })
  else { delete r.revision_note; delete r.rejection_reason }
  for (const k of ['user_id', 'guest_key', 'lat0', 'lng0', 'addr0']) delete r[k]
  const [images, history, activities, results] = await Promise.all([
    q(`SELECT id FROM report_images WHERE report_id=$1 AND image_type='report' ORDER BY sort_order`, [id]),
    q('SELECT status,created_at FROM report_status_logs WHERE report_id=$1 ORDER BY id', [id]),
    q('SELECT id,title,status,starts_at FROM cleanup_activities WHERE report_id=$1 ORDER BY starts_at DESC', [id]),
    q(`SELECT x.before_image_id,x.after_image_id,x.notes,x.cleaned_on::text,x.waste_weight_kg::float8 FROM cleanup_results x JOIN cleanup_activities a ON a.id=x.activity_id WHERE a.report_id=$1 AND x.status='approved' ORDER BY x.id DESC`, [id])
  ])
  return { ...r, mine, guest, images: images.map(i => i.id), history, activities, results }
})
