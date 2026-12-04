import { create } from 'zustand'
import type { Category, City } from '@/types'
import type { DistanceUnit, TransportMode } from '@/lib/geo'

const STORAGE_KEY = 'komot_prefs'

export type { Category }
export type MapProviderPref = 'ask' | 'google' | 'osm' | 'komot'

interface Prefs {
  city: City
  interests: Category[]
  locationEnabled: boolean
  notificationsEnabled: boolean
  onboardingDone: boolean
  mapProvider: MapProviderPref
  distanceUnit: DistanceUnit
  transport: TransportMode
  dataSaver: boolean
  proximityNotif: boolean
}

const DEFAULTS: Prefs = {
  city: 'douala',
  interests: [],
  locationEnabled: false,
  notificationsEnabled: false,
  onboardingDone: false,
  mapProvider: 'ask',
  distanceUnit: 'km',
  transport: 'car',
  dataSaver: false,
  proximityNotif: false,
}

interface PrefsState extends Prefs {
  toggleInterest: (c: Category) => void
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void
  setLocationEnabled: (v: boolean) => void
  setNotificationsEnabled: (v: boolean) => void
  completeOnboarding: () => void
}

const KEYS = Object.keys(DEFAULTS) as (keyof Prefs)[]
const snapshot = (s: Prefs): Prefs => Object.fromEntries(KEYS.map((k) => [k, s[k]])) as unknown as Prefs

function restore(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Prefs>) }
  } catch {
    /* ignore */
  }
  return DEFAULTS
}

export const usePrefsStore = create<PrefsState>((set, get) => {
  const update = (patch: Partial<Prefs>) => {
    set(patch)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot({ ...get() })))
  }
  return {
    ...restore(),
    toggleInterest: (c) =>
      update({ interests: get().interests.includes(c) ? get().interests.filter((x) => x !== c) : [...get().interests, c] }),
    setPref: (key, value) => update({ [key]: value } as Partial<Prefs>),
    setLocationEnabled: (v) => update({ locationEnabled: v }),
    setNotificationsEnabled: (v) => update({ notificationsEnabled: v }),
    completeOnboarding: () => update({ onboardingDone: true }),
  }
})
