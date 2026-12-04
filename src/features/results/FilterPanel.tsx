import { useTranslation } from 'react-i18next'
import type { Ambiance, Category, City } from '@/types'
import { NEIGHBORHOODS } from '@/mocks/data'
import { Chip } from '@/components/ui/Chip'
import { Button } from '@/components/ui/Button'
import { Switch } from '@/components/ui/Switch'
import { Slider } from '@/components/ui/Slider'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import type { IconName } from '@/shared/icons/registry'
import { formatDistance } from '@/lib/geo'
import { countActiveFilters } from '@/lib/search'
import { useSearchStore } from '@/stores/searchStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useLocationStore } from '@/stores/locationStore'
import { toast } from '@/stores/toastStore'

const CATEGORIES: { id: Category; icon: IconName }[] = [
  { id: 'restaurant', icon: 'category_restaurant' },
  { id: 'snack', icon: 'category_snack' },
  { id: 'club', icon: 'category_club' },
]
const AMBIANCES: Ambiance[] = ['ac', 'terrace', 'live', 'dj']

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2 py-4" style={{ borderTop: '1px solid var(--border-default)' }}>
      <h3 className="font-display font-semibold">{title}</h3>
      {children}
    </section>
  )
}

/** Panneau de filtres : appliqués immédiatement. ET entre groupes, OU à l'intérieur d'un groupe. */
export function FilterPanel() {
  const { t, i18n } = useTranslation()
  const { filters, setFilters, resetFilters } = useSearchStore()
  const city = usePrefsStore((s) => s.city)
  const setPref = usePrefsStore((s) => s.setPref)
  const unit = usePrefsStore((s) => s.distanceUnit)
  const { position, request } = useLocationStore()
  const active = countActiveFilters(filters)

  const enableDistance = async () => {
    const p = position ?? (await request())
    if (p) setFilters({ maxDistanceKm: 5 })
    else toast(t('home.locationOff'), { tone: 'error' })
  }

  return (
    <div className="flex flex-col">
      <div className="pb-4">
        <SegmentedControl<City>
          label={t('pro.city')}
          value={city}
          onChange={(c) => {
            setPref('city', c)
            setFilters({ neighborhoods: [] })
          }}
          options={[
            { value: 'douala', label: t('cities.douala') },
            { value: 'yaounde', label: t('cities.yaounde') },
          ]}
        />
      </div>

      <Group title={t('filters.neighborhood')}>
        <div className="flex flex-wrap gap-2">
          {NEIGHBORHOODS[city].map((n) => (
            <Chip key={n} active={filters.neighborhoods.includes(n)} onClick={() => setFilters({ neighborhoods: toggle(filters.neighborhoods, n) })}>
              {n}
            </Chip>
          ))}
        </div>
      </Group>

      <Group title={t('pro.category')}>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Chip key={c.id} icon={c.icon} active={filters.categories.includes(c.id)} onClick={() => setFilters({ categories: toggle(filters.categories, c.id) })}>
              {t(`categories.${c.id}`)}
            </Chip>
          ))}
        </div>
      </Group>

      <Group title={t('filters.minRating')}>
        <Slider label={t('filters.minRating')} value={filters.minRating} min={0} max={5} step={0.5} onChange={(v) => setFilters({ minRating: v })} />
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {filters.minRating === 0 ? t('filters.anyRating') : `${filters.minRating.toFixed(1)}+ ★`}
        </span>
      </Group>

      <Group title={t('pro.priceRange')}>
        <SegmentedControl<1 | 2 | 3>
          value={filters.price}
          onChange={(p) => setFilters({ price: filters.price === p ? null : p })}
          options={[
            { value: 1, label: '₣' },
            { value: 2, label: '₣₣' },
            { value: 3, label: '₣₣₣' },
          ]}
        />
      </Group>

      <Group title={t('filters.openNow')}>
        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t('filters.openNowHint')}
          </span>
          <Switch checked={filters.openNow} onChange={(v) => setFilters({ openNow: v })} label={t('filters.openNow')} />
        </div>
      </Group>

      <Group title={t('filters.ambiance')}>
        <div className="flex flex-wrap gap-2">
          {AMBIANCES.map((a) => (
            <Chip key={a} active={filters.ambiance.includes(a)} onClick={() => setFilters({ ambiance: toggle(filters.ambiance, a) })}>
              {t(`ambiance.${a}`)}
            </Chip>
          ))}
        </div>
      </Group>

      <Group title={t('filters.distance')}>
        {filters.maxDistanceKm == null ? (
          <Button variant="secondary" size="sm" iconLeft="gps_recenter" onClick={enableDistance} className="self-start">
            {position ? t('filters.limitDistance') : t('home.useMyPosition')}
          </Button>
        ) : (
          <>
            <Slider label={t('filters.distance')} value={filters.maxDistanceKm} min={1} max={50} onChange={(v) => setFilters({ maxDistanceKm: v })} />
            <div className="flex items-center justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
              <span>
                {t('filters.within', { d: formatDistance(filters.maxDistanceKm, unit, i18n.language) })}
              </span>
              <button type="button" onClick={() => setFilters({ maxDistanceKm: null })} style={{ color: 'var(--accent-primary)' }}>
                {t('filters.removeLimit')}
              </button>
            </div>
          </>
        )}
      </Group>

      {active > 0 && (
        <Button variant="ghost" onClick={resetFilters} className="self-start" iconLeft="action_close">
          {t('filters.reset')} ({active})
        </Button>
      )}
    </div>
  )
}
