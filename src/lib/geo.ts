export interface LatLng {
  lat: number
  lng: number
}

export type TransportMode = 'car' | 'walk' | 'moto' | 'taxi'
export type DistanceUnit = 'km' | 'mi'

/** Distance à vol d'oiseau en km (formule de haversine). */
export function haversineKm(a: LatLng, b: LatLng) {
  const R = 6371
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function formatDistance(km: number, unit: DistanceUnit = 'km', lang = 'fr') {
  const value = unit === 'mi' ? km * 0.621371 : km
  const u = unit === 'mi' ? 'mi' : 'km'
  if (km < 1) {
    return unit === 'mi' ? `${Math.round(km * 3280.84)} ft` : `${Math.round(km * 1000)} m`
  }
  const num = value.toFixed(1)
  return `${lang.startsWith('fr') ? num.replace('.', ',') : num} ${u}`
}

// Vitesses moyennes urbaines (km/h) et détour moyen par rapport au vol d'oiseau.
// Ce sont des estimations ("~"), pas un calcul d'itinéraire réel.
const SPEED: Record<TransportMode, number> = { car: 22, moto: 28, taxi: 20, walk: 4.5 }
const DETOUR = 1.35

export function travelMinutes(km: number, mode: TransportMode) {
  return Math.max(1, Math.round(((km * DETOUR) / SPEED[mode]) * 60))
}

export function formatMinutes(min: number) {
  if (min < 60) return `~${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return `~${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}`
}
