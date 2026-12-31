import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin'), id = idOf(event)
  const { active } = await readValid(event, z.object({ active: z.boolean() }))
  return tx(async (t) => {
    const [c] = await t('UPDATE waste_categories SET active=$2 WHERE id=$1 RETURNING id,name', [id, active])
    if (!c) fail(404, 'Kategori tidak ditemukan.')
    await audit(t, u.id, active ? 'Mengaktifkan kategori' : 'Menonaktifkan kategori', 'category', id, null, { name: c.name })
    return { ok: true }
  })
})
