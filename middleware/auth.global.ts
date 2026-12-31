export default defineNuxtRouteMiddleware((to) => {
  const me = useMe().value
  if ((to.meta.auth || to.path.startsWith('/admin')) && !me) return navigateTo({ path: '/login', query: { next: to.fullPath } })
  if (to.path.startsWith('/admin') && me?.role !== 'admin') return navigateTo('/')
  if (to.path === '/activities/create' && me?.role === 'user') return navigateTo('/activities')
})
