import { create } from 'zustand'
import type { LatLng } from '@/lib/geo'

export interface Position extends LatLng {
  accuracy: number
}

type Status = 'idle' | 'locating' | 'granted' | 'denied' | 'unavailable'

interface LocationState {
  position: Position | null
  status: Status
  /** Demande la position (déclenche la demande d'autorisation du navigateur si besoin). */
  request: () => Promise<Position | null>
  clear: () => void
}

export const useLocationStore = create<LocationState>((set) => ({
  position: null,
  status: 'idle',
  request: () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        set({ status: 'unavailable' })
        resolve(null)
        return
      }
      set({ status: 'locating' })
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const position = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }
          set({ position, status: 'granted' })
          resolve(position)
        },
        (err) => {
          set({ status: err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable' })
          resolve(null)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      )
    }),
  clear: () => set({ position: null, status: 'idle' }),
}))
