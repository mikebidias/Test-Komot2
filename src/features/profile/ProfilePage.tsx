import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from '@/shared/icons/registry'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Sheet } from '@/components/ui/Sheet'
import { Switch } from '@/components/ui/Switch'
import { Page } from '@/components/layout/Page'
import { useTheme } from '@/core/theme/ThemeProvider'
import { memberSince } from '@/lib/format'
import { useAuthStore } from '@/stores/authStore'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useReviewsStore } from '@/stores/reviewsStore'
import { toast } from '@/stores/toastStore'
import type { City } from '@/types'

export const APP_VERSION = '0.3.0'

function Row({
  icon,
  label,
  onClick,
  to,
  right,
  danger,
}: {
  icon: IconName
  label: string
  onClick?: () => void
  to?: string
  right?: React.ReactNode
  danger?: boolean
}) {
  const inner = (
    <>
      <Icon name={icon} size={22} color={danger ? 'var(--error)' : 'var(--text-secondary)'} />
      <span className="flex-1 text-left" style={{ color: danger ? 'var(--error)' : undefined }}>
        {label}
      </span>
      {right ?? ((onClick || to) && <Icon name="action_chevron_right" size={18} color="var(--text-tertiary)" />)}
    </>
  )
  const cls = 'h-14 px-4 flex items-center gap-3 w-full'
  if (to) return <Link to={to} className={cls}>{inner}</Link>
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{inner}</button>
  return <div className={cls}>{inner}</div>
}

function Group({ children }: { children: React.ReactNode }) {
  const items = Array.isArray(children) ? children.filter(Boolean) : [children]
  return (
    <div className="card">
      {items.map((c, i) => (
        <div key={i} style={{ borderTop: i ? '1px solid var(--border-default)' : 'none' }}>
          {c}
        </div>
      ))}
    </div>
  )
}

export function ProfilePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { user, logout, updateProfile } = useAuthStore()
  const { theme, toggle } = useTheme()
  const { notificationsEnabled, dataSaver, setPref, setNotificationsEnabled } = usePrefsStore()
  const favCount = useFavoritesStore((s) => s.items.length)
  const reviewCount = useReviewsStore((s) => s.mine.filter((r) => r.userId === user?.id).length)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [city, setCity] = useState<City>(user?.city ?? 'douala')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  if (!user)
    return (
      <Page>
        <EmptyState
          icon="nav_profile"
          title={t('profile.guestTitle')}
          description={t('profile.guestBody')}
          action={
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/signup')}>{t('guest.createAccount')}</Button>
              <Button variant="ghost" onClick={() => navigate('/login')}>
                {t('landing.login')}
              </Button>
              <div className="flex justify-center gap-1 pt-2">
                {(['fr', 'en'] as const).map((l) => (
                  <button key={l} type="button" onClick={() => i18n.changeLanguage(l)} className={`chip h-8 px-3 text-xs ${i18n.language === l ? 'chip-active' : ''}`}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          }
        />
      </Page>
    )

  const save = () => {
    const next: typeof errors = {}
    if (name.trim().length < 2) next.name = t('validation.name')
    if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) next.email = t('validation.email')
    setErrors(next)
    if (Object.keys(next).length) return
    updateProfile({ name: name.trim(), email: email.trim() || undefined, city })
    usePrefsStore.getState().setPref('city', city)
    toast(t('profile.saved'))
    setEditing(false)
  }

  const toggleNotifications = async (v: boolean) => {
    if (!v) {
      setNotificationsEnabled(false)
      return
    }
    if (!('Notification' in window)) {
      toast(t('profile.notifUnsupported'), { tone: 'error' })
      return
    }
    const perm = await Notification.requestPermission()
    setNotificationsEnabled(perm === 'granted')
    if (perm !== 'granted') toast(t('profile.notifDenied'), { tone: 'error' })
  }

  return (
    <Page className="max-w-[900px] gap-6">
      <section className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
        <Avatar name={user.name} size={96} src={user.avatarUrl} ring />
        <div className="flex-1 flex flex-col gap-1">
          <h1 className="font-display font-bold text-2xl">{user.name}</h1>
          <p className="text-sm flex items-center gap-1.5 justify-center md:justify-start" style={{ color: 'var(--text-secondary)' }}>
            <Icon name="gps_pin" size={14} />
            {t(`cities.${user.city}`)}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            {t('profile.memberSince', { date: memberSince(user.memberSince, i18n.language) })}
          </p>
        </div>
        <div className="flex gap-3">
          {[
            { v: favCount, l: t('nav.favorites'), to: '/favorites' },
            { v: reviewCount, l: t('nav.reviews'), to: '/reviews' },
          ].map((s) => (
            <Link key={s.l} to={s.to} className="card w-28 py-3 flex flex-col items-center">
              <span className="font-display font-bold text-2xl">{s.v}</span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {s.l}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Group>
        <Row icon="action_edit" label={t('profile.edit')} onClick={() => setEditing(true)} />
        <Row icon="gps_pin" label={t('mapPrefs.title')} to="/profile/map-preferences" />
        <Row
          icon="action_notification"
          label={t('notifications.title')}
          right={<Switch checked={notificationsEnabled} onChange={toggleNotifications} label={t('notifications.title')} />}
        />
        <Row icon="action_theme" label={t('profile.darkMode')} right={<Switch checked={theme === 'dark'} onChange={toggle} label={t('profile.darkMode')} />} />
        <Row
          icon="system_globe"
          label={t('profile.language')}
          right={
            <div className="flex gap-1">
              {(['fr', 'en'] as const).map((l) => (
                <button key={l} type="button" onClick={() => i18n.changeLanguage(l)} aria-pressed={i18n.language === l} className={`chip h-8 px-3 text-xs ${i18n.language === l ? 'chip-active' : ''}`}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          }
        />
        <Row icon="system_layers" label={t('profile.dataSaver')} right={<Switch checked={dataSaver} onChange={(v) => setPref('dataSaver', v)} label={t('profile.dataSaver')} />} />
      </Group>

      {(user.role === 'pro' || user.role === 'admin') && (
        <Group>
          {user.role === 'pro' ? <Row icon="system_dashboard" label={t('nav.myEstablishment')} to="/pro/dashboard" /> : <Row icon="system_shield" label={t('nav.admin')} to="/admin" />}
        </Group>
      )}

      <Group>
        <Row icon="system_help" label={t('profile.help')} to="/contact" />
        <Row icon="system_file" label={t('landing.footerTerms')} to="/legal/terms" />
        <Row icon="system_lock" label={t('landing.footerPrivacy')} to="/legal/privacy" />
        <Row icon="system_info" label={t('profile.version', { v: APP_VERSION })} />
      </Group>

      <Group>
        <Row
          icon="action_logout"
          label={t('profile.logout')}
          danger
          onClick={() => {
            logout()
            navigate('/')
          }}
        />
      </Group>

      <Sheet
        open={editing}
        onClose={() => setEditing(false)}
        title={t('profile.edit')}
        maxWidth={460}
        footer={
          <Button size="lg" className="w-full" onClick={save}>
            {t('common.save')}
          </Button>
        }
      >
        <div className="flex flex-col gap-4 pb-2">
          <Input label={t('auth.nameLabel')} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" />
          <Input label={t('auth.emailLabel')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" />
          <SegmentedControl<City>
            label={t('auth.cityLabel')}
            value={city}
            onChange={setCity}
            options={[
              { value: 'douala', label: t('cities.douala') },
              { value: 'yaounde', label: t('cities.yaounde') },
            ]}
          />
        </div>
      </Sheet>
    </Page>
  )
}
