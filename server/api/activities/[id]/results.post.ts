import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event), id = idOf(event)
  const b = await readValid(event, z.object({ before: v.photo.nullish(), after: v.photo, notes: v.str('Catatan hasil', 10, 1500), disposal_method: v.str('Cara pembuangan', 3, 300),
    waste_weight_kg: z.number({ message: 'Berat harus berupa angka.' }).positive('Berat harus lebih dari 0.').max(100000, 'Berat tidak valid.').nullish(),
    cleaned_on: z.string({ message: 'Tanggal wajib diisi.' }).date('Tanggal tidak valid.') }))
  if (b.cleaned_on > new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)) fail(422, 'Tanggal pembersihan tidak boleh di masa depan.')
  const before = b.before ? decodePhoto(b.before) : null, after = decodePhoto(b.after)
  await limit(event, 'result', u.id, 20, 60)
  return tx(async (t) => {
    const [a] = await t('SELECT report_id,organizer_id,status,starts_at>now() AS early FROM cleanup_activities WHERE id=$1 FOR UPDATE', [id])
    if (!a) fail(404, 'Kegiatan tidak ditemukan.')
    const joined = await t('SELECT 1 FROM activity_participants WHERE activity_id=$1 AND user_id=$2', [id, u.id])
    if (u.role !== 'admin' && a.organizer_id !== u.id && !joined.length) fail(403, 'Hanya peserta atau koordinator yang bisa mengirim hasil.')
    if (!['scheduled', 'ongoing'].includes(a.status)) fail(409, 'Kegiatan ini sudah ditutup.')
    if (a.early) fail(409, 'Hasil baru bisa dikirim setelah kegiatan dimulai.')
    if ((await t(`SELECT 1 FROM cleanup_results WHERE activity_id=$1 AND status='pending'`, [id])).length) fail(409, 'Sudah ada hasil yang menunggu diperiksa.')
    const beforeId = before ? await savePhoto(t, a.report_id, 'before', before)
      : (await t(`SELECT id FROM report_images WHERE report_id=$1 AND image_type='report' ORDER BY sort_order LIMIT 1`, [a.report_id]))[0].id
    const afterId = await savePhoto(t, a.report_id, 'after', after)
    await t(`INSERT INTO cleanup_results(activity_id,before_image_id,after_image_id,notes,disposal_method,waste_weight_kg,cleaned_on,submitted_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, beforeId, afterId, b.notes, b.disposal_method, b.waste_weight_kg ?? null, b.cleaned_on, u.id])
    await t(`UPDATE cleanup_activities SET status='ongoing' WHERE id=$1`, [id])
    await setStatus(t, a.report_id, 'resolved_pending_review')
    return { ok: true }
  })
})
