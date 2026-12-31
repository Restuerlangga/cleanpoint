export default defineEventHandler(async (event) => {
  const pg = pageOf(event, 30)
  const [{ n }] = await q('SELECT count(*)::int AS n FROM audit_logs')
  return { pages: Math.ceil(n / pg.size), data: await q(`SELECT a.id,a.action,a.entity_type,a.entity_id,a.before_json,a.after_json,a.created_at,u.name AS actor FROM audit_logs a JOIN users u ON u.id=a.actor_id ORDER BY a.id DESC LIMIT ${pg.size} OFFSET ${pg.offset}`) }
})
