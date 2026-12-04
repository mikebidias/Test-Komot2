export const priceLabel = (p: number) => '₣'.repeat(p)

/** 5000 → "5 000 ₣" */
export const formatFcfa = (n: number) => `${n.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} ₣`

export function relativeDate(iso: string, lang: string) {
  const diff = new Date(iso).getTime() - Date.now()
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' })
  const mins = Math.round(diff / 60000)
  if (Math.abs(mins) < 60) return rtf.format(mins, 'minute')
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 24) return rtf.format(hours, 'hour')
  const days = Math.round(hours / 24)
  if (Math.abs(days) < 30) return rtf.format(days, 'day')
  const months = Math.round(days / 30)
  if (Math.abs(months) < 12) return rtf.format(months, 'month')
  return rtf.format(Math.round(months / 12), 'year')
}

export const memberSince = (iso: string, lang: string) =>
  new Date(iso).toLocaleDateString(lang, { month: 'long', year: 'numeric' })

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
