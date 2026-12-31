import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin')
  const b = await readValid(event, z.object({ name: v.str('Nama kategori', 2, 40), description: v.opt('Keterangan', 200) }))
  return tx(async (t) => {
    const [c] = await t('INSERT INTO waste_categories(name,description) VALUES($1,$2) ON CONFLICT(name) DO NOTHING RETURNING id', [b.name, b.description])
    if (!c) fail(409, 'Kategori ini sudah ada.')
    await audit(t, u.id, 'Menambah kategori', 'category', c.id, null, b)
    return c
  })
})
