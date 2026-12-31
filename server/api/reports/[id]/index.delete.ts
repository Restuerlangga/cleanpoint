export default defineEventHandler(async (event) => {
  const u = await needUser(event), id = idOf(event)
  await tx(async (t) => {
    const [r] = await t('SELECT status,user_id FROM waste_reports WHERE id=$1 FOR UPDATE', [id])
    if (!r || r.user_id !== u.id) fail(404, 'Laporan tidak ditemukan.')
    if (r.status !== 'pending') fail(409, 'Laporan yang sudah diperiksa tidak bisa dihapus.')
    for (const table of ['report_images', 'waste_locations', 'report_status_logs', 'report_conditions', 'report_verifications']) await t(`DELETE FROM ${table} WHERE report_id=$1`, [id])
    await t('DELETE FROM waste_reports WHERE id=$1', [id])
  })
  return { ok: true }
})
