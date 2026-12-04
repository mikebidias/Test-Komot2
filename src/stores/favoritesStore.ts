import { create } from 'zustand'

const KEY = 'komot_favorites'

export interface FavList {
  id: string
  name: string
  ids: string[]
}

interface Data {
  /** Favoris, du plus récent au plus ancien */
  items: { id: string; addedAt: string }[]
  lists: FavList[]
}

interface FavState extends Data {
  isFav: (id: string) => boolean
  toggle: (id: string) => boolean
  createList: (name: string) => string
  deleteList: (id: string) => void
  renameList: (id: string, name: string) => void
  toggleInList: (listId: string, estId: string) => void
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Data
  } catch {
    /* ignore */
  }
  return { items: [], lists: [] }
}

export const useFavoritesStore = create<FavState>((set, get) => {
  const save = (d: Data) => {
    localStorage.setItem(KEY, JSON.stringify(d))
    set(d)
  }
  return {
    ...load(),
    isFav: (id) => get().items.some((i) => i.id === id),
    /** Retourne le nouvel état (true = ajouté aux favoris). */
    toggle: (id) => {
      const { items, lists } = get()
      if (items.some((i) => i.id === id)) {
        save({ items: items.filter((i) => i.id !== id), lists: lists.map((l) => ({ ...l, ids: l.ids.filter((x) => x !== id) })) })
        return false
      }
      save({ items: [{ id, addedAt: new Date().toISOString() }, ...items], lists })
      return true
    },
    createList: (name) => {
      const id = `l_${Date.now()}`
      save({ items: get().items, lists: [...get().lists, { id, name: name.trim(), ids: [] }] })
      return id
    },
    deleteList: (id) => save({ items: get().items, lists: get().lists.filter((l) => l.id !== id) }),
    renameList: (id, name) =>
      save({ items: get().items, lists: get().lists.map((l) => (l.id === id ? { ...l, name: name.trim() } : l)) }),
    toggleInList: (listId, estId) =>
      save({
        items: get().items,
        lists: get().lists.map((l) =>
          l.id === listId ? { ...l, ids: l.ids.includes(estId) ? l.ids.filter((x) => x !== estId) : [...l.ids, estId] } : l
        ),
      }),
  }
})
