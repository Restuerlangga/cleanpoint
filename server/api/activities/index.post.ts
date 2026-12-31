import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin', 'coordinator')
  const b = await readValid(event, activitySchema.extend({ report_id: z.number({ message: 'Pilih laporan.' }).int() }))
  checkTime(b)
  return tx(async (t) => {
    const [r] = await t('SELECT status FROM waste_reports WHERE id=$1 FOR UPDATE', [b.report_id])
    if (!r || !['verified', 'reopened'].includes(r.status)) fail(409, 'Kegiatan hanya bisa dibuat dari titik terverifikasi yang belum ditangani.')
    const [a] = await t(`INSERT INTO cleanup_activities(report_id,organizer_id,title,description,location_text,starts_at,ends_at,capacity,equipment,safety_notes,contact)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`, [b.report_id, u.id, b.title, b.description, b.location_text, b.starts_at, b.ends_at, b.capacity, b.equipment, b.safety_notes, b.contact])
    await setStatus(t, b.report_id, 'in_progress')
    await audit(t, u.id, 'Membuat kegiatan', 'activity', a.id, null, { title: b.title, report_id: b.report_id })
    return a
  })
})
