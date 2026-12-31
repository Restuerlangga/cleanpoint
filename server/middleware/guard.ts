export default defineEventHandler(async (event) => {
  if (!event.path.startsWith('/api/')) return
  if (!['GET', 'HEAD'].includes(event.method)) {
    const origin = getHeader(event, 'origin')
    if (origin && URL.canParse(origin) && new URL(origin).host !== getRequestHost(event, { xForwardedHost: true })) fail(403, 'Permintaan ditolak.')
    if (origin === 'null') fail(403, 'Permintaan ditolak.')
  }
  if (event.path.startsWith('/api/admin/')) await needUser(event, 'admin')
})
