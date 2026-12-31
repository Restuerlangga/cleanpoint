import { z } from 'zod'
// Perantara ke layanan rute OSRM. Kalau gagal, kembalikan jarak lurus saja tanpa mengarang rute.
const BASE = { foot: process.env.OSRM_FOOT_URL || 'https://routing.openstreetmap.de/routed-foot/route/v1/foot', car: process.env.OSRM_CAR_URL || 'https://routing.openstreetmap.de/routed-car/route/v1/driving' }
export default defineEventHandler(async (event) => {
  const { origin: o, destination: d, profile } = await readValid(event, z.object({ origin: v.point, destination: v.point, profile: z.enum(['foot', 'car']) }))
  await limit(event, 'route', null, 60, 10)
  const rad = Math.PI / 180
  const h = Math.sin((d.lat - o.lat) * rad / 2) ** 2 + Math.cos(o.lat * rad) * Math.cos(d.lat * rad) * Math.sin((d.lng - o.lng) * rad / 2) ** 2
  const straight_meters = Math.round(12742000 * Math.asin(Math.sqrt(Math.min(1, h))))
  const none = (message: string) => ({ straight_meters, route: null, message })
  try {
    const r: any = await $fetch(`${BASE[profile]}/${o.lng},${o.lat};${d.lng},${d.lat}`, { query: { overview: 'full', geometries: 'geojson' }, timeout: 8000, retry: 0, headers: { 'User-Agent': 'CleanPoint (proyek mahasiswa)' } })
    if (r.code !== 'Ok' || !r.routes?.[0]) return none('Rute tidak ditemukan untuk dua titik ini.')
    if (r.waypoints?.some((w: any) => w.distance > 1000)) return none('Salah satu titik terlalu jauh dari jaringan jalan, jadi rutenya tidak bisa dihitung.')
    const { distance, duration, geometry } = r.routes[0]
    return { straight_meters, route: { distance_meters: distance, duration_seconds: duration, geometry, provider: 'OSRM / OpenStreetMap' } }
  } catch { return none('Layanan rute sedang tidak tersedia. Jarak garis lurus tetap bisa dipakai sebagai perkiraan.') }
})
