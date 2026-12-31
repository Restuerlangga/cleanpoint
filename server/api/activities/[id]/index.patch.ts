import { z } from 'zod'
export default defineEventHandler(async (event) => {
  const u = await needUser(event, 'admin', 'coordinator'), id = idOf(event)
  const b = await readValid(event, activitySchema.partial().extend({ status: z.enum(['ongoing', 'cancelled'], { message: 'Status tidak valid.' }).optional() }))
  return tx(async (t) => {
    const a = await ownActivity(t, id, u)
    if (!['scheduled', 'ongoing'].includes(a.status)) fail(409, 'Kegiatan ini sudah ditutup.')
    const iso = (d: any) => new Date(d).toISOString()
    const n: any = { ...a, starts_at: iso(a.starts_at), ends_at: iso(a.ends_at) }
    for (const [k, val] of Object.entries(b)) if (val !== undefined && k in b) n[k] = val
    checkTime(n)
    const [{ c }] = await t('SELECT count(*)::int AS c FROM activity_participants WHERE activity_id=$1', [id])
    if (n.capacity < c) fail(422, `Kuota tidak boleh di bawah jumlah peserta (${c}).`)
    if (b.status === 'cancelled') {
      if ((await t(`SELECT 1 FROM cleanup_results WHERE activity_id=$1 AND status='pending'`, [id])).length) fail(409, 'Hasilnya sedang diperiksa, jadi kegiatan tidak bisa dibatalkan.')
      await setStatus(t, a.report_id, 'verified')
    }
    await t(`UPDATE cleanup_activities SET title=$2,description=$3,location_text=$4,starts_at=$5,ends_at=$6,capacity=$7,equipment=$8,safety_notes=$9,contact=$10,status=$11,updated_at=now() WHERE id=$1`,
      [id, n.title, n.description, n.location_text, n.starts_at, n.ends_at, n.capacity, n.equipment, n.safety_notes, n.contact, n.status])
    await audit(t, u.id, 'Mengubah kegiatan', 'activity', id, { title: a.title, starts_at: a.starts_at, capacity: a.capacity, status: a.status }, { title: n.title, starts_at: n.starts_at, capacity: n.capacity, status: n.status })
    return { ok: true }
  })
})
