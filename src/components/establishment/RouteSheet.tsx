import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import type { Establishment } from '@/types'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'
import { Icon, type IconName } from '@/shared/icons/registry'
import { formatDistance, formatMinutes, haversineKm, travelMinutes, type TransportMode } from '@/lib/geo'
import { routeUrl } from '@/lib/links'
import { useLocationStore } from '@/stores/locationStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useRouteSheetStore } from '@/stores/routeSheetStore'

type Provider = 'google' | 'osm' | 'komot'

const TRANSPORTS: { id: TransportMode; icon: IconName }[] = [
  { id: 'car', icon: 'transport_car' },
  { id: 'walk', icon: 'transport_walk' },
  { id: 'moto', icon: 'transport_moto' },
  { id: 'taxi', icon: 'transport_taxi' },
]

function launch(est: Establishment, provider: Provider, mode: TransportMode, navigate: (to: string) => void) {
  if (provider === 'komot') {
    navigate(`/establishment/${est.id}/map`)
    return
  }
  const from = useLocationStore.getState().position
  window.open(routeUrl(provider, est, mode, from), '_blank', 'noopener,noreferrer')
}

/** Lance un itinéraire : directement si l'utilisateur a choisi un fournisseur par défaut, sinon via la fenêtre de choix. */
export function useStartRoute() {
  const navigate = useNavigate()
  const open = useRouteSheetStore((s) => s.open)
  return (est: Establishment) => {
    const { mapProvider, transport } = usePrefsStore.getState()
    if (mapProvider === 'ask') open(est)
    else launch(est, mapProvider, transport, navigate)
  }
}

/** Fenêtre de choix de l'application de navigation et du mode de transport (montée une seule fois dans l'app). */
export function RouteSheet() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { est, close } = useRouteSheetStore()
  const prefTransport = usePrefsStore((s) => s.transport)
  const position = useLocationStore((s) => s.position)
  const unit = usePrefsStore((s) => s.distanceUnit)
  const [provider, setProvider] = useState<Provider>('google')
  const [mode, setMode] = useState<TransportMode | null>(null)
  const current = mode ?? prefTransport
  const km = est && position ? haversineKm(position, est) : null

  const providers: { id: Provider; label: string; sub: string }[] = [
    { id: 'google', label: 'Google Maps', sub: t('route.googleSub') },
    { id: 'osm', label: 'OpenStreetMap', sub: t('route.osmSub') },
    { id: 'komot', label: t('route.komot'), sub: t('route.komotSub') },
  ]

  return (
    <Sheet
      open={!!est}
      onClose={() => {
        close()
        setMode(null)
      }}
      title={t('route.title')}
      maxWidth={480}
      footer={
        <div className="flex flex-col gap-2">
          <Button
            size="lg"
            iconLeft="action_route"
            onClick={() => {
              if (est) launch(est, provider, current, navigate)
              close()
              setMode(null)
            }}
          >
            {t('route.open')}
          </Button>
        </div>
      }
    >
      {est && (
        <div className="flex flex-col gap-5">
          <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t('route.to')} <strong style={{ color: 'var(--text-primary)' }}>{est.name}</strong>
            {km != null && ` · ${formatDistance(km, unit, i18n.language)}`}
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="font-display font-semibold mb-2">{t('route.chooseApp')}</legend>
            {providers.map((p) => (
              <label
                key={p.id}
                className="flex items-center gap-3 p-3 rounded-md cursor-pointer"
                style={{ backgroundColor: 'var(--bg-secondary)', border: `2px solid ${provider === p.id ? 'var(--accent-primary)' : 'var(--border-default)'}` }}
              >
                <input type="radio" name="provider" checked={provider === p.id} onChange={() => setProvider(p.id)} className="sr-only" />
                <Icon name={p.id === 'komot' ? 'action_map' : 'gps_pin'} size={24} color="var(--accent-primary)" />
                <span className="flex-1">
                  <span className="block font-medium">{p.label}</span>
                  <span className="block text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {p.sub}
                  </span>
                </span>
                {provider === p.id && <Icon name="action_check" size={20} color="var(--accent-primary)" />}
              </label>
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="font-display font-semibold mb-2">{t('route.transport')}</legend>
            <div className="grid grid-cols-2 gap-2">
              {TRANSPORTS.map((tr) => {
                const active = current === tr.id
                return (
                  <label
                    key={tr.id}
                    className="flex items-center gap-2 p-3 rounded-md cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-secondary)', border: `2px solid ${active ? 'var(--accent-primary)' : 'var(--border-default)'}` }}
                  >
                    <input type="radio" name="transport" checked={active} onChange={() => setMode(tr.id)} className="sr-only" />
                    <Icon name={tr.icon} size={22} />
                    <span className="flex-1 text-sm">
                      {t(`transport.${tr.id}`)}
                      {km != null && (
                        <span className="block text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          {formatMinutes(travelMinutes(km, tr.id))}
                        </span>
                      )}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        </div>
      )}
    </Sheet>
  )
}
