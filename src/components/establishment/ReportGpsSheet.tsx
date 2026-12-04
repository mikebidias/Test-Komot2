import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Establishment } from '@/types'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { LocationPicker } from '@/components/maps/LocationPicker'
import { useReviewsStore } from '@/stores/reviewsStore'
import { useLocationStore } from '@/stores/locationStore'
import { toast } from '@/stores/toastStore'
import type { LatLng } from '@/lib/geo'

const REASONS = ['pinWrong', 'addressWrong', 'closedDown', 'moved', 'other'] as const

/** Signalement d'une position GPS erronée (envoi simulé : conservé localement). */
export function ReportGpsSheet({ est, open, onClose }: { est: Establishment; open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const report = useReviewsStore((s) => s.report)
  const request = useLocationStore((s) => s.request)
  const [reason, setReason] = useState<(typeof REASONS)[number] | ''>('')
  const [suggested, setSuggested] = useState<LatLng | null>(null)
  const [comment, setComment] = useState('')

  const useMyPosition = async () => {
    const p = await request()
    if (p) setSuggested({ lat: p.lat, lng: p.lng })
    else toast(t('pro.gpsDenied'), { tone: 'error' })
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('report.title')}
      maxWidth={560}
      footer={
        <Button
          size="lg"
          className="w-full"
          disabled={!reason}
          onClick={() => {
            report({ targetId: est.id, kind: 'gps', reason, comment: comment.trim() || undefined, lat: suggested?.lat, lng: suggested?.lng })
            toast(t('report.sent'))
            setReason('')
            setSuggested(null)
            setComment('')
            onClose()
          }}
        >
          {t('report.send')}
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{est.name}</strong> · {est.neighborhood}
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="font-display font-semibold mb-2">{t('report.problem')}</legend>
          {REASONS.map((r) => (
            <label key={r} className="flex items-center gap-3 p-3 rounded-md cursor-pointer" style={{ backgroundColor: 'var(--bg-secondary)', border: `1px solid ${reason === r ? 'var(--accent-primary)' : 'var(--border-default)'}` }}>
              <input type="radio" name="gps-reason" checked={reason === r} onChange={() => setReason(r)} className="accent-[#ffc300] w-4 h-4" />
              <span className="text-sm">{t(`report.reason.${r}`)}</span>
            </label>
          ))}
        </fieldset>

        <section className="flex flex-col gap-2">
          <h3 className="font-display font-semibold">{t('report.suggested')}</h3>
          <LocationPicker position={suggested} onChange={setSuggested} center={{ lat: est.lat, lng: est.lng }} height={220} />
          <Button type="button" variant="secondary" size="sm" iconLeft="gps_recenter" onClick={useMyPosition}>
            {t('pro.gpsAutoBtn')}
          </Button>
        </section>

        <Textarea label={t('report.comment')} value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
    </Sheet>
  )
}
