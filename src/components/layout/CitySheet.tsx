import { useTranslation } from 'react-i18next'
import { Sheet } from '@/components/ui/Sheet'
import { Icon } from '@/shared/icons/registry'
import { useAuthStore } from '@/stores/authStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { toast } from '@/stores/toastStore'
import { MOCK_ESTABLISHMENTS } from '@/mocks/data'
import type { City } from '@/types'

export function CitySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const city = usePrefsStore((s) => s.city)
  const setPref = usePrefsStore((s) => s.setPref)
  const updateProfile = useAuthStore((s) => s.updateProfile)

  const choose = (c: City) => {
    if (c !== city) {
      setPref('city', c)
      updateProfile({ city: c })
      toast(t('city.welcome', { city: t(`cities.${c}`) }))
    }
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title={t('city.title')} maxWidth={420}>
      <div className="flex flex-col gap-3 pb-2">
        {(['douala', 'yaounde'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => choose(c)}
            className="flex items-center gap-4 p-4 rounded-md text-left"
            style={{ backgroundColor: 'var(--bg-secondary)', border: `2px solid ${city === c ? 'var(--accent-primary)' : 'var(--border-default)'}` }}
          >
            <Icon name="admin_establishment" size={28} color="var(--accent-primary)" />
            <span className="flex-1">
              <span className="block font-display font-semibold">{t(`cities.${c}`)}</span>
              <span className="block text-sm" style={{ color: 'var(--text-tertiary)' }}>
                {MOCK_ESTABLISHMENTS.filter((e) => e.city === c).length}+ {t('onboarding.places')}
              </span>
            </span>
            {city === c && <Icon name="action_check" size={20} color="var(--accent-primary)" />}
          </button>
        ))}
      </div>
    </Sheet>
  )
}
