import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { RatingStars } from '@/components/ui/Rating'
import { Page, SectionHeader } from '@/components/layout/Page'
import { FavoriteButton } from '@/components/establishment/FavoriteButton'
import { HoursList } from '@/components/establishment/HoursList'
import { Photo } from '@/components/establishment/Photo'
import { PhotoGallery, PhotoViewer } from '@/components/establishment/PhotoGallery'
import { ReviewCard } from '@/components/establishment/ReviewCard'
import { ReportGpsSheet } from '@/components/establishment/ReportGpsSheet'
import { useStartRoute } from '@/components/establishment/RouteSheet'
import { useEstablishmentInfo } from '@/components/establishment/useEstablishmentInfo'
import { DestinationMap } from '@/components/maps/DestinationMap'
import { getEstablishment } from '@/mocks/data'
import { formatDistance, formatMinutes, travelMinutes } from '@/lib/geo'
import { formatFcfa, priceLabel } from '@/lib/format'
import { telUrl, whatsappUrl } from '@/lib/links'
import { requireAccount } from '@/stores/gateStore'
import { reviewsFor, sortReviews, useReviewsStore } from '@/stores/reviewsStore'
import { useAuthStore } from '@/stores/authStore'
import { useLocationStore } from '@/stores/locationStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { toast } from '@/stores/toastStore'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import type { Establishment } from '@/types'

function ActionButtons({ est, stacked }: { est: Establishment; stacked?: boolean }) {
  const { t } = useTranslation()
  const startRoute = useStartRoute()
  return (
    <div className={stacked ? 'flex flex-col gap-2' : 'grid grid-cols-3 gap-2'}>
      <a href={telUrl(est.phone)} className="btn-secondary h-12 text-sm" aria-label={`${t('common.call')} ${est.name}`}>
        <Icon name="action_call" size={18} />
        {t('common.call')}
      </a>
      <a
        href={whatsappUrl(est.whatsapp, t('establishment.whatsappMessage', { name: est.name }))}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-secondary h-12 text-sm"
      >
        <Icon name="action_whatsapp" size={18} />
        {t('common.whatsapp')}
      </a>
      <Button iconLeft="action_route" onClick={() => startRoute(est)} className={stacked ? '' : '!px-3 text-sm'}>
        {t('common.directions')}
      </Button>
    </div>
  )
}

