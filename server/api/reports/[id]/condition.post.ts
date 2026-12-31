import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event), id = idOf(event)
  const b = await readValid(event, z.object({ condition: z.enum(['same', 'worse', 'clean', 'dirty_again', 'invalid'], { message: 'Pilih kondisi.' }), note: v.opt('Catatan', 500) }))
  if (!(await q(`SELECT 1 FROM waste_reports WHERE id=$1 AND status IN ${PUBLIC}`, [id])).length) fail(404, 'Laporan tidak ditemukan.')
  await limit(event, 'condition-' + id, u.id, 3, 1440)
  await q('INSERT INTO report_conditions(report_id,user_id,condition,note) VALUES($1,$2,$3,$4)', [id, u.id, b.condition, b.note])
  return { ok: true }
})
