import type { ReactNode } from 'react'
import { Icon, type IconName } from '@/shared/icons/registry'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: IconName
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center text-center gap-3 py-12 px-6">
      <span
        className="w-24 h-24 rounded-full flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--accent-primary)' }}
      >
        <Icon name={icon} size={40} />
      </span>
      <h2 className="font-display font-semibold text-xl">{title}</h2>
      {description && (
        <p className="text-sm max-w-xs" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
