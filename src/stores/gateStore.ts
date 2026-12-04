import { create } from 'zustand'
import { useAuthStore } from './authStore'

export type GateKind = 'favorites' | 'review' | 'vote' | 'report'

interface GateState {
  kind: GateKind | null
  close: () => void
}

export const useGateStore = create<GateState>((set) => ({ kind: null, close: () => set({ kind: null }) }))

/** Retourne true si l'utilisateur est connecté ; sinon ouvre la fenêtre "Crée un compte" et retourne false. */
export function requireAccount(kind: GateKind): boolean {
  if (useAuthStore.getState().user) return true
  useGateStore.setState({ kind })
  return false
}
