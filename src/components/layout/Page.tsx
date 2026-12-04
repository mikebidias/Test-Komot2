import type { ReactNode } from 'react'

/** Conteneur de page : marges et largeur maximale du contenu (1200px). */
export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`w-full max-w-[1200px] mx-auto px-4 md:px-8 py-5 md:py-8 flex flex-col gap-8 ${className}`}>{children}</div>
}

export function SectionHeader({ title, icon, action }: { title: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display font-semibold text-xl flex items-center gap-2">
        {icon}
        {title}
      </h2>
      {action}
    </div>
  )
}
