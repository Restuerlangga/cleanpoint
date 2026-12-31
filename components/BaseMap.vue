<template><div ref="el" class="h-full w-full" /></template>
<script setup lang="ts">
import L from 'leaflet'
type P = { id: number, title: string, status: string, latitude: number, longitude: number }
type LL = { lat: number, lng: number }
const props = withDefaults(defineProps<{ points?: P[], center?: LL | null, zoom?: number, pin?: LL | null, origin?: LL | null, route?: any, active?: number | null, still?: boolean, left?: boolean }>(), { points: () => [], zoom: 15 })
const emit = defineEmits<{ select: [p: P], bounds: [b: string], tap: [p: LL], 'update:pin': [p: LL] }>()
const el = ref<HTMLElement>(), cfg = useRuntimeConfig().public
let map: L.Map, group: any, pin: L.Marker | null = null, origin: L.CircleMarker | null = null, line: L.GeoJSON | null = null, watcher: ResizeObserver

const TONE = { bad: ['#B3261E', '!'], wait: ['#A84B00', '…'], good: ['#1B7A45', '✓'], off: ['#5B6660', '?'] } as const
const icon = (status: string, on = false) => {
  const [color, sign] = TONE[STATUS[status]?.tone || 'off']
  return L.divIcon({ className: '', iconSize: [32, 32], iconAnchor: [16, 38], html: `<div class="pin${on ? ' on' : ''}" style="background:${color}"><span>${sign}</span></div>` })
}
const pinIcon = L.divIcon({ className: '', iconSize: [42, 42], iconAnchor: [16, 42], html: '<div class="pin" style="background:#1B6B4B;width:38px;height:38px"><span>+</span></div>' })

function drawPoints() {
  if (!group) return
  group.clearLayers()
  for (const p of props.points) {
    const m = L.marker([p.latitude, p.longitude], { icon: icon(p.status, p.id === props.active), title: p.title, alt: `${p.title}, ${STATUS[p.status]?.label}`, interactive: !props.still, keyboard: !props.still })
    m.on('click', () => emit('select', p))
    group.addLayer(m)
  }
}
function drawPin() {
  if (!map) return
  if (!props.pin) { pin?.remove(); pin = null; return }
  if (pin) { pin.setLatLng(props.pin); return }
  pin = L.marker(props.pin, { draggable: true, icon: pinIcon, zIndexOffset: 1000, alt: 'Lokasi laporan, bisa digeser' }).addTo(map)
  pin.on('dragend', () => { const p = pin!.getLatLng().wrap(); emit('update:pin', { lat: p.lat, lng: p.lng }) })
}
function drawRoute() {
  if (!map) return
  origin?.remove(); line?.remove(); origin = line = null
  if (props.origin) origin = L.circleMarker(props.origin, { radius: 9, color: '#fff', weight: 3, fillColor: '#1457A8', fillOpacity: 1 }).addTo(map).bindTooltip('Titik asal')
  if (props.route) { line = L.geoJSON(props.route, { style: { color: '#1457A8', weight: 6, opacity: .85 } }).addTo(map); map.fitBounds(line.getBounds(), { padding: [50, 50], animate: false }) }
}
const sendBounds = () => { const b = map.getBounds(); emit('bounds', [b.getSouth(), Math.max(-180, b.getWest()), b.getNorth(), Math.min(180, b.getEast())].map(n => n.toFixed(5)).join(',')) }

onMounted(async () => {
  (window as any).L = L // plugin cluster membaca Leaflet dari window
  await import('leaflet.markercluster')
  if (!el.value) return
  map = L.map(el.value, { zoomControl: false, dragging: !props.still, scrollWheelZoom: !props.still, doubleClickZoom: !props.still, touchZoom: !props.still, keyboard: !props.still })
    .setView(props.center || [Number(cfg.campusLat), Number(cfg.campusLng)], props.zoom)
  map.attributionControl.setPrefix(false).setPosition(props.left ? 'bottomleft' : 'bottomright')
  if (!props.still) L.control.zoom({ position: props.left ? 'bottomleft' : 'topleft' }).addTo(map)
  L.tileLayer(cfg.tileUrl, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map)
  group = (L as any).markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 45, iconCreateFunction: (c: any) => L.divIcon({ className: '', iconSize: [40, 40], html: `<div class="cluster">${c.getChildCount()}</div>` }) }).addTo(map)
  map.on('moveend', sendBounds)
  map.on('click', (e) => { const p = e.latlng.wrap(); emit('tap', { lat: p.lat, lng: p.lng }) })
  drawPoints(); drawPin(); drawRoute(); sendBounds()
  watcher = new ResizeObserver(() => map.invalidateSize())
  watcher.observe(el.value)
})
onBeforeUnmount(() => { watcher?.disconnect(); map?.stop(); map?.remove() })
watch(() => [props.points, props.active], drawPoints)
watch(() => props.pin, drawPin)
watch(() => [props.origin, props.route], drawRoute)
defineExpose({
  go: (p: LL, zoom = 17) => map?.setView(p, zoom, { animate: false }),
  fit: (list: P[]) => list.length && map?.fitBounds(list.map(p => [p.latitude, p.longitude] as [number, number]), { padding: [40, 40], maxZoom: 16, animate: false })
})
</script>
