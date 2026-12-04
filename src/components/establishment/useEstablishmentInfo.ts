import { useTranslation } from 'react-i18next'
import type { Establishment } from '@/types'
import { getOpenStatus, formatTime } from '@/lib/hours'
import { formatDistance, haversineKm } from '@/lib/geo'
import { useLocationStore } from '@/stores/locationStore'
import { usePrefsStore } from '@/stores/prefsStore'

/** Infos dérivées d'un établissement : statut d'ouverture en temps réel, distance, libellés. */
export function useEstablishmentInfo(est: Establishment) {
  const { t, i18n } = useTranslation()
  const position = useLocationStore((s) => s.position)
  const unit = usePrefsStore((s) => s.distanceUnit)
  const status = getOpenStatus(est.hours)
  const km = position ? haversineKm(position, est) : null
  const lang = i18n.language

  let statusText = t('status.closed')
  if (status.open && status.closesAt) statusText = t('status.openUntil', { time: formatTime(status.closesAt, lang) })
  else if (status.opensAt) {
    const time = formatTime(status.opensAt, lang)
    statusText = status.opensDay ? t('status.opensDayAt', { day: t(`days.${status.opensDay}`), time }) : t('status.opensAt', { time })
  }

  return {
    open: status.open,
    statusText,
    km,
    distanceText: km != null ? formatDistance(km, unit, lang) : null,
    popular: est.rating >= 4.6 && est.reviewCount >= 100,
  }
}
