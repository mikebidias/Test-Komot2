import { initials } from '@/lib/format'

export function Avatar({ name, size = 40, src, ring }: { name: string; size?: number; src?: string; ring?: boolean }) {
  return (
    <span
      className="rounded-full inline-flex items-center justify-center font-display font-semibold shrink-0 overflow-hidden"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: src ? undefined : 'var(--gradient-komot)',
        color: '#1A1A1A',
        border: ring ? '3px solid var(--accent-primary)' : undefined,
      }}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" className="w-full h-full object-cover" /> : initials(name)}
    </span>
  )
}
