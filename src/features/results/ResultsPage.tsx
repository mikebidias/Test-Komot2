import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Category } from '@/types'
import { Icon } from '@/shared/icons/registry'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Sheet } from '@/components/ui/Sheet'
import { EmptyState } from '@/components/ui/EmptyState'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Page } from '@/components/layout/Page'
import { EstablishmentCard } from '@/components/establishment/EstablishmentCard'
import { Photo } from '@/components/establishment/Photo'
import { useEstablishmentInfo } from '@/components/establishment/useEstablishmentInfo'
import { useStartRoute } from '@/components/establishment/RouteSheet'
import { ResultsMap } from '@/components/maps/ResultsMap'
import { MOCK_ESTABLISHMENTS, CITY_CENTER } from '@/mocks/data'
import { applyFilters, countActiveFilters, searchEstablishments, sortEstablishments, type SortKey } from '@/lib/search'
import { whatsappUrl } from '@/lib/links'
import { priceLabel } from '@/lib/format'
import { useSearchStore } from '@/stores/searchStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useLocationStore } from '@/stores/locationStore'
import { useLoading } from '@/hooks/useLoading'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import type { Establishment } from '@/types'
import { FilterPanel } from './FilterPanel'

const PAGE_SIZE = 12
const SORTS: SortKey[] = ['relevance', 'distance', 'rating', 'price']

function MapCard({ est, onClose }: { est: Establishment; onClose: () => void }) {
  const { t } = useTranslation()
  const info = useEstablishmentInfo(est)
  const startRoute = useStartRoute()
  return (
    <div className="card p-3 flex flex-col gap-3 anim-pop">
      <div className="flex gap-3">
        <Photo seed={est.photos[0]} alt={est.name} w={200} h={200} className="w-20 h-20 rounded-md object-cover shrink-0" />
        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
          <Link to={`/establishment/${est.id}`} className="font-display font-semibold truncate">
            {est.name}
          </Link>
          <div className="text-sm flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Icon name="action_star" size={14} variant="filled" color="var(--accent-primary)" />
            {est.rating.toFixed(1)} · {priceLabel(est.priceRange)}
          </div>
          <div className="text-sm truncate" style={{ color: 'var(--text-secondary)' }}>
            {est.neighborhood}
            {info.distanceText ? ` · ${info.distanceText}` : ''}
          </div>
          <div className="text-sm truncate" style={{ color: info.open ? 'var(--success)' : 'var(--error)' }}>
            {info.statusText}
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label={t('common.close')} className="self-start w-8 h-8 flex items-center justify-center" style={{ color: 'var(--text-tertiary)' }}>
          <Icon name="action_close" size={18} />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Link to={`/establishment/${est.id}`} className="btn-secondary h-10 text-sm">
          {t('common.view')}
        </Link>
        <a href={whatsappUrl(est.whatsapp, t('establishment.whatsappMessage', { name: est.name }))} target="_blank" rel="noopener noreferrer" className="btn-secondary h-10 text-sm">
          <Icon name="action_whatsapp" size={16} />
        </a>
        <Button size="sm" iconLeft="action_route" onClick={() => startRoute(est)}>
          {t('common.directions')}
        </Button>
      </div>
    </div>
  )
}

