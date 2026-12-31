export default defineEventHandler(async (event) => {
  const { lat, lng } = getQuery(event), p = { lat: Number(lat), lng: Number(lng) }
  if (!lat || !lng || !v.point.safeParse(p).success) fail(422, 'Koordinat tidak valid.')
  await limit(event, 'reverse', null, 60, 10)
  try {
    const r: any = await $fetch('https://nominatim.openstreetmap.org/reverse', { query: { lat: p.lat, lon: p.lng, format: 'jsonv2', zoom: 18 }, headers: { 'User-Agent': 'CleanPoint (proyek mahasiswa)', 'Accept-Language': 'id' }, timeout: 8000, retry: 0 })
    return { address: String(r.display_name || '').slice(0, 300) || null }
  } catch { return { address: null } }
})