function LocationCard({ est, onReport }: { est: Establishment; onReport: () => void }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const position = useLocationStore((s) => s.position)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${est.lat.toFixed(6)}, ${est.lng.toFixed(6)}`)
      toast(t('establishment.coordsCopied'))
    } catch {
      toast(t('establishment.copyFailed'), { tone: 'error' })
    }
  }
  return (
    <section className="card p-4 flex flex-col gap-3" aria-label={t('establishment.location')}>
      <h2 className="font-display font-semibold flex items-center gap-2">
        <Icon name="gps_pin" size={20} color="var(--accent-primary)" />
        {t('establishment.location')}
      </h2>
      <div className="relative h-[200px] rounded-md overflow-hidden">
        <DestinationMap dest={est} from={position} interactive={false} />
        <button
          type="button"
          onClick={() => navigate(`/establishment/${est.id}/map`)}
          className="absolute inset-0 z-[500] flex items-end justify-end p-2"
          aria-label={t('establishment.viewMap')}
        >
          <span className="h-8 px-3 rounded-full flex items-center gap-1.5 text-xs font-medium" style={{ backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--elevation-2)' }}>
            <Icon name="action_expand" size={14} />
            {t('establishment.viewMap')}
          </span>
        </button>
      </div>
      <address className="not-italic text-sm" style={{ color: 'var(--text-secondary)' }}>
        {est.address}
        <br />
        {t(`cities.${est.city}`)}, Cameroun
      </address>
      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-tertiary)' }}>
        <Icon name="gps_coordinates" size={16} />
        {est.lat.toFixed(4)}, {est.lng.toFixed(4)}
        <button type="button" onClick={copy} className="ml-auto flex items-center gap-1" style={{ color: 'var(--accent-primary)' }}>
          <Icon name="action_copy" size={14} />
          {t('establishment.copyCoords')}
        </button>
      </div>
      <button type="button" onClick={onReport} className="text-xs text-left underline" style={{ color: 'var(--text-tertiary)' }}>
        {t('establishment.reportPosition')}
      </button>
    </section>
  )
}

export function EstablishmentPage() {
  const { id } = useParams()
  const est = id ? getEstablishment(id) : undefined
  if (!est) return <NotFound />
  return <Details est={est} />
}

function NotFound() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <Page>
      <EmptyState
        icon="nav_search"
        title={t('establishment.notFoundTitle')}
        description={t('establishment.notFoundBody')}
        action={<Button onClick={() => navigate('/results')}>{t('nav.explore')}</Button>}
      />
    </Page>
  )
}

function Details({ est }: { est: Establishment }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const isDesktop = useIsDesktop()
  const info = useEstablishmentInfo(est)
  const user = useAuthStore((s) => s.user)
  const request = useLocationStore((s) => s.request)
  const unit = usePrefsStore((s) => s.distanceUnit)
  const mine = useReviewsStore((s) => s.mine)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [reporting, setReporting] = useState(false)
  const [viewer, setViewer] = useState<number | null>(null)

  const previews = sortReviews(reviewsFor(est.id, mine, user?.id), 'recent').slice(0, 2)
  const km = info.km

  const writeReview = () => {
    if (requireAccount('review')) navigate(`/establishment/${est.id}/review`)
  }

  const share = async () => {
    const data = { title: est.name, text: t('establishment.shareText', { name: est.name }), url: window.location.href }
    if (navigator.share) {
      try {
        await navigator.share(data)
      } catch {
        /* annulé par l'utilisateur */
      }
    } else {
      await navigator.clipboard?.writeText(window.location.href)
      toast(t('establishment.linkCopied'))
    }
  }

  const locationCard = <LocationCard est={est} onReport={() => setReporting(true)} />

  return (
    <Page className="pb-28 lg:pb-8 gap-6">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => navigate(-1)} aria-label={t('common.back')} className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center">
          <Icon name="action_back" size={24} />
        </button>
        <button type="button" onClick={share} aria-label={t('establishment.share')} className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center">
          <Icon name="action_share" size={22} />
        </button>
      </div>

      <PhotoGallery seeds={est.photos} name={est.name}>
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap z-10 pointer-events-none">
          <Badge tone={info.open ? 'success' : 'error'} icon={info.open ? 'status_open' : 'status_closed'}>
            {info.open ? t('status.open') : t('status.closed')}
          </Badge>
          {est.verified && (
            <Badge tone="accent" icon="status_verified">
              {t('status.verified')}
            </Badge>
          )}
        </div>
        <div className="absolute top-3 right-3 z-10">
          <FavoriteButton estId={est.id} overlay />
        </div>
      </PhotoGallery>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="flex flex-col gap-8 min-w-0">
          <header className="flex flex-col gap-3">
            <h1 className="font-display font-bold text-3xl">{est.name}</h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <RatingStars value={est.rating} size={18} />
              <span className="font-semibold">{est.rating.toFixed(1)}</span>
              <Link to={`/establishment/${est.id}/reviews`} className="underline text-sm" style={{ color: 'var(--text-secondary)' }}>
                {est.reviewCount} {t('common.reviews')}
              </Link>
              <span style={{ color: 'var(--text-tertiary)' }}>·</span>
              <span className="font-medium">{priceLabel(est.priceRange)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <Icon name={`category_${est.category}`} size={16} />
              {t(`categories.${est.category}`)}
              <span>·</span>
              {est.neighborhood}, {t(`cities.${est.city}`)}
            </div>
            <div className="flex items-center gap-1.5 text-sm font-medium" style={{ color: info.open ? 'var(--success)' : 'var(--error)' }}>
              <Icon name="system_clock" size={16} />
              {info.statusText}
            </div>
          </header>

          <section className="card p-4 flex flex-col gap-2" aria-label={t('establishment.distance')}>
            {km != null ? (
              <>
                <div className="flex items-center gap-2 font-medium">
                  <Icon name="gps_distance" size={20} color="var(--accent-primary)" />
                  {t('establishment.distanceFromYou', { d: formatDistance(km, unit, i18n.language) })}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {(['car', 'walk', 'moto', 'taxi'] as const).map((m) => (
                    <span key={m} className="flex items-center gap-1.5">
                      <Icon name={`transport_${m}`} size={16} />
                      {formatMinutes(travelMinutes(km, m))}
                    </span>
                  ))}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                  {t('establishment.estimate')}
                </p>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Icon name="gps_pin" size={20} color="var(--accent-primary)" />
                <span className="flex-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {t('establishment.enableLocation')}
                </span>
                <Button size="sm" variant="secondary" onClick={() => request()}>
                  {t('home.useMyPosition')}
                </Button>
              </div>
            )}
          </section>

          {!isDesktop && locationCard}

          <section className="flex flex-col gap-3">
            <SectionHeader title={t('establishment.hours')} />
            <div className="card p-4">
              <HoursList hours={est.hours} />
            </div>
          </section>

          {est.menu.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader title={t('establishment.menu')} icon={<Icon name="system_menu_book" size={20} color="var(--accent-primary)" />} />
              <ul className="card divide-y">
                {est.menu.map((m, i) => (
                  <li key={m.name} className="flex justify-between gap-4 px-4 py-3 text-sm" style={{ borderTop: i ? '1px solid var(--border-default)' : 'none' }}>
                    <span>{m.name}</span>
                    <span className="font-semibold">{formatFcfa(m.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {est.ambiance.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader title={t('filters.ambiance')} />
              <div className="flex flex-wrap gap-2">
                {est.ambiance.map((a) => (
                  <span key={a} className="chip h-9">
                    {t(`ambiance.${a}`)}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="flex flex-col gap-3">
            <SectionHeader title={t('establishment.about')} />
            <p className={`text-sm leading-relaxed ${aboutOpen ? '' : 'line-clamp-3'}`} style={{ color: 'var(--text-secondary)' }}>
              {est.description}
            </p>
            <button type="button" onClick={() => setAboutOpen((o) => !o)} className="self-start text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>
              {aboutOpen ? t('establishment.readLess') : t('establishment.readMore')}
            </button>
          </section>

          <section className="flex flex-col gap-3">
            <SectionHeader title={t('establishment.photos')} />
            <div className="grid grid-cols-3 gap-2">
              {est.photos.map((s, i) => (
                <button key={s} type="button" onClick={() => setViewer(i)} className="aspect-square rounded-md overflow-hidden" aria-label={t('establishment.openPhoto', { n: i + 1 })}>
                  <Photo seed={s} alt="" w={300} h={300} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <SectionHeader
              title={`${t('nav.reviews')} (${est.reviewCount})`}
              action={
                <Link to={`/establishment/${est.id}/reviews`} className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>
                  {t('common.seeAll')} →
                </Link>
              }
            />
            <div className="flex flex-col gap-3">
              {previews.map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </div>
            <Button variant="secondary" iconLeft="action_edit" onClick={writeReview} className="self-start">
              {t('reviews.write')}
            </Button>
          </section>
        </div>

        {isDesktop && (
          <aside className="flex flex-col gap-4 sticky top-20">
            <div className="card p-4">
              <ActionButtons est={est} stacked />
            </div>
            {locationCard}
          </aside>
        )}
      </div>

      {!isDesktop && (
        <div
          className="fixed bottom-16 md:bottom-0 left-0 right-0 md:left-[72px] z-20 px-4 py-3"
          style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-default)' }}
        >
          <div className="max-w-[1200px] mx-auto">
            <ActionButtons est={est} />
          </div>
        </div>
      )}

      <ReportGpsSheet est={est} open={reporting} onClose={() => setReporting(false)} />
      {viewer != null && <PhotoViewer seeds={est.photos} start={viewer} name={est.name} onClose={() => setViewer(null)} />}
    </Page>
  )
}
