export default defineEventHandler(async (event) => {
  const id = idOf(event), u = await getUser(event)
  const [a] = await q(`SELECT ${ACT},a.equipment,a.safety_notes,a.contact,a.organizer_id,r.status AS report_status,(SELECT name FROM users WHERE id=a.organizer_id) AS organizer ${ACT_FROM} WHERE a.id=$1`, [id])
  if (!a) fail(404, 'Kegiatan tidak ditemukan.')
  const manage = u?.role === 'admin' || (u?.role === 'coordinator' && a.organizer_id === u.id)
  const [me] = u ? await q('SELECT status FROM activity_participants WHERE activity_id=$1 AND user_id=$2', [id, u.id]) : []
  const results = await q(`SELECT id,before_image_id,after_image_id,notes,disposal_method,waste_weight_kg::float8,cleaned_on::text,status,review_notes,submitted_by FROM cleanup_results WHERE activity_id=$1 ORDER BY id DESC`, [id])
  const list = manage ? await q('SELECT u.id,u.name,p.status FROM activity_participants p JOIN users u ON u.id=p.user_id WHERE p.activity_id=$1 ORDER BY p.id', [id]) : null
  if (!u) delete a.contact
  delete a.organizer_id
  return { ...a, manage, joined: me?.status || null, list,
    results: results.filter(r => r.status === 'approved' || manage || r.submitted_by === u?.id).map(({ submitted_by, ...r }) => r) }
})
