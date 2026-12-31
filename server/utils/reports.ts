export const PUBLIC = `('verified','in_progress','resolved_pending_review','resolved','reopened')`
// Laporan yang disamarkan hanya memperlihatkan koordinat dibulatkan (sekitar 100 m).
export const LAT = `(CASE WHEN r.hide_exact THEN round(l.latitude::numeric,3)::float8 ELSE l.latitude END)`
export const LNG = `(CASE WHEN r.hide_exact THEN round(l.longitude::numeric,3)::float8 ELSE l.longitude END)`
export const COLS = `r.id,r.title,r.severity,r.status,r.created_at,r.category_id,c.name AS category,r.hide_exact,
  ${LAT} AS latitude, ${LNG} AS longitude, CASE WHEN r.hide_exact THEN NULL ELSE l.address END AS address,
  (SELECT i.id FROM report_images i WHERE i.report_id=r.id AND i.image_type='report' ORDER BY i.sort_order LIMIT 1) AS image_id`
export const FROM = `FROM waste_reports r JOIN waste_locations l ON l.report_id=r.id JOIN waste_categories c ON c.id=r.category_id`

export const hasKey = (event: any, key: string | null) => !!key && getQuery(event).key === key

// Haversine dalam meter
export const meters = (a: string, b: string, c: string, d: string) =>
  `(12742000*asin(sqrt(least(1,power(sin(radians((${c})-(${a}))/2),2)+cos(radians(${a}))*cos(radians(${c}))*power(sin(radians((${d})-(${b}))/2),2)))))`

export function filters(query: Record<string, any>) {
  const where: string[] = [], params: any[] = []
  const add = (sql: string, value: any) => { params.push(value); where.push(sql.replaceAll('?', '$' + params.length)) }
  const text = (k: string) => typeof query[k] === 'string' ? query[k].trim() : ''
  if (text('status')) add('r.status = ANY(string_to_array(?::text, \',\'))', text('status'))
  if (/^\d{1,9}$/.test(text('category'))) add('r.category_id = ?::int', Number(query.category))
  if (text('severity')) add('r.severity = ?::text', text('severity'))
  const day = (k: string) => /^\d{4}-\d\d-\d\d$/.test(text(k)) && !Number.isNaN(Date.parse(text(k)))
  if (day('from')) add(`r.created_at >= (?::text || ' 00:00+07')::timestamptz`, text('from'))
  if (day('to')) add(`r.created_at < (?::text || ' 00:00+07')::timestamptz + interval '1 day'`, text('to'))
  if (text('q')) add(`(r.title || ' ' || CASE WHEN r.hide_exact THEN '' ELSE coalesce(l.address,'') END) ILIKE '%' || ?::text || '%'`, text('q').slice(0, 100))
  return { where, params, add }
}
