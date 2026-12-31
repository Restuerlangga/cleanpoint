export default defineEventHandler(async (event) => { await (await session(event)).clear(); return { ok: true } })
