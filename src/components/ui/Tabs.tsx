export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div role="tablist" className="flex" style={{ borderBottom: '1px solid var(--border-default)' }}>
      {tabs.map((t) => {
        const active = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className="h-12 px-5 text-sm font-medium relative flex-1 md:flex-none"
            style={{ color: active ? 'var(--text-primary)' : 'var(--text-secondary)' }}
          >
            {t.label}
            {active && (
              <span
                className="absolute left-3 right-3 bottom-0 h-[3px] rounded-full"
                style={{ background: 'var(--gradient-komot)' }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
