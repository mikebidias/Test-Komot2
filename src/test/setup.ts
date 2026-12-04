import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

// Environnement navigateur minimal absent de jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: /min-width:\s*(\d+)px/.test(query) ? 1280 >= Number(/min-width:\s*(\d+)px/.exec(query)![1]) : false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    onchange: null,
    dispatchEvent: () => false,
  }),
})
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
URL.createObjectURL = vi.fn(() => 'blob:test')
URL.revokeObjectURL = vi.fn()

// Géolocalisation simulée : un point à Bonapriso (Douala)
Object.defineProperty(navigator, 'geolocation', {
  value: {
    getCurrentPosition: (ok: (p: GeolocationPosition) => void) =>
      ok({ coords: { latitude: 4.0435, longitude: 9.6966, accuracy: 10 } } as GeolocationPosition),
  },
  configurable: true,
})
