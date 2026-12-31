import { createHash } from 'node:crypto'
import type { H3Event } from 'h3'
import { z } from 'zod'

export function fail(statusCode: number, message: string): never { throw createError({ statusCode, message }) }

export async function readValid<S extends z.ZodTypeAny>(event: H3Event, schema: S): Promise<z.infer<S>> {
  if (Number(getHeader(event, 'content-length') || 0) > 4_300_000) fail(413, 'Ukuran kiriman terlalu besar. Kurangi jumlah foto.')
  const r = schema.safeParse(await readBody(event).catch(() => null))
  if (!r.success) return fail(422, r.error.issues[0]!.message)
  return r.data
}
export function idOf(event: H3Event) {
  const n = Number(getRouterParam(event, 'id'))
  return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? n : fail(404, 'Data tidak ditemukan.')
}
export function pageOf(event: H3Event, size = 12) {
  const page = Math.min(10000, Math.max(1, Math.floor(Number(getQuery(event).page)) || 1))
  return { page, size, offset: (page - 1) * size }
}

const str = (label: string, min: number, max: number) => z.string({ required_error: `${label} wajib diisi.`, invalid_type_error: `${label} wajib diisi.` })
  .trim().min(min, min > 1 ? `${label} minimal ${min} karakter.` : `${label} wajib diisi.`).max(max, `${label} maksimal ${max} karakter.`)
const opt = (label: string, max: number) => z.string().trim().max(max, `${label} maksimal ${max} karakter.`).nullish().transform(v => v || null)
const lat = z.number({ message: 'Lokasi belum dipilih.' }).min(-90, 'Latitude tidak valid.').max(90, 'Latitude tidak valid.')
const lng = z.number({ message: 'Lokasi belum dipilih.' }).min(-180, 'Longitude tidak valid.').max(180, 'Longitude tidak valid.')
const photo = z.string({ message: 'Foto tidak valid.' }).max(2_000_000, 'Ukuran foto terlalu besar.')
export const v = { str, opt, lat, lng, photo, severity: z.enum(['low', 'medium', 'high'], { message: 'Pilih tingkat keparahan.' }),
  category: z.number({ message: 'Pilih kategori.' }).int(), point: z.object({ lat, lng }) }

export const reportSchema = z.object({
  title: str('Judul', 5, 100), description: str('Deskripsi', 10, 1500), category_id: v.category, severity: v.severity,
  latitude: lat, longitude: lng, address: opt('Alamat', 300), photos: z.array(photo).max(3, 'Maksimal 3 foto.').default([])
})

// Format diperiksa dari isi file, bukan dari nama atau klaim browser.
export function decodePhoto(s: string) {
  const data = Buffer.from(s.replace(/^data:[^,]*,/, ''), 'base64')
  const mime = data.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'image/jpeg'
    : data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'image/png'
      : data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : ''
  if (!mime) fail(422, 'Foto harus berformat JPG, PNG, atau WebP.')
  return { data, mime }
}
export async function savePhoto(t: Run, reportId: number, type: 'report' | 'before' | 'after', photo: { data: Buffer, mime: string }, order = 0) {
  const [r] = await t('INSERT INTO report_images(report_id,image_type,mime,data,sort_order) VALUES($1,$2,$3,$4,$5) RETURNING id', [reportId, type, photo.mime, photo.data, order])
  return r.id as string
}

export async function limit(event: H3Event, name: string, who: string | number | null, max: number, minutes: number) {
  const key = name + ':' + createHash('sha256').update(String(who ?? getRequestIP(event, { xForwardedFor: true }))).digest('hex').slice(0, 24)
  const old = `rate_limits.window_start < now() - make_interval(mins => $2::int)`
  const [r] = await q(`INSERT INTO rate_limits(key,window_start,hits) VALUES($1,now(),1) ON CONFLICT(key) DO UPDATE SET
    hits=CASE WHEN ${old} THEN 1 ELSE rate_limits.hits+1 END, window_start=CASE WHEN ${old} THEN now() ELSE rate_limits.window_start END RETURNING hits`, [key, minutes])
  if (r.hits > max) fail(429, 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.')
}

export async function setStatus(t: Run, id: number, status: string) {
  await t('UPDATE waste_reports SET status=$2, updated_at=now() WHERE id=$1', [id, status])
  await t('INSERT INTO report_status_logs(report_id,status) VALUES($1,$2)', [id, status])
}
export const audit = (t: Run, actor: number, action: string, type: string, id: number, before: any = null, after: any = null) =>
  t('INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,before_json,after_json) VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb)',
    [actor, action, type, id, before && JSON.stringify(before), after && JSON.stringify(after)])
