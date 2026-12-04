import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Badge } from '@/components/ui/Badge'
import { Page } from '@/components/layout/Page'
import { Switch } from '@/components/ui/Switch'
import { usePrefsStore, type MapProviderPref } from '@/stores/prefsStore'
import { useLocationStore } from '@/stores/locationStore'
import { toast } from '@/stores/toastStore'
import type { DistanceUnit, TransportMode } from '@/lib/geo'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display font-semibold text-lg">{title}</h2>
      {children}
    </section>
  )
}

function Radio<T extends string>({
  name,
  value,
  current,
  onChange,
  label,
  hint,
}: {
  name: string
  value: T
  current: T
  onChange: (v: T) => void
  label: string
  hint?: string
}) {
  const active = value === current
  return (
    <label className="flex items-center gap-3 p-3 rounded-md cursor-pointer" style={{ backgroundColor: 'var(--bg-secondary)', border: `2px solid ${active ? 'var(--accent-primary)' : 'var(--border-default)'}` }}>
      <input type="radio" name={name} checked={active} onChange={() => onChange(value)} className="sr-only" />
      <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ border: `2px solid ${active ? 'var(--accent-primary)' : 'var(--border-strong)'}` }}>
        {active && <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--gradient-komot)' }} />}
      </span>
      <span className="flex-1">
        <span className="block">{label}</span>
        {hint && (
          <span className="block text-xs" style={{ color: 'var(--text-tertiary)' }}>
            {hint}
          </span>
        )}
      </span>
    </label>
  )
}

export function MapPreferencesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { locationEnabled, mapProvider, distanceUnit, transport, proximityNotif, setPref, setLocationEnabled } = usePrefsStore()
  const { request, clear } = useLocationStore()

  const toggleLocation = async (v: boolean) => {
    if (!v) {
      setLocationEnabled(false)
      clear()
      return
    }
    const p = await request()
    setLocationEnabled(!!p)
    if (!p) toast(t('home.locationOff'), { tone: 'error' })
  }

  return (
    <Page className="max-w-[640px] gap-7">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigate('/profile')} aria-label={t('common.back')} className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center">
          <Icon name="action_back" size={24} />
        </button>
        <h1 className="font-display font-bold text-2xl">{t('mapPrefs.title')}</h1>
      </div>

      <Section title={t('mapPrefs.location')}>
        <div className="card p-4 flex items-center gap-3">
          <Icon name="gps_pin" size={22} color="var(--accent-primary)" />
          <span className="flex-1 text-sm">
            {t('mapPrefs.allowLocation')}
            <span className="block text-xs" style={{ color: 'var(--text-tertiary)' }}>
              {t('onboarding.locationPrivacy')}
            </span>
          </span>
          <Switch checked={locationEnabled} onChange={toggleLocation} label={t('mapPrefs.allowLocation')} />
        </div>
      </Section>

      <Section title={t('mapPrefs.provider')}>
        <div className="flex flex-col gap-2" role="radiogroup" aria-label={t('mapPrefs.provider')}>
          {(
            [
              ['ask', t('mapPrefs.ask'), t('mapPrefs.askHint')],
              ['google', 'Google Maps', t('route.googleSub')],
              ['osm', 'OpenStreetMap', t('route.osmSub')],
              ['komot', t('route.komot'), t('route.komotSub')],
            ] as [MapProviderPref, string, string][]
          ).map(([v, label, hint]) => (
            <Radio key={v} name="provider" value={v} current={mapProvider} onChange={(x) => setPref('mapProvider', x)} label={label} hint={hint} />
          ))}
        </div>
      </Section>

      <Section title={t('mapPrefs.units')}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t('mapPrefs.units')}>
          {(
            [
              ['km', t('mapPrefs.km')],
              ['mi', t('mapPrefs.mi')],
            ] as [DistanceUnit, string][]
          ).map(([v, label]) => (
            <Radio key={v} name="unit" value={v} current={distanceUnit} onChange={(x) => setPref('distanceUnit', x)} label={label} />
          ))}
        </div>
      </Section>

      <Section title={t('mapPrefs.transport')}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t('mapPrefs.transport')}>
          {(['car', 'walk', 'moto', 'taxi'] as TransportMode[]).map((m) => (
            <Radio key={m} name="transport" value={m} current={transport} onChange={(x) => setPref('transport', x)} label={t(`transport.${m}`)} />
          ))}
        </div>
      </Section>

      <Section title={t('mapPrefs.proximity')}>
        <div className="card p-4 flex items-center gap-3" style={{ opacity: 0.7 }}>
          <Icon name="action_notification" size={22} color="var(--text-secondary)" />
          <span className="flex-1 text-sm">
            {t('mapPrefs.proximityHint')} <Badge tone="neutral">{t('common.soon')}</Badge>
          </span>
          <Switch checked={proximityNotif} onChange={() => undefined} label={t('mapPrefs.proximity')} disabled />
        </div>
      </Section>
    </Page>
  )
}
