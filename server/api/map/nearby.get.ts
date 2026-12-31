export default defineEventHandler(async (event) => {
  const { lat, lng, radius } = getQuery(event), a = Number(lat), b = Number(lng), r = Math.min(20000, Number(radius) || 1000)
  if (!lat || !lng || !v.point.safeParse({ lat: a, lng: b }).success) fail(422, 'Koordinat tidak valid.')
  const d = meters('$1::float8', '$2::float8', LAT, LNG)
  return q(`SELECT ${COLS}, round(${d})::int AS distance_meters ${FROM} WHERE r.status IN ${PUBLIC} AND ${d} <= $3::float8 ORDER BY distance_meters LIMIT 20`, [a, b, r])
})
