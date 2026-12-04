import { create } from 'zustand'
import { DEFAULT_FILTERS, type Filters } from '@/lib/search'

const KEY = 'komot_search'

interface Data {
  history: string[]
  filters: Filters
}

interface SearchState extends Data {
  addHistory: (q: string) => void
  removeHistory: (q: string) => void
  clearHistory: () => void
  setFilters: (patch: Partial<Filters>) => void
  resetFilters: () => void
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw) as Partial<Data>
      return { history: d.history ?? [], filters: { ...DEFAULT_FILTERS, ...(d.filters ?? {}) } }
    }
  } catch {
    /* ignore */
  }
  return { history: [], filters: DEFAULT_FILTERS }
}

export const useSearchStore = create<SearchState>((set, get) => {
  const save = (patch: Partial<Data>) => {
    const next = { history: get().history, filters: get().filters, ...patch }
    localStorage.setItem(KEY, JSON.stringify(next))
    set(next)
  }
  return {
    ...load(),
    addHistory: (q) => {
      const v = q.trim()
      if (!v) return
      save({ history: [v, ...get().history.filter((h) => h.toLowerCase() !== v.toLowerCase())].slice(0, 5) })
    },
    removeHistory: (q) => save({ history: get().history.filter((h) => h !== q) }),
    clearHistory: () => save({ history: [] }),
    setFilters: (patch) => save({ filters: { ...get().filters, ...patch } }),
    resetFilters: () => save({ filters: DEFAULT_FILTERS }),
  }
})
