import { useEffect, useState } from 'react'

/** Simule un temps de chargement réseau (backend mocké) pour montrer les écrans "skeleton".
 * À supprimer quand les vraies requêtes (TanStack Query, etc.) seront branchées. */
export function useLoading(ms = 450, key: unknown = 'init') {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    const id = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(id)
  }, [ms, key])
  return loading
}
