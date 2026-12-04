import { useState } from 'react'
import { Icon } from '@/shared/icons/registry'

/** Étoiles en lecture seule (supporte les demi-étoiles). */
export function RatingStars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)))
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Icon name="action_star" size={size} color="var(--border-strong)" />
            {fill > 0 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Icon name="action_star" size={size} variant="filled" color="var(--accent-primary)" />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}

/** Sélecteur de note 1-5, utilisable au clavier (flèches). */
export function RatingInput({
  value,
  onChange,
  label,
  size = 40,
}: {
  value: number
  onChange: (v: number) => void
  label: string
  size?: number
}) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-2 justify-center"
      onMouseLeave={() => setHover(0)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(Math.min(5, (value || 0) + 1))
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(Math.max(1, (value || 2) - 1))
      }}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} / 5`}
          tabIndex={value === i || (!value && i === 1) ? 0 : -1}
          onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)}
          className="transition-transform active:scale-90"
        >
          <Icon
            name="action_star"
            size={size}
            variant={i <= shown ? 'filled' : 'outline'}
            color={i <= shown ? 'var(--accent-primary)' : 'var(--border-strong)'}
          />
        </button>
      ))}
    </div>
  )
}
