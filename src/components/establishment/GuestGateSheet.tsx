import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'
import { useGateStore } from '@/stores/gateStore'

const MESSAGE_KEY = {
  favorites: 'guest.favoritesGate',
  review: 'guest.reviewGate',
  vote: 'guest.voteGate',
  report: 'guest.reportGate',
} as const

/** Fenêtre d'incitation à créer un compte (mode invité). */
export function GuestGateSheet() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { kind, close } = useGateStore()
  return (
    <Sheet open={!!kind} onClose={close} title={kind ? t(MESSAGE_KEY[kind]) : ''} maxWidth={420}>
      <div className="flex flex-col gap-3 pb-2">
        <Button
          size="lg"
          onClick={() => {
            close()
            navigate('/signup')
          }}
        >
          {t('guest.createAccount')}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => {
            close()
            navigate('/login')
          }}
        >
          {t('landing.login')}
        </Button>
        <Button variant="ghost" onClick={close}>
          {t('guest.later')}
        </Button>
      </div>
    </Sheet>
  )
}
