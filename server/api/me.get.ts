export default defineEventHandler(async (event) => {
  const u = await getUser(event)
  if (!u) return { user: null }
  const [c] = await q(`SELECT (SELECT count(*)::int FROM waste_reports WHERE user_id=$1 AND status IN ${PUBLIC}) AS reports,
    (SELECT count(*)::int FROM activity_participants WHERE user_id=$1 AND status='attended') AS attended`, [u.id])
  const joined = await q(`SELECT a.id,a.title,a.starts_at,a.status,p.status AS participation FROM activity_participants p JOIN cleanup_activities a ON a.id=p.activity_id WHERE p.user_id=$1 ORDER BY a.starts_at DESC LIMIT 20`, [u.id])
  return { user: u, contribution: c, joined }
})
