import { useToastStore } from '@/stores/toastStore'
import { Icon } from '@/shared/icons/registry'

/** Affiche les toasts (bas d'écran, au-dessus de la barre de navigation sur mobile). */
export function Toaster() {
  const { toasts, dismiss } = useToastStore()
  return (
    <div
      className="fixed left-0 right-0 bottom-20 md:bottom-6 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="anim-toast pointer-events-auto w-full max-w-md rounded-md px-4 py-3 flex items-center gap-3 text-sm"
          style={{ backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--elevation-4)', border: '1px solid var(--border-default)' }}
          role="status"
        >
          <Icon
            name={t.tone === 'error' ? 'action_warning' : t.tone === 'info' ? 'system_info' : 'action_check'}
            size={20}
            color={t.tone === 'error' ? 'var(--error)' : t.tone === 'info' ? 'var(--info)' : 'var(--success)'}
          />
          <span className="flex-1">{t.message}</span>
          {t.actionLabel && (
            <button
              type="button"
              className="font-semibold"
              style={{ color: 'var(--accent-primary)' }}
              onClick={() => {
                t.onAction?.()
                dismiss(t.id)
              }}
            >
              {t.actionLabel}
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
