import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from '@/shared/icons/registry'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Page, SectionHeader } from '@/components/layout/Page'
import { EstablishmentCard } from '@/components/establishment/EstablishmentCard'
import { MOCK_ESTABLISHMENTS } from '@/mocks/data'
import { useAuthStore } from '@/stores/authStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useLocationStore } from '@/stores/locationStore'
import { toast } from '@/stores/toastStore'
import { useLoading } from '@/hooks/useLoading'
import type { Category } from '@/types'

const CATEGORY_ICON: Record<Category, IconName> = {
  restaurant: 'category_restaurant',
  snack: 'category_snack',
  club: 'category_club',
}

export function HomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const city = usePrefsStore((s) => s.city)
  const interests = usePrefsStore((s) => s.interests)
  const { position, status, request } = useLocationStore()
  const loading = useLoading(450, city)

  const inCity = useMemo(() => MOCK_ESTABLISHMENTS.filter((e) => e.city === city), [city])
  const trending = useMemo(
    () => [...inCity].sort((a, b) => b.rating * Math.log(b.reviewCount + 1) - a.rating * Math.log(a.reviewCount + 1)).slice(0, 8),
    [inCity]
  )
  // Les catégories choisies à l'onboarding passent en premier
  const categories = useMemo(() => {
    const all: Category[] = ['restaurant', 'snack', 'club']
    return [...all].sort((a, b) => Number(interests.includes(b)) - Number(interests.includes(a)))
  }, [interests])

  const hour = new Date().getHours()
  const greetKey = hour < 12 ? 'home.morning' : hour < 18 ? 'home.afternoon' : 'home.evening'
  const firstName = user?.name.split(' ')[0]

  const nearMe = async () => {
    if (position) {
      navigate('/results?sort=distance')
      return
    }
    const p = await request()
    if (p) {
      toast(t('home.locationOn'))
      navigate('/results?sort=distance')
    } else toast(t('home.locationOff'), { tone: 'error' })
  }

  return (
    <Page>
      <header className="flex flex-col gap-1">
        <h1 className="font-display font-bold text-3xl md:text-4xl">
          {firstName ? t('home.greetingName', { greeting: t(greetKey), name: firstName }) : t(greetKey)}
        </h1>
        <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
          {t('home.tagline')}
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <button
          type="button"
          onClick={() => navigate('/search')}
          className="md:hidden h-12 rounded-full px-4 flex items-center gap-2 text-left"
          style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
        >
          <Icon name="nav_search" size={20} />
          {t('search.placeholder')}
        </button>
        <Button variant="secondary" iconLeft="gps_recenter" onClick={nearMe} loading={status === 'locating'} className="md:w-auto">
          {position ? t('home.nearMe') : t('home.useMyPosition')}
        </Button>
      </div>

      <section className="flex flex-col gap-3" aria-label={t('home.categories')}>
        <SectionHeader title={t('home.categories')} />
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          {categories.map((c) => (
            <Chip key={c} icon={CATEGORY_ICON[c]} className="h-11 px-4" onClick={() => navigate(`/results?category=${c}`)}>
              {t(`categories.${c}`)}
            </Chip>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeader
          title={t('home.trending', { city: t(`cities.${city}`) })}
          icon={<Icon name="status_trending" size={22} color="var(--accent-secondary)" />}
          action={
            <button type="button" onClick={() => navigate('/results?sort=rating')} className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>
              {t('common.seeAll')} →
            </button>
          }
        />
        <div className="flex gap-4 overflow-x-auto snap-x no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {loading
            ? Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="w-[280px] shrink-0 lg:w-auto">
                  <CardSkeleton />
                </div>
              ))
            : trending.map((e) => <EstablishmentCard key={e.id} est={e} variant="horizontal" />)}
        </div>
      </section>

      {categories.map((c) => {
        const list = inCity.filter((e) => e.category === c).sort((a, b) => b.rating - a.rating).slice(0, 4)
        if (!loading && list.length === 0) return null
        return (
          <section key={c} className="flex flex-col gap-4">
            <SectionHeader
              title={t(`home.section.${c}`)}
              icon={<Icon name={CATEGORY_ICON[c]} size={22} color="var(--accent-primary)" />}
              action={
                <button type="button" onClick={() => navigate(`/results?category=${c}&sort=rating`)} className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>
                  {t('common.seeAll')} →
                </button>
              }
            />
            <div className="grid gap-3 md:grid-cols-2">
              {loading ? Array.from({ length: 2 }, (_, i) => <CardSkeleton key={i} variant="compact" />) : list.map((e) => <EstablishmentCard key={e.id} est={e} variant="compact" />)}
            </div>
          </section>
        )
      })}
    </Page>
  )
}
