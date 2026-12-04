import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Logo } from '@/components/ui/Logo'
import { Avatar } from '@/components/ui/Avatar'
import { ThemeToggle } from '@/components/pwa/ThemeToggle'
import { LanguageToggle } from '@/components/pwa/LanguageToggle'
import { useAuthStore } from '@/stores/authStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useSearchStore } from '@/stores/searchStore'
import { CitySheet } from './CitySheet'

export function TopBar() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const city = usePrefsStore((s) => s.city)
  const addHistory = useSearchStore((s) => s.addHistory)
  const [cityOpen, setCityOpen] = useState(false)
  const [q, setQ] = useState('')

  // Le champ suit la requête de la page de résultats
  useEffect(() => {
    setQ(location.pathname === '/results' ? (params.get('q') ?? '') : '')
  }, [location.pathname, params])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const v = q.trim()
    if (v) addHistory(v)
    navigate(v ? `/results?q=${encodeURIComponent(v)}` : '/results')
  }

  return (
    <header
      className="sticky top-0 z-30 h-14 md:h-16 flex items-center gap-2 md:gap-4 px-3 md:px-6 safe-top"
      style={{ backgroundColor: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}
    >
      <Link to="/home" aria-label="Komot" className="shrink-0">
        <Logo variant="horizontal" height={30} />
      </Link>

      <form onSubmit={submit} role="search" className="hidden md:flex flex-1 max-w-xl mx-auto">
        <div
          className="flex items-center gap-2 h-11 w-full rounded-full px-4"
          style={{ backgroundColor: 'var(--bg-tertiary)' }}
        >
          <Icon name="nav_search" size={20} color="var(--text-tertiary)" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.placeholder')}
            className="flex-1 bg-transparent outline-none min-w-0"
            style={{ color: 'var(--text-primary)' }}
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label={t('search.clear')} style={{ color: 'var(--text-tertiary)' }}>
              <Icon name="action_close" size={18} />
            </button>
          )}
        </div>
      </form>

      <div className="flex-1 md:hidden" />

      <button
        type="button"
        onClick={() => setCityOpen(true)}
        className="h-10 px-3 rounded-full flex items-center gap-1.5 text-sm font-medium shrink-0"
        style={{ backgroundColor: 'var(--bg-tertiary)' }}
        aria-label={t('city.title')}
      >
        <Icon name="gps_pin" size={16} color="var(--accent-primary)" />
        {t(`cities.${city}`)}
        <Icon name="action_chevron_down" size={14} />
      </button>

      <div className="hidden md:flex lg:hidden items-center">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      <Link to="/notifications" aria-label={t('notifications.title')} className="w-10 h-10 rounded-full flex items-center justify-center shrink-0">
        <Icon name="action_notification" size={22} />
      </Link>

      {user ? (
        <Link to="/profile" aria-label={t('nav.profile')} className="shrink-0">
          <Avatar name={user.name} size={36} src={user.avatarUrl} />
        </Link>
      ) : (
        <button type="button" onClick={() => navigate('/auth')} className="btn-secondary h-10 px-4 text-sm shrink-0">
          {t('landing.login')}
        </button>
      )}
      <CitySheet open={cityOpen} onClose={() => setCityOpen(false)} />
    </header>
  )
}
