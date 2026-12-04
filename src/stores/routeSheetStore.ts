import { create } from 'zustand'
import type { Establishment } from '@/types'

interface RouteSheetState {
  est: Establishment | null
  open: (est: Establishment) => void
  close: () => void
}

export const useRouteSheetStore = create<RouteSheetState>((set) => ({
  est: null,
  open: (est) => set({ est }),
  close: () => set({ est: null }),
}))
