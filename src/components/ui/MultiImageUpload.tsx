import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'

/** Sélection de plusieurs photos avec aperçus et retrait individuel. */
export function MultiImageUpload({
  files,
  onChange,
  max,
  label,
}: {
  files: File[]
  onChange: (files: File[]) => void
  max: number
  label: string
}) {
  const { t } = useTranslation()
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls])

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {urls.map((u, i) => (
          <div key={u} className="relative aspect-square rounded-md overflow-hidden">
            <img src={u} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(files.filter((_, j) => j !== i))}
              aria-label={t('pro.remove')}
              className="absolute top-1 right-1 w-7 h-7 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff' }}
            >
              <Icon name="action_close" size={16} />
            </button>
          </div>
        ))}
        {files.length < max && (
          <label
            className="aspect-square rounded-md flex flex-col items-center justify-center gap-1 cursor-pointer text-xs"
            style={{ border: '2px dashed var(--border-strong)', color: 'var(--text-tertiary)' }}
          >
            <Icon name="action_add_photo" size={24} />
            {t('pro.addPhoto')}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                onChange([...files, ...Array.from(e.target.files ?? [])].slice(0, max))
                e.target.value = ''
              }}
            />
          </label>
        )}
      </div>
    </div>
  )
}
