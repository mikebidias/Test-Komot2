import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Page } from '@/components/layout/Page'
import { DestinationMap } from '@/components/maps/DestinationMap'
import { ReportGpsSheet } from '@/components/establishment/ReportGpsSheet'
import { useStartRoute } from '@/components/establishment/RouteSheet'
import { getEstablishment } from '@/mocks/data'
import { formatDistance, formatMinutes, travelMinutes } from '@/lib/geo'
import { mapPointUrl } from '@/lib/links'
import { useLocationStore } from '@/stores/locationStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { toast } from '@/stores/toastStore'
import { useEstablishmentInfo } from '@/components/establishment/useEstablishmentInfo'
import type { Establishment } from '@/types'

/** Carte plein écran d'un établissement : destination, ma position, ligne à vol d'oiseau. */
export function EstablishmentMapPage() {
  const { id } = useParams()
  const est = id ? getEstablishment(id) : undefined
  const { t } = useTranslation()
  const navigate = useNavigate()
  if (!est)
    return (
      <Page>
        <EmptyState icon="nav_search" title={t('establishment.notFoundTitle')} action={<Button onClick={() => navigate('/results')}>{t('nav.explore')}</Button>} />
      </Page>
    )
  return <MapView est={est} />
}

function MapView({ est }: { est: Establishment }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const startRoute = useStartRoute()
  const { position, request } = useLocationStore()
  const unit = usePrefsStore((s) => s.distanceUnit)
  const info = useEstablishmentInfo(est)
  const [recenterKey, setRecenterKey] = useState(0)
  const [reporting, setReporting] = useState(false)
  const transport = usePrefsStore((s) => s.transport)

  const share = async () => {
    const url = mapPointUrl(est)
    if (navigator.share) {
      try {
        await navigator.share({ title: est.name, url })
      } catch {
        /* annulé */
      }
    } else {
      await navigator.clipboard?.writeText(url)
      toast(t('establishment.linkCopied'))
    }
  }

  const fab = 'w-11 h-11 rounded-full flex items-center justify-center'
  const fabStyle = { backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--elevation-3)' }

  return (
    <div className="flex-1 flex flex-col min-h-[480px] relative">
      <div className="absolute inset-0">
        <DestinationMap dest={est} from={position} recenterKey={recenterKey} />
      </div>

      <button type="button" onClick={() => navigate(-1)} aria-label={t('common.back')} className={`${fab} absolute top-3 left-3 z-[500]`} style={fabStyle}>
        <Icon name="action_back" size={22} />
      </button>

      <div className="absolute top-3 right-3 z-[500] flex flex-col gap-2">
        <button
          type="button"
          aria-label={t('results.recenter')}
          className={fab}
          style={fabStyle}
          onClick={async () => {
            if (!position) await request()
            setRecenterKey((k) => k + 1)
          }}
        >
          <Icon name="gps_recenter" size={22} color="var(--accent-primary)" />
        </button>
        <button type="button" aria-label={t('establishment.share')} className={fab} style={fabStyle} onClick={share}>
          <Icon name="action_share" size={20} />
        </button>
        <button type="button" aria-label={t('establishment.reportPosition')} className={fab} style={fabStyle} onClick={() => setReporting(true)}>
          <Icon name="action_flag" size={20} color="var(--error)" />
        </button>
      </div>

      <div className="absolute left-3 right-3 bottom-3 md:right-auto md:w-[380px] z-[500] card p-4 flex flex-col gap-2 anim-pop">
        <h1 className="font-display font-semibold text-lg">{est.name}</h1>
        <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <Icon name="gps_pin" size={16} />
          {est.address}
        </div>
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-tertiary)' }}>
          <Icon name="gps_coordinates" size={14} />
          {est.lat.toFixed(5)}, {est.lng.toFixed(5)}
        </div>
        {info.km != null ? (
          <div className="flex items-center gap-2 text-sm font-medium">
            <Icon name="gps_distance" size={16} color="var(--accent-primary)" />
            {formatDistance(info.km, unit, i18n.language)} · {formatMinutes(travelMinutes(info.km, transport))}
          </div>
        ) : (
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            {t('establishment.enableLocation')}
          </p>
        )}
        <Button iconLeft="action_route" onClick={() => startRoute(est)} className="mt-1">
          {t('common.directions')}
        </Button>
      </div>
      <ReportGpsSheet est={est} open={reporting} onClose={() => setReporting(false)} />
    </div>
  )
}
