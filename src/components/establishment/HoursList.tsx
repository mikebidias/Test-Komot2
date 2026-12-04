import { useTranslation } from 'react-i18next'
import type { Hours } from '@/types'
import { DAY_KEYS_MON_FIRST, dayKeyOf, formatTime } from '@/lib/hours'

/** Horaires jour par jour ; le jour actuel est en gras. */
export function HoursList({ hours }: { hours: Hours }) {
  const { t, i18n } = useTranslation()
  const today = dayKeyOf(new Date())
  return (
    <dl className="flex flex-col text-sm">
      {DAY_KEYS_MON_FIRST.map((d) => {
        const h = hours[d]
        const isToday = d === today
        return (
          <div
            key={d}
            className="flex justify-between py-1.5"
            style={{ fontWeight: isToday ? 700 : 400, color: isToday ? 'var(--text-primary)' : 'var(--text-secondary)' }}
          >
            <dt>{t(`days.${d}`)}</dt>
            <dd>{h.closed ? t('status.closed') : `${formatTime(h.open, i18n.language)} – ${formatTime(h.close, i18n.language)}`}</dd>
          </div>
        )
      })}
    </dl>
  )
}
