import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useLocationStore } from '@/stores/locationStore'
import { GuestGateSheet } from '@/components/establishment/GuestGateSheet'
import { RouteSheet } from '@/components/establishment/RouteSheet'
import { BottomNav } from './BottomNav'
import { GuestBanner } from './GuestBanner'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

/** Cadre de l'application connectée (ou invitée) : barre du haut, barre latérale ou navigation basse. */
export function AppShell() {
  const user = useAuthStore((s) => s.user)
  const isGuest = useAuthStore((s) => s.isGuest)
  const locationEnabled = usePrefsStore((s) => s.locationEnabled)
  const position = useLocationStore((s) => s.position)
  const request = useLocationStore((s) => s.request)
  const { pathname } = useLocation()

  // Si l'utilisateur a déjà autorisé la localisation, on la récupère sans rien lui redemander.
  useEffect(() => {
    if (locationEnabled && !position) request()
  }, [locationEnabled, position, request])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  if (!user && !isGuest) return <Navigate to="/" replace />

  return (
    <div className="min-h-dvh flex flex-col">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 min-w-0 flex flex-col pb-16 md:pb-0">
          <GuestBanner />
          <Outlet />
        </main>
      </div>
      <BottomNav />
      <GuestGateSheet />
      <RouteSheet />
    </div>
  )
}
