import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { requireAccount } from '@/stores/gateStore'
import { toast } from '@/stores/toastStore'

/** Cœur favori. Les invités voient la fenêtre "Crée un compte". Retrait annulable. */
export function FavoriteButton({ estId, overlay, size = 22 }: { estId: string; overlay?: boolean; size?: number }) {
  const { t } = useTranslation()
  const isFav = useFavoritesStore((s) => s.items.some((i) => i.id === estId))
  const [pop, setPop] = useState(0)

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!requireAccount('favorites')) return
    const added = useFavoritesStore.getState().toggle(estId)
    setPop((n) => n + 1)
    if (added) toast(t('favorites.added'))
    else
      toast(t('favorites.removed'), {
        actionLabel: t('favorites.undo'),
        onAction: () => useFavoritesStore.getState().toggle(estId),
      })
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isFav}
      aria-label={isFav ? t('favorites.remove') : t('favorites.add')}
      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
      style={{
        backgroundColor: overlay ? 'rgba(0,0,0,0.45)' : 'var(--bg-tertiary)',
        color: isFav ? 'var(--accent-tertiary)' : overlay ? '#fff' : 'var(--text-secondary)',
        backdropFilter: overlay ? 'blur(4px)' : undefined,
      }}
    >
      <span key={pop} className={pop ? 'anim-heart inline-flex' : 'inline-flex'}>
        <Icon name="nav_favorite" size={size} variant={isFav ? 'filled' : 'outline'} />
      </span>
    </button>
  )
}
