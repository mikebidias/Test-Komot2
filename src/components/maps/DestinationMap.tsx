import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { LatLng } from '@/lib/geo'
import { pinActive, userDot } from './pins'

function Fit({ dest, from, recenterKey }: { dest: LatLng; from: LatLng | null; recenterKey: number }) {
  const map = useMap()
  useEffect(() => {
    if (from) map.fitBounds(L.latLngBounds([[dest.lat, dest.lng], [from.lat, from.lng]]), { padding: [60, 60], maxZoom: 16 })
    else map.setView([dest.lat, dest.lng], 16)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dest.lat, dest.lng, from?.lat, from?.lng, recenterKey])
  return null
}

/** Carte d'un établissement : repère de destination, ma position, ligne à vol d'oiseau. */
export function DestinationMap({
  dest,
  from,
  interactive = true,
  recenterKey = 0,
}: {
  dest: LatLng
  from: LatLng | null
  interactive?: boolean
  recenterKey?: number
}) {
  return (
    <MapContainer
      center={[dest.lat, dest.lng]}
      zoom={16}
      style={{ height: '100%', width: '100%' }}
      dragging={interactive}
      touchZoom={interactive}
      doubleClickZoom={interactive}
      scrollWheelZoom={false}
      zoomControl={interactive}
      keyboard={interactive}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Fit dest={dest} from={from} recenterKey={recenterKey} />
      {from && <Polyline positions={[[from.lat, from.lng], [dest.lat, dest.lng]]} pathOptions={{ color: '#ff6b2c', weight: 4, dashArray: '8 8' }} />}
      <Marker position={[dest.lat, dest.lng]} icon={pinActive} interactive={false} />
      {from && <Marker position={[from.lat, from.lng]} icon={userDot} interactive={false} />}
    </MapContainer>
  )
}
