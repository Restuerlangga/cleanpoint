const find = defineCachedFunction(async (text: string) => {
  const c = useRuntimeConfig().public, a = Number(c.campusLat), b = Number(c.campusLng)
  const r: any[] = await $fetch('https://nominatim.openstreetmap.org/search', { query: { q: text, format: 'jsonv2', limit: 5, countrycodes: 'id', viewbox: `${b - 0.3},${a + 0.3},${b + 0.3},${a - 0.3}` },
    headers: { 'User-Agent': 'CleanPoint (proyek mahasiswa)', 'Accept-Language': 'id' }, timeout: 8000, retry: 0 })
  return r.map(x => ({ name: x.display_name, lat: Number(x.lat), lng: Number(x.lon) }))
}, { name: 'geocode', maxAge: 86400, getKey: (t: string) => t.toLowerCase() })
export default defineEventHandler(async (event) => {
  const text = String(getQuery(event).q || '').trim().slice(0, 120)
  if (text.length < 3) fail(422, 'Tulis minimal 3 huruf.')
  await limit(event, 'geocode', null, 40, 10)
  try { return await find(text) } catch { return fail(503, 'Pencarian alamat sedang tidak tersedia. Geser peta secara manual.') }
})
