import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Review } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { RatingStars } from '@/components/ui/Rating'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { Icon } from '@/shared/icons/registry'
import { relativeDate } from '@/lib/format'
import { useReviewsStore } from '@/stores/reviewsStore'
import { requireAccount } from '@/stores/gateStore'
import { toast } from '@/stores/toastStore'

const REASONS = ['spam', 'offensive', 'offTopic', 'fake', 'other'] as const

function ReportReviewSheet({ review, open, onClose }: { review: Review; open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const report = useReviewsStore((s) => s.report)
  const [reason, setReason] = useState<(typeof REASONS)[number] | ''>('')
  const [comment, setComment] = useState('')
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('reviews.reportTitle')}
      maxWidth={480}
      footer={
        <Button
          size="lg"
          className="w-full"
          disabled={!reason}
          onClick={() => {
            report({ targetId: review.id, kind: 'review', reason, comment: comment.trim() || undefined })
            toast(t('reviews.reportSent'))
            setReason('')
            setComment('')
            onClose()
          }}
        >
          {t('reviews.reportSend')}
        </Button>
      }
    >
      <div className="flex flex-col gap-2 mb-4" role="radiogroup" aria-label={t('reviews.reportTitle')}>
        {REASONS.map((r) => (
          <label key={r} className="flex items-center gap-3 p-3 rounded-md cursor-pointer" style={{ backgroundColor: 'var(--bg-secondary)', border: `1px solid ${reason === r ? 'var(--accent-primary)' : 'var(--border-default)'}` }}>
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-[#ffc300] w-4 h-4" />
            <span className="text-sm">{t(`reviews.reason.${r}`)}</span>
          </label>
        ))}
      </div>
      <Textarea label={t('reviews.reportComment')} value={comment} onChange={(e) => setComment(e.target.value)} />
    </Sheet>
  )
}

export function ReviewCard({
  review,
  own,
  onEdit,
  onDelete,
}: {
  review: Review
  own?: boolean
  onEdit?: () => void
  onDelete?: () => void
}) {
  const { t, i18n } = useTranslation()
  const vote = useReviewsStore((s) => s.votes[review.id])
  const doVote = useReviewsStore((s) => s.vote)
  const [reporting, setReporting] = useState(false)

  const likes = review.likes + (vote === 'up' ? 1 : 0)
  const dislikes = review.dislikes + (vote === 'down' ? 1 : 0)
  const cast = (dir: 'up' | 'down') => {
    if (requireAccount('vote')) doVote(review.id, dir)
  }

  return (
    <article className="card p-4 flex flex-col gap-3">
      <header className="flex items-center gap-3">
        <Avatar name={review.authorName} size={40} />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm truncate">{review.authorName}</div>
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-tertiary)' }}>
            <RatingStars value={review.rating} size={14} />
            <span>{relativeDate(review.createdAt, i18n.language)}</span>
          </div>
        </div>
        {review.status === 'pending' && (
          <Badge tone="neutral" icon="system_clock">
            {t('reviews.pending')}
          </Badge>
        )}
        {review.status === 'rejected' && <Badge tone="error">{t('reviews.rejected')}</Badge>}
      </header>

      <p className="text-sm leading-relaxed">{review.text}</p>

      {review.photos && review.photos.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {review.photos.map((src, i) => (
            <img key={i} src={src} alt="" className="w-24 h-24 rounded-md object-cover shrink-0" />
          ))}
        </div>
      )}

      {review.ownerReply && (
        <div className="rounded-md p-3 text-sm flex flex-col gap-1" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
          <Badge tone="accent" icon="status_verified">
            {t('reviews.ownerReply')}
          </Badge>
          <p style={{ color: 'var(--text-secondary)' }}>{review.ownerReply.text}</p>
        </div>
      )}

      <footer className="flex items-center gap-1 -mb-1">
        {!own ? (
          <>
            <button type="button" onClick={() => cast('up')} aria-pressed={vote === 'up'} aria-label={t('reviews.helpful')} className="h-9 px-3 rounded-full flex items-center gap-1.5 text-sm" style={{ color: vote === 'up' ? 'var(--success)' : 'var(--text-secondary)' }}>
              <Icon name="action_thumb_up" size={18} variant={vote === 'up' ? 'filled' : 'outline'} />
              {likes}
            </button>
            <button type="button" onClick={() => cast('down')} aria-pressed={vote === 'down'} aria-label={t('reviews.notHelpful')} className="h-9 px-3 rounded-full flex items-center gap-1.5 text-sm" style={{ color: vote === 'down' ? 'var(--error)' : 'var(--text-secondary)' }}>
              <Icon name="action_thumb_down" size={18} variant={vote === 'down' ? 'filled' : 'outline'} />
              {dislikes}
            </button>
            <button
              type="button"
              onClick={() => requireAccount('report') && setReporting(true)}
              className="ml-auto h-9 px-3 rounded-full flex items-center gap-1.5 text-sm"
              style={{ color: 'var(--text-tertiary)' }}
            >
              <Icon name="action_flag" size={16} />
              {t('reviews.report')}
            </button>
          </>
        ) : (
          <div className="ml-auto flex gap-1">
            {onEdit && (
              <button type="button" onClick={onEdit} className="h-9 px-3 rounded-full flex items-center gap-1.5 text-sm" style={{ color: 'var(--accent-primary)' }}>
                <Icon name="action_edit" size={16} />
                {t('reviews.edit')}
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={onDelete} className="h-9 px-3 rounded-full flex items-center gap-1.5 text-sm" style={{ color: 'var(--error)' }}>
                <Icon name="action_delete" size={16} />
                {t('reviews.delete')}
              </button>
            )}
          </div>
        )}
      </footer>
      {!own && <ReportReviewSheet review={review} open={reporting} onClose={() => setReporting(false)} />}
    </article>
  )
}
