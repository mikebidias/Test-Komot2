import { describe, expect, it } from 'vitest'
import type { Hours } from '@/types'
import { getOpenStatus } from './hours'
import { formatDistance, haversineKm, travelMinutes } from './geo'
import { applyFilters, DEFAULT_FILTERS, normalize, searchEstablishments, suggest } from './search'
import { MOCK_ESTABLISHMENTS } from '@/mocks/data'
import { ratingDistribution } from '@/stores/reviewsStore'
import { routeUrl, waDigits } from './links'

const day = (open: string, close: string, closed = false) => ({ open, close, closed })
const allDays = (d: ReturnType<typeof day>): Hours => ({ mon: d, tue: d, wed: d, thu: d, fri: d, sat: d, sun: d })
// Dates locales (le test ne dépend pas du fuseau) : lundi 2 novembre 2026 = 'mon'
const at = (h: number, m = 0, dayOfMonth = 2) => new Date(2026, 10, dayOfMonth, h, m)

describe('getOpenStatus', () => {
  it('journée simple', () => {
    const h = allDays(day('11:00', '23:00'))
    expect(getOpenStatus(h, at(10, 59)).open).toBe(false)
    expect(getOpenStatus(h, at(11, 0)).open).toBe(true)
    expect(getOpenStatus(h, at(22, 59))).toMatchObject({ open: true, closesAt: '23:00' })
    expect(getOpenStatus(h, at(23, 0)).open).toBe(false)
  })
  it('horaires qui passent minuit (21:00 → 04:00)', () => {
    const h = allDays(day('21:00', '04:00'))
    expect(getOpenStatus(h, at(23, 30)).open).toBe(true)
    expect(getOpenStatus(h, at(2, 0)).open).toBe(true) // ouvert depuis la veille
    expect(getOpenStatus(h, at(4, 0)).open).toBe(false)
    expect(getOpenStatus(h, at(12, 0))).toMatchObject({ open: false, opensAt: '21:00', opensDay: null })
  })
  it('fermeture à minuit pile (00:00)', () => {
    const h = allDays(day('11:00', '00:00'))
    expect(getOpenStatus(h, at(23, 59))).toMatchObject({ open: true, closesAt: '00:00' })
    expect(getOpenStatus(h, at(0, 0)).open).toBe(false) // fermé à minuit
    expect(getOpenStatus(h, at(0, 30)).open).toBe(false)
  })
  it('jour de fermeture : renvoie la prochaine ouverture', () => {
    const h = { ...allDays(day('11:00', '23:00')), mon: day('11:00', '23:00', true) }
    expect(getOpenStatus(h, at(15, 0))).toMatchObject({ open: false, opensDay: 'tue', opensAt: '11:00' })
  })
  it('débordement de la veille ignoré si la veille était fermée', () => {
    const h = { ...allDays(day('21:00', '04:00')), sun: day('21:00', '04:00', true) }
    expect(getOpenStatus(h, at(2, 0)).open).toBe(false) // lundi 02h : dimanche fermé
  })
})

describe('géo', () => {
  it('Douala ↔ Yaoundé ≈ 200 km à vol d\'oiseau', () => {
    const d = haversineKm({ lat: 4.0511, lng: 9.7679 }, { lat: 3.848, lng: 11.5021 })
    expect(d).toBeGreaterThan(185)
    expect(d).toBeLessThan(205)
  })
  it('formatage des distances', () => {
    expect(formatDistance(0.45, 'km', 'fr')).toBe('450 m')
    expect(formatDistance(2.34, 'km', 'fr')).toBe('2,3 km')
    expect(formatDistance(2.34, 'km', 'en')).toBe('2.3 km')
    expect(formatDistance(10, 'mi', 'en')).toBe('6.2 mi')
  })
  it('la marche est plus lente que la voiture', () => {
    expect(travelMinutes(2, 'walk')).toBeGreaterThan(travelMinutes(2, 'car'))
  })
})

