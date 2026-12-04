import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Photo } from './Photo'

export function PhotoViewer({ seeds, start, name, onClose }: { seeds: string[]; start: number; name: string; onClose: () => void }) {
  const { t } = useTranslation()
  const [i, setI] = useState(start)
  const [zoom, setZoom] = useState(false)
  const touchX = useRef<number | null>(null)
  const go = (d: number) => {
    setZoom(false)
    setI((x) => (x + d + seeds.length) % seeds.length)
  }

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center anim-fade"
      style={{ backgroundColor: 'rgba(0,0,0,0.95)' }}
      role="dialog"
      aria-modal="true"
      aria-label={name}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null || zoom) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touchX.current = null
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t('common.close')}
        className="absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center text-white safe-top"
        style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
      >
        <Icon name="action_close" size={24} />
      </button>
      <span className="absolute top-5 left-1/2 -translate-x-1/2 text-white text-sm">
        {i + 1} / {seeds.length}
      </span>
      {seeds.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label={t('establishment.prevPhoto')} className="absolute left-3 w-11 h-11 rounded-full hidden md:flex items-center justify-center text-white" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
            <Icon name="action_chevron_left" size={24} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label={t('establishment.nextPhoto')} className="absolute right-3 w-11 h-11 rounded-full hidden md:flex items-center justify-center text-white" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
            <Icon name="action_chevron_right" size={24} />
          </button>
        </>
      )}
      <div className="max-w-full max-h-full overflow-hidden flex items-center justify-center" onDoubleClick={() => setZoom((z) => !z)}>
        <Photo
          key={seeds[i]}
          seed={seeds[i]}
          alt={`${name} — ${i + 1}`}
          w={1600}
          h={1200}
          eager
          className="max-w-full max-h-[100dvh] object-contain transition-transform duration-200"
        />
      </div>
    </div>,
    document.body
  )
}

/** Galerie : carrousel défilant (mobile/tablette) ou mosaïque (grand écran), avec visionneuse plein écran. */
export function PhotoGallery({ seeds, name, children }: { seeds: string[]; name: string; children?: React.ReactNode }) {
  const { t } = useTranslation()
  const scroller = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [viewer, setViewer] = useState<number | null>(null)

  const onScroll = () => {
    const el = scroller.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }
  const scrollBy = (dir: number) => scroller.current?.scrollBy({ left: dir * (scroller.current?.clientWidth ?? 0), behavior: 'smooth' })

  return (
    <div className="relative">
      {/* Carrousel (sous 900px) */}
      <div className="relative lg:hidden">
        <div ref={scroller} onScroll={onScroll} className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar rounded-lg">
          {seeds.map((s, i) => (
            <button key={s} type="button" onClick={() => setViewer(i)} className="snap-center shrink-0 w-full" aria-label={t('establishment.openPhoto', { n: i + 1 })}>
              <Photo seed={s} alt={`${name} — ${i + 1}`} w={900} h={600} eager={i === 0} className="w-full h-[260px] md:h-[360px] object-cover" />
            </button>
          ))}
        </div>
        {seeds.length > 1 && (
          <>
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
              {seeds.map((s, i) => (
                <span key={s} className="w-2 h-2 rounded-full" style={{ backgroundColor: i === index ? 'var(--accent-primary)' : 'rgba(255,255,255,0.7)' }} />
              ))}
            </div>
            <button type="button" onClick={() => scrollBy(-1)} aria-label={t('establishment.prevPhoto')} className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full items-center justify-center text-white" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
              <Icon name="action_chevron_left" size={22} />
            </button>
            <button type="button" onClick={() => scrollBy(1)} aria-label={t('establishment.nextPhoto')} className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full items-center justify-center text-white" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
              <Icon name="action_chevron_right" size={22} />
            </button>
          </>
        )}
      </div>

      {/* Mosaïque (900px et plus) */}
      <div className="hidden lg:grid grid-cols-4 grid-rows-2 gap-2 h-[400px] rounded-lg overflow-hidden">
        {seeds.slice(0, 3).map((s, i) => (
          <button key={s} type="button" onClick={() => setViewer(i)} className={i === 0 ? 'col-span-2 row-span-2' : 'col-span-2'} aria-label={t('establishment.openPhoto', { n: i + 1 })}>
            <Photo seed={s} alt={`${name} — ${i + 1}`} w={i === 0 ? 900 : 500} h={i === 0 ? 800 : 400} eager={i === 0} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setViewer(0)}
        className="hidden lg:flex absolute bottom-3 right-3 h-9 px-3 rounded-full items-center gap-2 text-sm font-medium"
        style={{ backgroundColor: 'var(--bg-elevated)', boxShadow: 'var(--elevation-2)' }}
      >
        <Icon name="action_expand" size={16} />
        {t('establishment.allPhotos', { count: seeds.length })}
      </button>

      {children}
      {viewer != null && <PhotoViewer seeds={seeds} start={viewer} name={name} onClose={() => setViewer(null)} />}
    </div>
  )
}
