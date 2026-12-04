import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { MultiImageUpload } from '@/components/ui/MultiImageUpload'
import { RatingInput } from '@/components/ui/Rating'
import { Textarea } from '@/components/ui/Textarea'
import { Page } from '@/components/layout/Page'
import { Photo } from '@/components/establishment/Photo'
import { getEstablishment } from '@/mocks/data'
import { fileToThumbDataUrl } from '@/lib/images'
import { useAuthStore } from '@/stores/authStore'
import { useReviewsStore } from '@/stores/reviewsStore'
import { toast } from '@/stores/toastStore'

const MIN = 10
const MAX = 1000
const MAX_PHOTOS = 5

export function ReviewCreatePage() {
  const { id } = useParams()
  const est = id ? getEstablishment(id) : undefined
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { mine, drafts, submit, saveDraft, clearDraft } = useReviewsStore()
  const existing = est && user ? mine.find((r) => r.establishmentId === est.id && r.userId === user.id) : undefined

  const [rating, setRating] = useState(existing?.rating ?? drafts[id ?? '']?.rating ?? 0)
  const [text, setText] = useState(existing?.text ?? drafts[id ?? '']?.text ?? '')
  const [keptPhotos, setKeptPhotos] = useState<string[]>(existing?.photos ?? [])
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<{ rating?: string; text?: string }>({})
  const [busy, setBusy] = useState(false)

  // Brouillon enregistré automatiquement (utile si la connexion coupe ou si l'app est fermée)
  useEffect(() => {
    if (!est || existing) return
    if (rating || text) saveDraft(est.id, { rating, text })
  }, [est, existing, rating, text, saveDraft])

  if (!est)
    return (
      <Page>
        <EmptyState icon="nav_search" title={t('establishment.notFoundTitle')} action={<Button onClick={() => navigate('/results')}>{t('nav.explore')}</Button>} />
      </Page>
    )

  if (!user)
    return (
      <Page>
        <EmptyState
          icon="nav_profile"
          title={t('guest.reviewGate')}
          action={
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/signup')}>{t('guest.createAccount')}</Button>
              <Button variant="ghost" onClick={() => navigate(-1)}>
                {t('guest.later')}
              </Button>
            </div>
          }
        />
      </Page>
    )

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!rating) next.rating = t('validation.rating')
    const len = text.trim().length
    if (len < MIN || len > MAX) next.text = t('validation.reviewText', { min: MIN, max: MAX })
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    const thumbs = await Promise.all(files.map((f) => fileToThumbDataUrl(f).catch(() => null)))
    submit({
      establishmentId: est.id,
      userId: user.id,
      authorName: user.name,
      rating,
      text,
      photos: [...keptPhotos, ...thumbs.filter((x): x is string => !!x)],
    })
    clearDraft(est.id)
    setBusy(false)
    toast(t('reviews.thanks'))
    navigate(`/establishment/${est.id}/reviews`, { replace: true })
  }

  return (
    <Page className="max-w-[720px] gap-6">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigate(-1)} aria-label={t('common.back')} className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center">
          <Icon name="action_back" size={24} />
        </button>
        <h1 className="font-display font-bold text-2xl">{existing ? t('reviews.editTitle') : t('reviews.writeTitle')}</h1>
      </div>

      <Link to={`/establishment/${est.id}`} className="card flex items-center gap-3 p-3">
        <Photo seed={est.photos[0]} alt="" w={160} h={160} className="w-14 h-14 rounded-md object-cover" />
        <span className="min-w-0">
          <span className="block font-display font-semibold truncate">{est.name}</span>
          <span className="block text-sm" style={{ color: 'var(--text-secondary)' }}>
            {est.neighborhood}
          </span>
        </span>
      </Link>

      <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
        <div className="flex flex-col gap-2 items-center">
          <span className="font-display font-semibold">{t('reviews.yourRating')}</span>
          <RatingInput value={rating} onChange={(v) => { setRating(v); setErrors((e) => ({ ...e, rating: undefined })) }} label={t('reviews.yourRating')} />
          {errors.rating && (
            <span className="text-xs" style={{ color: 'var(--error)' }} role="alert">
              {errors.rating}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <Textarea
            label={t('reviews.yourReview')}
            placeholder={t('reviews.placeholder')}
            value={text}
            maxLength={MAX}
            onChange={(e) => { setText(e.target.value); setErrors((er) => ({ ...er, text: undefined })) }}
            error={errors.text}
            rows={6}
          />
          <span className="text-xs self-end" style={{ color: 'var(--text-tertiary)' }}>
            {text.length}/{MAX}
          </span>
        </div>

        {keptPhotos.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {keptPhotos.map((src, i) => (
              <div key={i} className="relative w-20 h-20 rounded-md overflow-hidden">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" aria-label={t('pro.remove')} onClick={() => setKeptPhotos((p) => p.filter((_, j) => j !== i))} className="absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff' }}>
                  <Icon name="action_close" size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        <MultiImageUpload files={files} onChange={setFiles} max={MAX_PHOTOS - keptPhotos.length} label={t('reviews.photosOptional', { max: MAX_PHOTOS })} />

        <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-tertiary)' }}>
          <Icon name="nav_profile" size={14} />
          {t('reviews.publishedAs', { name: user.name })}
        </p>
        <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-tertiary)' }}>
          <Icon name="system_clock" size={14} />
          {t('reviews.moderationNote')}
        </p>

        <Button type="submit" size="lg" loading={busy}>
          {existing ? t('reviews.update') : t('reviews.publish')}
        </Button>
      </form>
    </Page>
  )
}
