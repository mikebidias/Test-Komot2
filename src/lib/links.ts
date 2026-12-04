import type { LatLng, TransportMode } from './geo'

export type MapProvider = 'google' | 'osm'

/** Lien d'itinéraire. Sans position de départ, Google/OSM utilisent la position de l'appareil. */
export function routeUrl(provider: MapProvider, to: LatLng, mode: TransportMode, from?: LatLng | null) {
  if (provider === 'google') {
    const travel = { car: 'driving', taxi: 'driving', moto: 'two-wheeler', walk: 'walking' }[mode]
    const origin = from ? `&origin=${from.lat},${from.lng}` : ''
    return `https://www.google.com/maps/dir/?api=1&destination=${to.lat},${to.lng}${origin}&travelmode=${travel}`
  }
  const engine = mode === 'walk' ? 'fossgis_osrm_foot' : 'fossgis_osrm_car'
  const start = from ? `${from.lat},${from.lng}` : ''
  return `https://www.openstreetmap.org/directions?engine=${engine}&route=${start};${to.lat},${to.lng}`
}

/** Numéro camerounais → chiffres pour wa.me (ex. "+237 6 99 12 34 56" → "237699123456") */
export const waDigits = (phone: string) => phone.replace(/\D/g, '')

export const whatsappUrl = (phone: string, text: string) =>
  `https://wa.me/${waDigits(phone)}?text=${encodeURIComponent(text)}`

export const telUrl = (phone: string) => `tel:+${waDigits(phone)}`

export const mapPointUrl = (p: LatLng) => `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=18/${p.lat}/${p.lng}`