describe('recherche', () => {
  const douala = MOCK_ESTABLISHMENTS.filter((e) => e.city === 'douala')
  it('normalise accents et casse', () => expect(normalize('  Poulet BRAISÉ !  ')).toBe('poulet braise'))
  it('trouve par nom, quartier et plat', () => {
    expect(searchEstablishments(douala, 'poulet doré')[0].name).toBe('Le Poulet Doré')
    // tous les lieux du quartier sont trouvés (un lieu nommé « Bonapriso Café » peut aussi remonter)
    const found = searchEstablishments(douala, 'bonapriso')
    expect(douala.filter((e) => e.neighborhood === 'Bonapriso').every((e) => found.includes(e))).toBe(true)
    expect(searchEstablishments(douala, 'ndolé').length).toBeGreaterThan(0)
  })
  it('tolère une faute de frappe', () => {
    expect(searchEstablishments(douala, 'restorant').length).toBeGreaterThan(0)
    expect(searchEstablishments(douala, 'bonaprizo').length).toBeGreaterThan(0)
  })
  it('renvoie vide si aucun mot ne correspond', () => expect(searchEstablishments(douala, 'xyzqw')).toHaveLength(0))
  it('suggestions dès 2 caractères seulement', () => {
    expect(suggest(douala, 'p')).toHaveLength(0)
    expect(suggest(douala, 'po').length).toBeGreaterThan(0)
  })
})

describe('filtres', () => {
  const now = at(22, 0, 5) // jeudi 22h
  it('ET entre groupes, OU dans un groupe', () => {
    const both = applyFilters(MOCK_ESTABLISHMENTS, 'douala', { ...DEFAULT_FILTERS, categories: ['restaurant', 'club'] }, null, now)
    expect(both.every((e) => e.city === 'douala' && ['restaurant', 'club'].includes(e.category))).toBe(true)
    expect(both.some((e) => e.category === 'club')).toBe(true) // OU
    const narrowed = applyFilters(MOCK_ESTABLISHMENTS, 'douala', { ...DEFAULT_FILTERS, categories: ['restaurant', 'club'], price: 1 }, null, now)
    expect(narrowed.every((e) => e.priceRange === 1)).toBe(true) // ET
    expect(narrowed.length).toBeLessThan(both.length)
  })
  it('ouvert maintenant et distance', () => {
    const open = applyFilters(MOCK_ESTABLISHMENTS, 'douala', { ...DEFAULT_FILTERS, openNow: true }, null, now)
    expect(open.every((e) => getOpenStatus(e.hours, now).open)).toBe(true)
    const here = { lat: 4.0435, lng: 9.6966 }
    const near = applyFilters(MOCK_ESTABLISHMENTS, 'douala', { ...DEFAULT_FILTERS, maxDistanceKm: 2 }, here, now)
    expect(near.length).toBeGreaterThan(0)
    expect(near.length).toBeLessThan(MOCK_ESTABLISHMENTS.filter((e) => e.city === 'douala').length)
  })
})

describe('divers', () => {
  it('répartition des notes : somme = nombre d\'avis', () => {
    for (const [r, n] of [[4.8, 234], [3.9, 20], [4.2, 1]] as const) {
      const d = ratingDistribution(r, n)
      expect(d.reduce((a, b) => a + b, 0)).toBe(n)
      expect(d.every((x) => x >= 0)).toBe(true)
    }
  })
  it('liens d\'itinéraire et WhatsApp', () => {
    expect(routeUrl('google', { lat: 4.05, lng: 9.7 }, 'walk')).toContain('travelmode=walking')
    expect(routeUrl('osm', { lat: 4.05, lng: 9.7 }, 'car', { lat: 4, lng: 9 })).toContain('route=4,9;4.05,9.7')
    expect(waDigits('+237 6 99 12 34 56')).toBe('237699123456')
  })
  it('numéros de téléphone mockés valides (9 chiffres, commencent par 6)', () => {
    expect(MOCK_ESTABLISHMENTS.every((e) => /^\+237 6 \d\d \d\d \d\d \d\d$/.test(e.phone))).toBe(true)
  })
})
