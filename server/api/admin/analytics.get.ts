export default defineEventHandler(async () => {
  const [[kpi], monthly, category, status, areas] = await Promise.all([
    q(`SELECT count(*)::int AS total, count(*) FILTER (WHERE status='pending')::int AS pending, count(*) FILTER (WHERE status IN ('verified','in_progress','resolved_pending_review','reopened'))::int AS active,
      count(*) FILTER (WHERE status='resolved')::int AS resolved, (SELECT count(*)::int FROM cleanup_activities WHERE status='completed') AS activities,
      (SELECT count(DISTINCT user_id)::int FROM activity_participants WHERE status='attended') AS volunteers,
      (SELECT count(*)::int FROM cleanup_results WHERE status='pending') AS results_pending,
      (SELECT sum(waste_weight_kg)::float8 FROM cleanup_results WHERE status='approved') AS weight FROM waste_reports`),
    q(`SELECT to_char(created_at AT TIME ZONE 'Asia/Jakarta','YYYY-MM') AS label,count(*)::int AS n FROM waste_reports GROUP BY 1 ORDER BY 1 DESC LIMIT 12`),
    q('SELECT c.name AS label,count(*)::int AS n FROM waste_reports r JOIN waste_categories c ON c.id=r.category_id GROUP BY 1 ORDER BY 2 DESC'),
    q('SELECT status AS label,count(*)::int AS n FROM waste_reports GROUP BY 1 ORDER BY 2 DESC'),
    q(`SELECT round(l.latitude::numeric,2)::text || ', ' || round(l.longitude::numeric,2)::text AS label,count(*)::int AS n FROM waste_reports r JOIN waste_locations l ON l.report_id=r.id WHERE r.status IN ${PUBLIC} GROUP BY 1 ORDER BY 2 DESC LIMIT 8`)
  ])
  return { kpi, monthly: monthly.reverse(), category, status, areas }
})
