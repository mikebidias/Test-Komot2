import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from '@/shared/icons/registry'

const ITEMS: { to: string; icon: IconName; labelKey: string }[] = [
  { to: '/home', icon: 'nav_home', labelKey: 'nav.home' },
  { to: '/results', icon: 'nav_explore', labelKey: 'nav.explore' },
  { to: '/favorites', icon: 'nav_favorite', labelKey: 'nav.favorites' },
  { to: '/profile', icon: 'nav_profile', labelKey: 'nav.profile' },
]

/** Barre de navigation basse (mobile, sous 600px). */
export function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed bottom-0 left-0 right-0 z-30 h-16 flex items-center justify-around safe-bottom md:hidden"
      style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-default)' }}
    >
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className="flex flex-col items-center gap-0.5 text-xs flex-1 py-2"
          style={({ isActive }) => ({ color: isActive ? 'var(--accent-primary)' : 'var(--text-tertiary)' })}
        >
          {({ isActive }) => (
            <>
              <Icon name={item.icon} size={24} variant={isActive && item.icon === 'nav_favorite' ? 'filled' : 'outline'} />
              {t(item.labelKey)}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
