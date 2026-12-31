import { randomUUID } from 'node:crypto'
import { z } from 'zod'
// Boleh tanpa akun. Tamu mendapat kunci rahasia untuk memantau laporannya lewat link.
export default defineEventHandler(async (event) => {
  const u = await getUser(event)
  const b = await readValid(event, reportSchema.extend({ guest_name: v.opt('Nama', 60), agree: z.literal(true, { message: 'Centang persetujuan dulu.' }) }))
  if (!b.photos.length) fail(422, 'Tambahkan minimal 1 foto.')
  const photos = b.photos.map(decodePhoto)
  await limit(event, u ? 'report' : 'report-guest', u?.id ?? null, 20, 60)
  if (!(await q('SELECT 1 FROM waste_categories WHERE id=$1 AND active', [b.category_id])).length) fail(422, 'Kategori tidak tersedia.')
  const key = u ? null : randomUUID()
  return tx(async (t) => {
    const [r] = await t('INSERT INTO waste_reports(user_id,title,description,category_id,severity,guest_name,guest_key) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', [u?.id ?? null, b.title, b.description, b.category_id, b.severity, u ? null : b.guest_name, key])
    await t('INSERT INTO waste_locations(report_id,latitude,longitude,address) VALUES($1,$2,$3,$4)', [r.id, b.latitude, b.longitude, b.address])
    for (const [i, p] of photos.entries()) await savePhoto(t, r.id, 'report', p, i)
    await t(`INSERT INTO report_status_logs(report_id,status) VALUES($1,'pending')`, [r.id])
    setResponseStatus(event, 201)
    return { id: r.id, key }
  })
})
