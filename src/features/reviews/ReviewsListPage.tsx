import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { RatingStars } from '@/components/ui/Rating'
import { Select } from '@/components/ui/Select'
import { Page } from '@/components/layout/Page'
import { ReviewCard } from '@/components/establishment/ReviewCard'
import { getEstablishment } from '@/mocks/data'
import { ratingDistribution, reviewsFor, sortReviews, useReviewsStore, type SortReviews } from '@/stores/reviewsStore'
import { requireAccount } from '@/stores/gateStore'
import { useAuthStore } from '@/stores/authStore'

const PAGE = 5
const SORTS: SortReviews[] = ['recent', 'helpful', 'best', 'worst']

export function ReviewsListPage() {
  const { id } = useParams()
  const est = id ? getEstablishment(id) : undefined
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const mine = useReviewsStore((s) => s.mine)
  const [sort, setSort] = useState<SortReviews>('recent')
  const [star, setStar] = useState<number | null>(null)
  const [page, setPage] = useState(1)

  const all = useMemo(() => (est ? sortReviews(reviewsFor(est.id, mine, user?.id), sort) : []), [est, mine, user?.id, sort])
  const filtered = star ? all.filter((r) => r.rating === star) : all
  const dist = est ? ratingDistribution(est.rating, est.reviewCount) : []

  if (!est)
    return (
      <Page>
        <EmptyState icon="nav_search" title={t('establishment.notFoundTitle')} action={<Button onClick={() => navigate('/results')}>{t('nav.explore')}</Button>} />
      </Page>
    )

  const write = () => {
    if (requireAccount('review')) navigate(`/establishment/${est.id}/review`)
  }

  const summary = (
    <section className="card p-5 flex flex-col gap-4" aria-label={t('reviews.summary')}>
      <div className="flex items-center gap-4">
        <div className="font-display font-bold text-5xl">{est.rating.toFixed(1)}</div>
        <div className="flex flex-col gap-1">
          <RatingStars value={est.rating} size={18} />
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {est.reviewCount} {t('common.reviews')}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        {[5, 4, 3, 2, 1].map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStar(star === s ? null : s)
              setPage(1)
            }}
            aria-pressed={star === s}
            className="flex items-center gap-2 text-sm"
          >
            <span className="w-6 flex items-center gap-0.5">
              {s}
              <Icon name="action_star" size={12} variant="filled" color="var(--accent-primary)" />
            </span>
            <span className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
              <span className="block h-full rounded-full" style={{ width: `${(dist[i] / est.reviewCount) * 100}%`, background: 'var(--gradient-komot)', opacity: star && star !== s ? 0.35 : 1 }} />
            </span>
            <span className="w-8 text-right" style={{ color: 'var(--text-tertiary)' }}>
              {dist[i]}
            </span>
          </button>
        ))}
      </div>
      <Button iconLeft="action_edit" onClick={write}>
        {t('reviews.write')}
      </Button>
    </section>
  )

  return (
    <Page className="gap-5">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigate(`/establishment/${est.id}`)} aria-label={t('common.back')} className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center">
          <Icon name="action_back" size={24} />
        </button>
        <div className="min-w-0">
          <h1 className="font-display font-bold text-2xl truncate">{t('reviews.titleFor')}</h1>
          <p className="text-sm truncate" style={{ color: 'var(--text-secondary)' }}>
            {est.name}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        <div className="lg:sticky lg:top-20">{summary}</div>
        <div className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-48">
              <Select aria-label={t('reviews.sortBy')} value={sort} onChange={(e) => setSort(e.target.value as SortReviews)} className="!h-11 text-sm">
                {SORTS.map((s) => (
                  <option key={s} value={s}>
                    {t(`reviews.sort.${s}`)}
                  </option>
                ))}
              </Select>
            </div>
            {star && (
              <Chip active onClick={() => setStar(null)} icon="action_close">
                {star} ★
              </Chip>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon="system_menu_book" title={t('reviews.emptyTitle')} description={t('reviews.emptyBody')} action={<Button onClick={write}>{t('reviews.write')}</Button>} />
          ) : (
            <>
              {filtered.slice(0, page * PAGE).map((r) => (
                <ReviewCard key={r.id} review={r} own={!!user && r.userId === user.id} onEdit={() => navigate(`/establishment/${est.id}/review`)} />
              ))}
              {filtered.length > page * PAGE && (
                <Button variant="secondary" className="self-center" onClick={() => setPage((p) => p + 1)}>
                  {t('results.loadMore')}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Page>
  )
}
