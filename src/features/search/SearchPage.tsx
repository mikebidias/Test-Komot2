import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from '@/shared/icons/registry'
import { Button } from '@/components/ui/Button'
import { Page } from '@/components/layout/Page'
import { MOCK_ESTABLISHMENTS } from '@/mocks/data'
import { suggest, type Suggestion } from '@/lib/search'
import { useSearchStore } from '@/stores/searchStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useLocationStore } from '@/stores/locationStore'
import { toast } from '@/stores/toastStore'

const SUGGESTION_ICON: Record<Suggestion['type'], IconName> = {
  establishment: 'admin_establishment',
  neighborhood: 'gps_pin',
  category: 'category_all',
  dish: 'category_restaurant',
}

const POPULAR = ['Poulet DG', 'Afterwork', 'Terrasse', 'Brochettes', 'Poisson braisé']

export function SearchPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const city = usePrefsStore((s) => s.city)
  const { history, addHistory, removeHistory, clearHistory, setFilters } = useSearchStore()
  const { position, request } = useLocationStore()
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const cityList = useMemo(() => MOCK_ESTABLISHMENTS.filter((e) => e.city === city), [city])
  const suggestions = useMemo(() => suggest(cityList, q), [cityList, q])

  const go = (query: string) => {
    const v = query.trim()
    if (v) addHistory(v)
    navigate(v ? `/results?q=${encodeURIComponent(v)}` : '/results')
  }

  const pick = (s: Suggestion) => {
    if (s.type === 'establishment' && s.estId) {
      addHistory(s.label)
      navigate(`/establishment/${s.estId}`)
    } else if (s.type === 'category' && s.category) navigate(`/results?category=${s.category}`)
    else go(s.label)
  }

  const nearMe = async () => {
    const p = position ?? (await request())
    if (!p) {
      toast(t('home.locationOff'), { tone: 'error' })
      return
    }
    setFilters({ maxDistanceKm: 5 })
    navigate('/results?sort=distance')
  }

  return (
    <Page className="max-w-[720px]">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          go(q)
        }}
        role="search"
        className="flex items-center gap-2"
      >
        <button type="button" onClick={() => navigate(-1)} aria-label={t('common.back')} className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 md:hidden">
          <Icon name="action_back" size={24} />
        </button>
        <div className="flex items-center gap-2 h-12 flex-1 rounded-full px-4" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
          <Icon name="nav_search" size={20} color="var(--text-tertiary)" />
          <input
            ref={inputRef}
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.placeholder')}
            className="flex-1 bg-transparent outline-none min-w-0"
            style={{ color: 'var(--text-primary)' }}
          />
          {q && (
            <button
              type="button"
              aria-label={t('search.clear')}
              onClick={() => {
                setQ('')
                inputRef.current?.focus()
              }}
              style={{ color: 'var(--text-tertiary)' }}
            >
              <Icon name="action_close" size={18} />
            </button>
          )}
        </div>
      </form>

      <Button variant="secondary" iconLeft="gps_recenter" onClick={nearMe}>
        {t('search.nearMe')}
      </Button>

      {q.trim().length >= 2 ? (
        <section aria-label={t('search.suggestions')} className="flex flex-col">
          {suggestions.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
              {t('search.noSuggestion', { q })}
            </p>
          ) : (
            suggestions.map((s) => (
              <button
                key={`${s.type}-${s.label}-${s.estId ?? ''}`}
                type="button"
                onClick={() => pick(s)}
                className="flex items-center gap-3 py-3 text-left"
                style={{ borderBottom: '1px solid var(--border-default)' }}
              >
                <Icon name={SUGGESTION_ICON[s.type]} size={20} color="var(--text-tertiary)" />
                <span className="flex-1 min-w-0">
                  <span className="block font-medium truncate">{s.type === 'category' ? t(`categories.${s.label}`) : s.label}</span>
                  <span className="block text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {t(`search.type.${s.type}`)}
                    {s.sub ? ` · ${s.sub}` : ''}
                  </span>
                </span>
              </button>
            ))
          )}
        </section>
      ) : (
        <>
          {history.length > 0 && (
            <section className="flex flex-col gap-1" aria-label={t('search.recent')}>
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-lg">{t('search.recent')}</h2>
                <button type="button" onClick={clearHistory} className="text-sm" style={{ color: 'var(--accent-primary)' }}>
                  {t('search.clearAll')}
                </button>
              </div>
              {history.map((h) => (
                <div key={h} className="flex items-center" style={{ borderBottom: '1px solid var(--border-default)' }}>
                  <button type="button" onClick={() => go(h)} className="flex-1 flex items-center gap-3 py-3 text-left">
                    <Icon name="system_clock" size={18} color="var(--text-tertiary)" />
                    {h}
                  </button>
                  <button type="button" onClick={() => removeHistory(h)} aria-label={t('search.removeItem', { q: h })} className="w-9 h-9 flex items-center justify-center" style={{ color: 'var(--text-tertiary)' }}>
                    <Icon name="action_close" size={16} />
                  </button>
                </div>
              ))}
            </section>
          )}
          <section className="flex flex-col gap-3" aria-label={t('search.popular')}>
            <h2 className="font-display font-semibold text-lg">{t('search.popular')}</h2>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((p) => (
                <button key={p} type="button" className="chip h-10 px-4" onClick={() => go(p)}>
                  {p}
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </Page>
  )
}
