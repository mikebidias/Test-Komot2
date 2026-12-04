import { create } from 'zustand'

export interface Toast {
  id: number
  message: string
  tone: 'success' | 'error' | 'info'
  actionLabel?: string
  onAction?: () => void
}

interface ToastState {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id' | 'tone'> & { tone?: Toast['tone'] }) => void
  dismiss: (id: number) => void
}

let nextId = 1

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = nextId++
    set({ toasts: [...get().toasts.slice(-2), { tone: 'success', ...t, id }] })
    // 4 s par défaut, 6 s si une action est proposée
    setTimeout(() => get().dismiss(id), t.actionLabel ? 6000 : 4000)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((x) => x.id !== id) }),
}))

export const toast = (message: string, opts?: Partial<Omit<Toast, 'id' | 'message'>>) =>
  useToastStore.getState().push({ message, ...opts })
