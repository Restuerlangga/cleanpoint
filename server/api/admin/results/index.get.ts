export default defineEventHandler(async (event) => {
  const s = String(getQuery(event).status || 'pending')
  return q(`SELECT x.id,x.activity_id,x.before_image_id,x.after_image_id,x.notes,x.disposal_method,x.waste_weight_kg::float8,x.cleaned_on::text,x.status,x.review_notes,a.title,a.report_id,u.name AS submitter,
    (SELECT count(*)::int FROM activity_participants p WHERE p.activity_id=a.id AND p.status='attended') AS attended,(SELECT count(*)::int FROM activity_participants p WHERE p.activity_id=a.id) AS joined
    FROM cleanup_results x JOIN cleanup_activities a ON a.id=x.activity_id JOIN users u ON u.id=x.submitted_by WHERE x.status=$1::text ORDER BY x.id DESC LIMIT 100`, [s])
})
