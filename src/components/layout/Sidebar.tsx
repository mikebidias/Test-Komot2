import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from '@/shared/icons/registry'
import { useAuthStore } from '@/stores/authStore'
import { useTheme } from '@/core/theme/ThemeProvider'
import { Switch } from '@/components/ui/Switch'

interface Item {
  to: string
  icon: IconName
  labelKey: string
}

/** Barre latérale : icônes seules de 600 à 899px, icônes + libellés à partir de 900px. */
export function Sidebar() {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { theme, toggle } = useTheme()

  const items: Item[] = [
    { to: '/home', icon: 'nav_home', labelKey: 'nav.home' },
    { to: '/results', icon: 'nav_explore', labelKey: 'nav.explore' },
    { to: '/favorites', icon: 'nav_favorite', labelKey: 'nav.favorites' },
    { to: '/reviews', icon: 'system_menu_book', labelKey: 'nav.reviews' },
    { to: '/profile', icon: 'nav_profile', labelKey: 'nav.profile' },
  ]
  if (user?.role === 'pro') items.push({ to: '/pro/dashboard', icon: 'admin_establishment', labelKey: 'nav.myEstablishment' })
  if (user?.role === 'admin') items.push({ to: '/admin', icon: 'system_shield', labelKey: 'nav.admin' })

  return (
    <aside
      className="hidden md:flex flex-col shrink-0 w-[72px] lg:w-60 sticky top-16 self-start h-[calc(100dvh-4rem)] p-3 gap-1"
      style={{ backgroundColor: 'var(--bg-secondary)', borderRight: '1px solid var(--border-default)' }}
    >
      <nav className="flex flex-col gap-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={t(item.labelKey)}
            className="h-12 rounded-md flex items-center gap-3 px-3.5 text-sm font-medium justify-center lg:justify-start"
            style={({ isActive }) => ({
              backgroundColor: isActive ? 'color-mix(in srgb, var(--accent-primary) 15%, transparent)' : undefined,
              color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon name={item.icon} size={22} variant={isActive && item.icon === 'nav_favorite' ? 'filled' : 'outline'} />
                <span className="hidden lg:inline">{t(item.labelKey)}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="hidden lg:flex flex-col gap-3 mt-auto pt-4 text-sm" style={{ borderTop: '1px solid var(--border-default)' }}>
        <div className="flex items-center justify-between gap-2" style={{ color: 'var(--text-secondary)' }}>
          <span className="flex items-center gap-2">
            <Icon name="action_theme" size={18} />
            {t('profile.darkMode')}
          </span>
          <Switch checked={theme === 'dark'} onChange={toggle} label={t('profile.darkMode')} />
        </div>
        <div className="flex items-center justify-between gap-2" style={{ color: 'var(--text-secondary)' }}>
          <span className="flex items-center gap-2">
            <Icon name="system_globe" size={18} />
            {t('profile.language')}
          </span>
          <div className="flex gap-1">
            {(['fr', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => i18n.changeLanguage(l)}
                className={`chip h-8 px-3 text-xs ${i18n.language === l ? 'chip-active' : ''}`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
