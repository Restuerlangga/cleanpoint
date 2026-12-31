/** Kecilkan foto di browser. Proses ini juga membuang metadata seperti lokasi GPS di dalam file. */
export async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const im = new Image()
    im.src = url
    await im.decode()
    const s = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas')
    c.width = Math.round(im.width * s); c.height = Math.round(im.height * s)
    const x = c.getContext('2d')!
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height)
    let q = 0.78, out = c.toDataURL('image/jpeg', q)
    while (out.length > 900_000 && q > 0.4) out = c.toDataURL('image/jpeg', q -= 0.12)
    return out
  } catch { throw new Error('Foto tidak bisa dibaca. Coba pakai JPG atau PNG.') } finally { URL.revokeObjectURL(url) }
}
export function locate(): Promise<{ lat: number, lng: number, accuracy: number }> {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) return no(new Error('Browser ini tidak mendukung GPS.'))
    navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      () => no(new Error('Lokasi tidak bisa dibaca atau izinnya ditolak.')), { enableHighAccuracy: true, timeout: 15000 })
  })
}
