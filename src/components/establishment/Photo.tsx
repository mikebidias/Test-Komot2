import { useState } from 'react'
import { photoUrl } from '@/lib/images'
import { usePrefsStore } from '@/stores/prefsStore'
import { Icon } from '@/shared/icons/registry'

/** Photo placeholder avec chargement différé, qualité réduite en mode économie de data,
 * et repli stylisé si l'image ne charge pas (hors-ligne par exemple). */
export function Photo({
  seed,
  alt,
  w = 800,
  h = 600,
  className = '',
  eager,
}: {
  seed: string
  alt: string
  w?: number
  h?: number
  className?: string
  eager?: boolean
}) {
  const dataSaver = usePrefsStore((s) => s.dataSaver)
  const [failed, setFailed] = useState(false)
  if (failed)
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ background: 'var(--gradient-komot)', opacity: 0.25, color: '#1a1a1a' }}
        role="img"
        aria-label={alt}
      >
        <Icon name="action_add_photo" size={32} />
      </div>
    )
  return (
    <img
      src={photoUrl(seed, w, h, dataSaver)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      style={{ backgroundColor: 'var(--bg-tertiary)' }}
    />
  )
}
