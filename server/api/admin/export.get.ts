export default defineEventHandler(async (event) => {
  const rows = await q(`SELECT r.id,r.title,c.name AS category,r.severity,r.status,l.latitude,l.longitude,l.address,r.created_at,r.verified_at ${FROM} ORDER BY r.id`)
  const cols = ['id', 'title', 'category', 'severity', 'status', 'latitude', 'longitude', 'address', 'created_at', 'verified_at']
  const cell = (x: any) => { let s = x instanceof Date ? x.toISOString() : String(x ?? ''); if (typeof x === 'string' && /^[=+\-@\t\r]/.test(s)) s = '\'' + s; return `"${s.replaceAll('"', '""')}"` }
  setHeaders(event, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="laporan-cleanpoint.csv"', 'Cache-Control': 'no-store' })
  return '\ufeff' + [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\r\n')
})
