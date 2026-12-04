import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Establishment } from '@/types'
import type { LatLng } from '@/lib/geo'
import { pinActive, pinDefault, userDot } from './pins'

function Fit({ points, focus }: { points: LatLng[]; focus: LatLng | null }) {
  const map = useMap()
  useEffect(() => {
    if (focus) {
      map.flyTo([focus.lat, focus.lng], Math.max(map.getZoom(), 15), { duration: 0.5 })
      return
    }
    if (points.length === 1) map.setView([points[0].lat, points[0].lng], 15)
    else if (points.length > 1) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [40, 40], maxZoom: 16 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.map((p) => `${p.lat},${p.lng}`).join('|'), focus?.lat, focus?.lng])
  return null
}

/** Recentre la carte sur la position de l'utilisateur quand `recenterKey` change. */
function RecenterOnUser({ position, recenterKey }: { position: LatLng | null; recenterKey: number }) {
  const map = useMap()
  useEffect(() => {
    if (position && recenterKey > 0) map.flyTo([position.lat, position.lng], 15, { duration: 0.5 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recenterKey])
  return null
}

/** Carte des résultats : repères jaunes, repère actif orange, point bleu = ma position. */
export function ResultsMap({
  establishments,
  selectedId,
  onSelect,
  position,
  center,
  recenterKey = 0,
}: {
  establishments: Establishment[]
  selectedId: string | null
  onSelect: (id: string) => void
  position: LatLng | null
  center: LatLng
  recenterKey?: number
}) {
  const selected = establishments.find((e) => e.id === selectedId) ?? null
  return (
    <MapContainer center={[center.lat, center.lng]} zoom={13} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Fit points={establishments} focus={selected} />
      <RecenterOnUser position={position} recenterKey={recenterKey} />
      {establishments.map((e) => (
        <Marker
          key={e.id}
          position={[e.lat, e.lng]}
          icon={e.id === selectedId ? pinActive : pinDefault}
          zIndexOffset={e.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect(e.id) }}
        />
      ))}
      {position && <Marker position={[position.lat, position.lng]} icon={userDot} interactive={false} />}
    </MapContainer>
  )
}
