import { create } from 'zustand'
import type { Review } from '@/types'
import { MOCK_REVIEWS } from '@/mocks/data'

const KEY = 'komot_reviews'

export interface Draft {
  rating: number
  text: string
}

interface Data {
  /** Avis écrits dans l'app par l'utilisateur de cet appareil */
  mine: Review[]
  votes: Record<string, 'up' | 'down'>
  drafts: Record<string, Draft>
  reports: { targetId: string; kind: 'review' | 'gps'; reason: string; comment?: string; at: string; lat?: number; lng?: number }[]
}

interface ReviewsState extends Data {
  submit: (input: { establishmentId: string; userId: string; authorName: string; rating: number; text: string; photos: string[] }) => Review
  remove: (id: string) => void
  restore: (review: Review) => void
  vote: (reviewId: string, dir: 'up' | 'down') => void
  saveDraft: (estId: string, d: Draft) => void
  clearDraft: (estId: string) => void
  report: (r: Omit<Data['reports'][number], 'at'>) => void
  /** Utilisé par l'admin (Phase 6) pour modérer */
  setStatus: (id: string, status: Review['status']) => void
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { mine: [], votes: {}, drafts: {}, reports: [], ...(JSON.parse(raw) as Partial<Data>) }
  } catch {
    /* ignore */
  }
  return { mine: [], votes: {}, drafts: {}, reports: [] }
}

export const useReviewsStore = create<ReviewsState>((set, get) => {
  const save = (patch: Partial<Data>) => {
    const next = { mine: get().mine, votes: get().votes, drafts: get().drafts, reports: get().reports, ...patch }
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* quota dépassé : on garde l'état en mémoire */
    }
    set(next)
  }
  return {
    ...load(),
    submit: ({ establishmentId, userId, authorName, rating, text, photos }) => {
      const existing = get().mine.find((r) => r.establishmentId === establishmentId && r.userId === userId)
      const review: Review = {
        id: existing?.id ?? `mine-${Date.now()}`,
        establishmentId,
        userId,
        authorName,
        rating,
        text: text.trim(),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        likes: existing?.likes ?? 0,
        dislikes: existing?.dislikes ?? 0,
        status: 'pending', // toute création/modification repasse par la modération
        photos,
      }
      save({ mine: existing ? get().mine.map((r) => (r.id === existing.id ? review : r)) : [review, ...get().mine] })
      return review
    },
    remove: (id) => save({ mine: get().mine.filter((r) => r.id !== id) }),
    restore: (review) => save({ mine: [review, ...get().mine.filter((r) => r.id !== review.id)] }),
    vote: (reviewId, dir) => {
      const votes = { ...get().votes }
      if (votes[reviewId] === dir) delete votes[reviewId]
      else votes[reviewId] = dir
      save({ votes })
    },
    saveDraft: (estId, d) => save({ drafts: { ...get().drafts, [estId]: d } }),
    clearDraft: (estId) => {
      const drafts = { ...get().drafts }
      delete drafts[estId]
      save({ drafts })
    },
    report: (r) => save({ reports: [...get().reports, { ...r, at: new Date().toISOString() }] }),
    setStatus: (id, status) => save({ mine: get().mine.map((r) => (r.id === id ? { ...r, status } : r)) }),
  }
})

export type SortReviews = 'recent' | 'best' | 'worst' | 'helpful'

/** Avis visibles pour un établissement : avis publiés + les avis de l'utilisateur (même en attente). */
export function reviewsFor(estId: string, mine: Review[], userId?: string): Review[] {
  const own = mine.filter((r) => r.establishmentId === estId && (r.status === 'published' || r.userId === userId))
  return [...own, ...MOCK_REVIEWS.filter((r) => r.establishmentId === estId)]
}

export function sortReviews(list: Review[], key: SortReviews): Review[] {
  const out = [...list]
  const t = (r: Review) => new Date(r.createdAt).getTime()
  if (key === 'recent') out.sort((a, b) => t(b) - t(a))
  else if (key === 'best') out.sort((a, b) => b.rating - a.rating || t(b) - t(a))
  else if (key === 'worst') out.sort((a, b) => a.rating - b.rating || t(b) - t(a))
  else out.sort((a, b) => b.likes - b.dislikes - (a.likes - a.dislikes) || t(b) - t(a))
  return out
}

/** Répartition synthétique 5★→1★ cohérente avec la note moyenne et le nombre d'avis (mock). */
export function ratingDistribution(rating: number, count: number): number[] {
  const weights = [5, 4, 3, 2, 1].map((k) => Math.exp(-((k - rating - 0.3) ** 2) / (2 * 0.85 ** 2)))
  const total = weights.reduce((a, b) => a + b, 0)
  const raw = weights.map((w) => (w / total) * count)
  const out = raw.map(Math.floor)
  let rest = count - out.reduce((a, b) => a + b, 0)
  const order = raw.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac)
  for (let k = 0; rest > 0; k = (k + 1) % 5, rest--) out[order[k].i]++
  return out
}
