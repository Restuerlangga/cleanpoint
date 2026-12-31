export default defineEventHandler(async (event) => {
  const u = await needUser(event), id = idOf(event)
  const b = await readValid(event, reportSchema)
  const photos = b.photos.map(decodePhoto)
  await limit(event, 'report-edit', u.id, 40, 60)
  if (!(await q('SELECT 1 FROM waste_categories WHERE id=$1 AND active', [b.category_id])).length) fail(422, 'Kategori tidak tersedia.')
  return tx(async (t) => {
    const [r] = await t('SELECT status,user_id FROM waste_reports WHERE id=$1 FOR UPDATE', [id])
    if (!r || r.user_id !== u.id) fail(404, 'Laporan tidak ditemukan.')
    if (r.status !== 'pending') fail(409, 'Laporan yang sudah diperiksa tidak bisa diubah.')
    await t('UPDATE waste_reports SET title=$2,description=$3,category_id=$4,severity=$5,revision_note=NULL,updated_at=now() WHERE id=$1', [id, b.title, b.description, b.category_id, b.severity])
    await t('UPDATE waste_locations SET latitude=$2,longitude=$3,address=$4 WHERE report_id=$1', [id, b.latitude, b.longitude, b.address])
    if (photos.length) {
      await t(`DELETE FROM report_images WHERE report_id=$1 AND image_type='report'`, [id])
      for (const [i, p] of photos.entries()) await savePhoto(t, id, 'report', p, i)
    }
    return { id }
  })
})
