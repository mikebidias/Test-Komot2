import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'

/** Panneau modal : bottom sheet sur mobile (< 600px), modale centrée au-delà.
 * Se ferme avec Échap ou un clic sur le fond ; bloque le défilement de la page. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidth = 520,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  footer?: ReactNode
  maxWidth?: number
}) {
  const { t } = useTranslation()
  const panelRef = useRef<HTMLDivElement>(null)

  // onClose est souvent une fonction recréée à chaque rendu du parent : on la garde dans une
  // référence pour que l'effet ci-dessous ne se relance qu'à l'ouverture/fermeture (sinon le
  // focus était volé au champ en cours de saisie à chaque frappe).
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current()
    window.addEventListener('keydown', onKey)
    // Focus sur le panneau, sauf si un champ (autoFocus) l'a déjà pris à l'intérieur
    const panel = panelRef.current
    if (panel && !panel.contains(document.activeElement)) panel.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center anim-fade"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="w-full md:w-[92%] max-h-[90dvh] flex flex-col outline-none rounded-t-xl md:rounded-xl anim-sheet md:anim-pop"
        style={{ maxWidth, backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--elevation-4)' }}
      >
        <div className="md:hidden flex justify-center pt-2">
          <span className="w-10 h-1 rounded-full" style={{ backgroundColor: 'var(--border-strong)' }} />
        </div>
        <div className="flex items-center justify-between gap-2 px-5 pt-3 pb-2">
          <h2 className="font-display font-semibold text-xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <Icon name="action_close" size={22} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && (
          <div className="px-5 py-4 safe-bottom" style={{ borderTop: '1px solid var(--border-default)' }}>
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
