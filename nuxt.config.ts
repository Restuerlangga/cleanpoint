export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: false, // tampilan dirender di browser; folder server/ tetap berjalan sebagai API
  modules: ['@nuxtjs/tailwindcss'],
  css: ['@fontsource-variable/plus-jakarta-sans', 'leaflet/dist/leaflet.css', 'leaflet.markercluster/dist/MarkerCluster.css'],
  components: [{ path: '~/components', pathPrefix: false }],
  telemetry: false,
  runtimeConfig: {
    public: { campusName: 'Telkom University', campusLat: -6.9733, campusLng: 107.6303, tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png' }
  },
  routeRules: {
    '/**': { headers: { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' } }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'id' }, title: 'CleanPoint',
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Laporkan, petakan, dan bersihkan titik sampah liar di sekitar kampus.' }, { name: 'theme-color', content: '#1B6B4B' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  }
})
