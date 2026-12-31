export default defineEventHandler(async (event) => {
  const u = await needUser(event)
  const r = await q(`DELETE FROM activity_participants p USING cleanup_activities a WHERE a.id=p.activity_id AND a.id=$1 AND p.user_id=$2 AND p.status='joined' AND a.status IN ('scheduled','ongoing') RETURNING p.id`, [idOf(event), u.id])
  if (!r.length) fail(409, 'Keikutsertaan ini tidak bisa dibatalkan lagi.')
  return { ok: true }
})
