import type { DayKey, Hours } from '@/types'

export const DAY_KEYS_MON_FIRST: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
// index JS Date.getDay() : 0 = dimanche
const JS_DAY: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export const dayKeyOf = (d: Date): DayKey => JS_DAY[d.getDay()]

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export interface OpenStatus {
  open: boolean
  /** Si ouvert : heure de fermeture ("HH:MM") */
  closesAt?: string
  /** Si fermé : prochaine ouverture */
  opensAt?: string
  /** Jour de la prochaine ouverture ; null = aujourd'hui */
  opensDay?: DayKey | null
}

/** Statut d'ouverture en temps réel, y compris pour les horaires qui passent minuit
 * (ex. 21:00 → 04:00) et le débordement de la veille. */
export function getOpenStatus(hours: Hours, now = new Date()): OpenStatus {
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const today = hours[dayKeyOf(now)]
  const yesterdayDate = new Date(now)
  yesterdayDate.setDate(now.getDate() - 1)
  const yesterday = hours[dayKeyOf(yesterdayDate)]

  // 1. Encore ouvert depuis hier soir ?
  if (!yesterday.closed && toMin(yesterday.close) <= toMin(yesterday.open) && nowMin < toMin(yesterday.close)) {
    return { open: true, closesAt: yesterday.close }
  }

  // 2. Aujourd'hui
  if (!today.closed) {
    const o = toMin(today.open)
    const c = toMin(today.close)
    const overnight = c <= o
    if (overnight ? nowMin >= o : nowMin >= o && nowMin < c) return { open: true, closesAt: today.close }
    if (nowMin < o) return { open: false, opensAt: today.open, opensDay: null }
  }

  // 3. Prochain jour d'ouverture
  for (let i = 1; i <= 7; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    const key = dayKeyOf(d)
    if (!hours[key].closed) return { open: false, opensAt: hours[key].open, opensDay: key }
  }
  return { open: false }
}

/** "23:00" → "23h" / "23h30" (fr) ou "23:00" (en) */
export function formatTime(t: string, lang: string) {
  if (lang.startsWith('fr')) {
    const [h, m] = t.split(':')
    return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`
  }
  return t
}
