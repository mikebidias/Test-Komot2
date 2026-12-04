import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Page } from '@/components/layout/Page'
import { ReviewCard } from '@/components/establishment/ReviewCard'
import { getEstablishment } from '@/mocks/data'
import { useAuthStore } from '@/stores/authStore'
import { useReviewsStore } from '@/stores/reviewsStore'
import { toast } from '@/stores/toastStore'

/** "Mes avis" : les avis écrits par l'utilisateur, avec modification et suppression (annulable). */
export function MyReviewsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { mine, remove, restore } = useReviewsStore()
  const own = mine.filter((r) => r.userId === user?.id)

  if (!user)
    return (
      <Page>
        <EmptyState
          icon="system_menu_book"
          title={t('guest.myReviewsGate')}
          action={<Button onClick={() => navigate('/signup')}>{t('guest.createAccount')}</Button>}
        />
      </Page>
    )

  return (
    <Page className="max-w-[800px] gap-5">
      <h1 className="font-display font-bold text-3xl">{t('reviews.mine')}</h1>
      {own.length === 0 ? (
        <EmptyState icon="system_menu_book" title={t('reviews.noneTitle')} description={t('reviews.noneBody')} action={<Button onClick={() => navigate('/results')}>{t('nav.explore')}</Button>} />
      ) : (
        own.map((r) => {
          const est = getEstablishment(r.establishmentId)
          return (
            <div key={r.id} className="flex flex-col gap-2">
              {est && (
                <Link to={`/establishment/${est.id}`} className="font-display font-semibold">
                  {est.name}
                </Link>
              )}
              <ReviewCard
                review={r}
                own
                onEdit={() => navigate(`/establishment/${r.establishmentId}/review`)}
                onDelete={() => {
                  remove(r.id)
                  toast(t('reviews.deleted'), { actionLabel: t('favorites.undo'), onAction: () => restore(r) })
                }}
              />
            </div>
          )
        })
      )}
    </Page>
  )
}
