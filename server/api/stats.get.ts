export default defineEventHandler(async () => (await q(`SELECT
  (SELECT count(*)::int FROM waste_reports WHERE status IN ${PUBLIC}) AS verified,
  (SELECT count(*)::int FROM waste_reports WHERE status='resolved') AS resolved,
  (SELECT count(DISTINCT user_id)::int FROM activity_participants WHERE status='attended') AS volunteers`))[0])
