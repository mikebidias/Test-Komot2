import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { LandingPage } from '@/features/auth/LandingPage'
import { AuthGatewayPage } from '@/features/auth/AuthGatewayPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { SignupPage } from '@/features/auth/SignupPage'
import { ProOnboardingPage } from '@/features/auth/ProOnboardingPage'
import { AppShell } from '@/components/layout/AppShell'
import { HomePage } from '@/features/home/HomePage'
import { SearchPage } from '@/features/search/SearchPage'
import { ResultsPage } from '@/features/results/ResultsPage'
import { EstablishmentPage } from '@/features/establishment/EstablishmentPage'
import { EstablishmentMapPage } from '@/features/establishment/EstablishmentMapPage'
import { ReviewsListPage } from '@/features/reviews/ReviewsListPage'
import { ReviewCreatePage } from '@/features/reviews/ReviewCreatePage'
import { MyReviewsPage } from '@/features/reviews/MyReviewsPage'
import { FavoritesPage } from '@/features/favorites/FavoritesPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { MapPreferencesPage } from '@/features/profile/MapPreferencesPage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { OnboardingWelcomePage } from '@/features/onboarding/OnboardingWelcomePage'
import { OnboardingCityPage } from '@/features/onboarding/OnboardingCityPage'
import { OnboardingInterestsPage } from '@/features/onboarding/OnboardingInterestsPage'
import { OnboardingLocationPage } from '@/features/onboarding/OnboardingLocationPage'
import { OnboardingNotificationsPage } from '@/features/onboarding/OnboardingNotificationsPage'
import { OnboardingDonePage } from '@/features/onboarding/OnboardingDonePage'
import { PlaceholderPage } from '@/components/layout/PlaceholderPage'

// Toutes les routes de l'app existent dès la Phase 0 (navigation réelle).
// Les PlaceholderPage sont remplacés phase par phase.
export const routes: RouteObject[] = [
  { path: '/', element: <LandingPage /> },
  { path: '/auth', element: <AuthGatewayPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  { path: '/pro/onboarding', element: <ProOnboardingPage /> },
  { path: '/pro/pricing', element: <PlaceholderPage title="Tarifs Pro+" phase={5} /> },
  { path: '/contact', element: <PlaceholderPage title="Contact" phase={7} /> },
  { path: '/legal/terms', element: <PlaceholderPage title="CGU" phase={7} /> },
  { path: '/legal/privacy', element: <PlaceholderPage title="Politique de confidentialité" phase={7} /> },
  { path: '/legal/notice', element: <PlaceholderPage title="Mentions légales" phase={7} /> },
  { path: '/onboarding', element: <OnboardingWelcomePage /> },
  { path: '/onboarding/city', element: <OnboardingCityPage /> },
  { path: '/onboarding/interests', element: <OnboardingInterestsPage /> },
  { path: '/onboarding/location', element: <OnboardingLocationPage /> },
  { path: '/onboarding/notifications', element: <OnboardingNotificationsPage /> },
  { path: '/onboarding/done', element: <OnboardingDonePage /> },
  {
    element: <AppShell />,
    children: [
      { path: '/home', element: <HomePage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/results', element: <ResultsPage /> },
      { path: '/favorites', element: <FavoritesPage /> },
      { path: '/reviews', element: <MyReviewsPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/profile/map-preferences', element: <MapPreferencesPage /> },
      { path: '/notifications', element: <NotificationsPage /> },
      { path: '/establishment/:id', element: <EstablishmentPage /> },
      { path: '/establishment/:id/map', element: <EstablishmentMapPage /> },
      { path: '/establishment/:id/reviews', element: <ReviewsListPage /> },
      { path: '/establishment/:id/review', element: <ReviewCreatePage /> },
    ],
  },
  { path: '/pro/dashboard', element: <PlaceholderPage title="Dashboard Établissement" phase={4} /> },
  { path: '/admin', element: <PlaceholderPage title="Admin" phase={6} /> },
  { path: '/404', element: <PlaceholderPage title="Page introuvable" phase={7} /> },
  { path: '*', element: <Navigate to="/404" replace /> },
]

export const router = createBrowserRouter(routes)
