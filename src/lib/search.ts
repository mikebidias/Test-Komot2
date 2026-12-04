import type { Ambiance, Category, City, Establishment } from '@/types'
import { getOpenStatus } from './hours'
import { haversineKm, type LatLng } from './geo'

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Mots-clés (sans accents) qui désignent chaque catégorie. */
const CATEGORY_ALIASES: Record<Category, string[]> = {
  restaurant: ['restaurant', 'restaurants', 'resto', 'restos', 'manger', 'dejeuner', 'diner'],
  snack: ['snack', 'snacks', 'snack-bar', 'snackbar', 'bar', 'brochettes', 'biere'],
  club: ['boite', 'boites', 'nuit', 'club', 'clubs', 'nightclub', 'discotheque', 'danser', 'afterwork'],
}

function levenshtein(a: string, b: string) {
  if (a === b) return 0
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let last = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1))
      last = tmp
    }
  }
  return prev[b.length]
}

/** Un mot de la requête correspond-il à un mot de l'établissement ? (préfixe ou faute de frappe) */
function tokenMatches(token: string, words: string[]) {
  const tolerance = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0
  for (const w of words) {
    if (w.startsWith(token)) return 2
    if (tolerance && Math.abs(w.length - token.length) <= tolerance && levenshtein(token, w.slice(0, token.length + tolerance)) <= tolerance) return 1
  }
  return 0
}

function wordsOf(e: Establishment) {
  const base = [e.name, e.neighborhood, e.address, ...e.menu.map((m) => m.name), ...CATEGORY_ALIASES[e.category]]
  return normalize(base.join(' ')).split(' ').filter(Boolean)
}

/** Recherche par mot-clé : nom, quartier, catégorie, plats. Tous les mots doivent correspondre. */
export function searchEstablishments(list: Establishment[], query: string) {
  const tokens = normalize(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return list
  const phrase = normalize(query)
  const scored: { e: Establishment; score: number }[] = []
  for (const e of list) {
    const words = wordsOf(e)
    let score = 0
    let ok = true
    for (const t of tokens) {
      const m = tokenMatches(t, words)
      if (!m) {
        ok = false
        break
      }
      score += m
    }
    if (!ok) continue
    if (normalize(e.name).includes(phrase)) score += 5
    scored.push({ e, score })
  }
  return scored.sort((a, b) => b.score - a.score || b.e.rating - a.e.rating).map((s) => s.e)
}

export interface Suggestion {
  type: 'establishment' | 'neighborhood' | 'category' | 'dish'
  label: string
  sub?: string
  estId?: string
  category?: Category
}

export function suggest(list: Establishment[], query: string, max = 8): Suggestion[] {
  const q = normalize(query)
  if (q.length < 2) return []
  const out: Suggestion[] = []
  const seen = new Set<string>()
  const push = (s: Suggestion, key: string) => {
    if (!seen.has(key) && out.length < max) {
      seen.add(key)
      out.push(s)
    }
  }
  for (const c of Object.keys(CATEGORY_ALIASES) as Category[]) {
    if (CATEGORY_ALIASES[c].some((a) => a.startsWith(q))) push({ type: 'category', label: c, category: c }, `c-${c}`)
  }
  for (const e of list) {
    if (normalize(e.neighborhood).startsWith(q)) push({ type: 'neighborhood', label: e.neighborhood }, `n-${e.neighborhood}`)
  }
  for (const e of list) {
    for (const m of e.menu) if (normalize(m.name).includes(q)) push({ type: 'dish', label: m.name }, `d-${m.name}`)
  }
  for (const e of list) {
    if (normalize(e.name).includes(q)) push({ type: 'establishment', label: e.name, sub: e.neighborhood, estId: e.id, category: e.category }, `e-${e.id}`)
  }
  return out
}

export interface Filters {
  neighborhoods: string[]
  categories: Category[]
  /** 0 = pas de minimum */
  minRating: number
  price: 1 | 2 | 3 | null
  openNow: boolean
  ambiance: Ambiance[]
  /** null = pas de limite */
  maxDistanceKm: number | null
}

export const DEFAULT_FILTERS: Filters = {
  neighborhoods: [],
  categories: [],
  minRating: 0,
  price: null,
  openNow: false,
  ambiance: [],
  maxDistanceKm: null,
}

export function countActiveFilters(f: Filters) {
  return (
    (f.neighborhoods.length ? 1 : 0) +
    (f.categories.length ? 1 : 0) +
    (f.minRating > 0 ? 1 : 0) +
    (f.price ? 1 : 0) +
    (f.openNow ? 1 : 0) +
    (f.ambiance.length ? 1 : 0) +
    (f.maxDistanceKm != null ? 1 : 0)
  )
}

/** ET entre les groupes de filtres, OU à l'intérieur d'un groupe multi-sélection. */
export function applyFilters(list: Establishment[], city: City, f: Filters, position: LatLng | null, now = new Date()) {
  return list.filter((e) => {
    if (e.city !== city) return false
    if (f.neighborhoods.length && !f.neighborhoods.includes(e.neighborhood)) return false
    if (f.categories.length && !f.categories.includes(e.category)) return false
    if (f.minRating > 0 && e.rating < f.minRating) return false
    if (f.price && e.priceRange !== f.price) return false
    if (f.openNow && !getOpenStatus(e.hours, now).open) return false
    if (f.ambiance.length && !f.ambiance.some((a) => e.ambiance.includes(a))) return false
    if (f.maxDistanceKm != null && position && haversineKm(position, e) > f.maxDistanceKm) return false
    return true
  })
}

export type SortKey = 'relevance' | 'distance' | 'rating' | 'price'

export function sortEstablishments(list: Establishment[], key: SortKey, position: LatLng | null) {
  const out = [...list]
  if (key === 'distance' && position) out.sort((a, b) => haversineKm(position, a) - haversineKm(position, b))
  else if (key === 'rating') out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
  else if (key === 'price') out.sort((a, b) => a.priceRange - b.priceRange || b.rating - a.rating)
  return out // 'relevance' : on conserve l'ordre de recherche
}