export function ResultsPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const city = usePrefsStore((s) => s.city)
  const { filters, setFilters, resetFilters } = useSearchStore()
  const { position, request } = useLocationStore()
  const isDesktop = useIsDesktop()

  const q = params.get('q') ?? ''
  const sort = (SORTS.includes(params.get('sort') as SortKey) ? params.get('sort') : 'relevance') as SortKey
  const view = params.get('view') === 'map' ? 'map' : 'list'
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [recenterKey, setRecenterKey] = useState(0)
  const loading = useLoading(350, `${q}|${city}`)

  // Un lien d'accueil peut préciser une catégorie : on l'applique aux filtres puis on nettoie l'URL
  useEffect(() => {
    const c = params.get('category') as Category | null
    if (c) {
      setFilters({ categories: [c] })
      const next = new URLSearchParams(params)
      next.delete('category')
      setParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const searched = searchEstablishments(MOCK_ESTABLISHMENTS.filter((e) => e.city === city), q)
    const filtered = applyFilters(searched, city, filters, position)
    return sortEstablishments(filtered, sort, position)
  }, [city, q, filters, position, sort])

  useEffect(() => setPage(1), [q, city, filters, sort])
  useEffect(() => {
    if (selectedId && !results.some((e) => e.id === selectedId)) setSelectedId(null)
  }, [results, selectedId])

  const active = countActiveFilters(filters)
  const shown = results.slice(0, page * PAGE_SIZE)
  const selected = results.find((e) => e.id === selectedId) ?? null
  const needsLocationForSort = sort === 'distance' && !position

  const title = q ? t('results.forQuery', { q }) : t('results.explore', { city: t(`cities.${city}`) })

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="w-44">
        <Select aria-label={t('results.sortBy')} value={sort} onChange={(e) => setParam('sort', e.target.value === 'relevance' ? null : e.target.value)} className="!h-11 text-sm">
          {SORTS.map((s) => (
            <option key={s} value={s}>
              {t(`results.sort.${s}`)}
            </option>
          ))}
        </Select>
      </div>
      {!isDesktop && (
        <Button variant="secondary" size="sm" iconLeft="action_filter" onClick={() => setFiltersOpen(true)} className="!h-11">
          {t('results.filters')}
          {active > 0 && (
            <span className="ml-1 min-w-5 h-5 px-1 rounded-full text-xs flex items-center justify-center" style={{ background: 'var(--gradient-komot)', color: '#1a1a1a' }}>
              {active}
            </span>
          )}
        </Button>
      )}
      <div className="ml-auto flex rounded-full p-1" style={{ backgroundColor: 'var(--bg-tertiary)' }} role="tablist" aria-label={t('results.view')}>
        {(['list', 'map'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setParam('view', v === 'list' ? null : v)}
            className="h-9 px-3 rounded-full flex items-center gap-1.5 text-sm font-medium"
            style={{
              background: view === v ? 'var(--gradient-komot)' : 'transparent',
              color: view === v ? '#1a1a1a' : 'var(--text-secondary)',
            }}
          >
            <Icon name={v === 'list' ? 'action_list' : 'action_map'} size={16} />
            <span className="hidden sm:inline">{t(`results.view_${v}`)}</span>
          </button>
        ))}
      </div>
    </div>
  )

  const list = loading ? (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  ) : results.length === 0 ? (
    <EmptyState
      icon="nav_search"
      title={t('results.emptyTitle')}
      description={t('results.emptyBody')}
      action={
        active > 0 || q ? (
          <Button
            variant="secondary"
            onClick={() => {
              resetFilters()
              setParam('q', null)
            }}
          >
            {t('filters.reset')}
          </Button>
        ) : undefined
      }
    />
  ) : (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((e) => (
          <EstablishmentCard key={e.id} est={e} />
        ))}
      </div>
      {shown.length < results.length ? (
        <Button variant="secondary" className="self-center" onClick={() => setPage((p) => p + 1)}>
          {t('results.loadMore')}
        </Button>
      ) : (
        results.length > PAGE_SIZE && (
          <p className="text-center text-sm" style={{ color: 'var(--text-tertiary)' }}>
            {t('results.seenAll')}
          </p>
        )
      )}
    </>
  )

  const map = (
    <div className="relative rounded-lg overflow-hidden h-[62dvh] md:h-[calc(100dvh-15rem)] min-h-[380px]" style={{ border: '1px solid var(--border-default)' }}>
      <ResultsMap establishments={results} selectedId={selectedId} onSelect={setSelectedId} position={position} center={CITY_CENTER[city]} recenterKey={recenterKey} />
      <button
        type="button"
        onClick={async () => {
          if (!position) await request()
          setRecenterKey((k) => k + 1)
        }}
        aria-label={t('results.recenter')}
        className="absolute top-3 right-3 z-[500] w-11 h-11 rounded-full flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--elevation-3)' }}
      >
        <Icon name="gps_recenter" size={22} color="var(--accent-primary)" />
      </button>
      {selected && (
        <div className="absolute left-3 right-3 bottom-3 z-[500] md:left-auto md:w-[380px]">
          <MapCard est={selected} onClose={() => setSelectedId(null)} />
        </div>
      )}
      {results.length === 0 && !loading && (
        <div className="absolute inset-0 z-[400] flex items-center justify-center" style={{ backgroundColor: 'var(--bg-overlay)' }}>
          <EmptyState icon="nav_search" title={t('results.emptyTitle')} />
        </div>
      )}
    </div>
  )

  return (
    <Page className="gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl">{title}</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }} aria-live="polite">
          {loading ? t('common.loading') : t('results.count', { count: results.length })}
        </p>
      </header>

      {needsLocationForSort && (
        <div className="rounded-md p-3 flex items-center gap-3 text-sm" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
          <Icon name="gps_pin" size={20} color="var(--accent-primary)" />
          <span className="flex-1">{t('results.needLocation')}</span>
          <Button size="sm" variant="secondary" onClick={() => request()}>
            {t('home.useMyPosition')}
          </Button>
        </div>
      )}

      <div className={isDesktop ? 'grid grid-cols-[320px_1fr] gap-8 items-start' : ''}>
        {isDesktop && (
          <aside className="card p-5 sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto" aria-label={t('results.filters')}>
            <FilterPanel />
          </aside>
        )}
        <div className="flex flex-col gap-5 min-w-0">
          {toolbar}
          {view === 'map' ? map : list}
        </div>
      </div>

      <Sheet
        open={filtersOpen && !isDesktop}
        onClose={() => setFiltersOpen(false)}
        title={t('results.filters')}
        maxWidth={560}
        footer={
          <Button size="lg" className="w-full" onClick={() => setFiltersOpen(false)}>
            {t('results.showCount', { count: results.length })}
          </Button>
        }
      >
        <FilterPanel />
      </Sheet>
    </Page>
  )
}
