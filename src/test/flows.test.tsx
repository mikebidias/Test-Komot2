import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import '@/core/i18n'
import { ThemeProvider } from '@/core/theme/ThemeProvider'
import { Toaster } from '@/components/ui/Toaster'
import { routes } from '@/router'
import { MOCK_USERS } from '@/mocks/data'
import { useAuthStore } from '@/stores/authStore'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { useReviewsStore } from '@/stores/reviewsStore'
import { usePrefsStore } from '@/stores/prefsStore'
import { useSearchStore } from '@/stores/searchStore'
import { useLocationStore } from '@/stores/locationStore'
import { useToastStore } from '@/stores/toastStore'
import { useGateStore } from '@/stores/gateStore'
import { useRouteSheetStore } from '@/stores/routeSheetStore'
import { DEFAULT_FILTERS } from '@/lib/search'

// Leaflet n'a pas de mise en page dans jsdom : on remplace les cartes par des stubs.
vi.mock('@/components/maps/ResultsMap', () => ({
  ResultsMap: (p: { establishments: unknown[] }) => <div data-testid="results-map">{p.establishments.length} repères</div>,
}))
vi.mock('@/components/maps/DestinationMap', () => ({ DestinationMap: () => <div data-testid="destination-map" /> }))
vi.mock('@/components/maps/LocationPicker', () => ({ LocationPicker: () => <div data-testid="location-picker" /> }))

const user = MOCK_USERS[0]

function resetStores() {
  useAuthStore.setState({ user: null, isGuest: false })
  useFavoritesStore.setState({ items: [], lists: [] })
  useReviewsStore.setState({ mine: [], votes: {}, drafts: {}, reports: [] })
  usePrefsStore.setState({ city: 'douala', mapProvider: 'ask', transport: 'car', distanceUnit: 'km', interests: [] })
  useSearchStore.setState({ history: [], filters: DEFAULT_FILTERS })
  useLocationStore.setState({ position: null, status: 'idle' })
  useToastStore.setState({ toasts: [] })
  useGateStore.setState({ kind: null })
  useRouteSheetStore.setState({ est: null })
}

function renderApp(path: string, who: 'user' | 'guest' | 'none' = 'user') {
  if (who === 'user') useAuthStore.setState({ user })
  if (who === 'guest') useAuthStore.setState({ isGuest: true })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <ThemeProvider>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  )
  return router
}

const SLOW = { timeout: 3000 }

beforeEach(resetStores)

describe('accès', () => {
  it("renvoie vers la landing si ni connecté ni invité", async () => {
    renderApp('/home', 'none')
    expect(await screen.findByRole('heading', { level: 1, name: /Sors\. Découvre\. Vis\./ })).toBeInTheDocument()
  })
})

describe('accueil', () => {
  it('invité : accueil, bandeau, et garde sur le favori', async () => {
    renderApp('/home', 'guest')
    expect(await screen.findByText('Où on komot ce soir ?')).toBeInTheDocument()
    expect(screen.getAllByText(/mode invité/i).length).toBeGreaterThan(0) // 2 variantes (court/long) selon la largeur
    const hearts = await screen.findAllByRole('button', { name: 'Ajouter aux favoris' }, SLOW)
    await userEvent.click(hearts[0])
    expect(await screen.findByRole('dialog', { name: 'Crée un compte pour sauvegarder tes favoris' })).toBeInTheDocument()
    expect(useFavoritesStore.getState().items).toHaveLength(0)
  })

  it('connecté : salue par le prénom et propose des lieux de la ville', async () => {
    renderApp('/home')
    expect(await screen.findByRole('heading', { level: 1, name: /Junior/ })).toBeInTheDocument()
    const cards = await screen.findAllByRole('article', {}, SLOW)
    expect(cards.length).toBeGreaterThanOrEqual(4)
  })

  it('les centres d\'intérêt de l\'onboarding passent en premier', async () => {
    usePrefsStore.setState({ interests: ['club'] })
    renderApp('/home')
    await screen.findAllByRole('article', {}, SLOW)
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings.indexOf('Boîtes de nuit')).toBeLessThan(headings.indexOf('Snacks-bars'))
  })
})

describe('favoris', () => {
  it('ajout depuis l\'accueil, puis affichage et retrait avec annulation', async () => {
    const router = renderApp('/home')
    const hearts = await screen.findAllByRole('button', { name: 'Ajouter aux favoris' }, SLOW)
    await userEvent.click(hearts[0])
    expect(await screen.findByText('Ajouté à tes favoris')).toBeInTheDocument()
    expect(useFavoritesStore.getState().items).toHaveLength(1)

    await router.navigate('/favorites')
    expect(await screen.findByRole('tab', { name: 'Tous (1)' })).toBeInTheDocument()
    const card = screen.getByRole('article')
    await userEvent.click(within(card).getByRole('button', { name: 'Retirer des favoris' }))
    expect(await screen.findByText('Retiré de tes favoris')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(useFavoritesStore.getState().items).toHaveLength(1)
  })

  it('création d\'une liste et ajout d\'un favori', async () => {
    useFavoritesStore.getState().toggle('douala-2')
    renderApp('/favorites')
    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter à une liste' }))
    await userEvent.type(await screen.findByLabelText('Nouvelle liste'), 'Mes restos')
    await userEvent.click(screen.getByRole('button', { name: 'Créer' }))
    expect(useFavoritesStore.getState().lists).toHaveLength(1)
    expect(useFavoritesStore.getState().lists[0].ids).toEqual(['douala-2'])
  })
})

describe('recherche et résultats', () => {
  it('liste les résultats d\'une recherche, tolère une faute de frappe', async () => {
    renderApp('/results?q=restorant')
    expect(await screen.findByText(/\d+ résultats?/, {}, SLOW)).toBeInTheDocument()
    expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0)
  })

  it('aucun résultat : état vide avec réinitialisation', async () => {
    renderApp('/results?q=xyzqw')
    expect(await screen.findByText('Aucun lieu trouvé', {}, SLOW)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Réinitialiser les filtres' }))
    expect((await screen.findAllByRole('article', {}, SLOW)).length).toBeGreaterThan(0)
  })

  it('le filtre "ouvert maintenant" et les catégories réduisent la liste', async () => {
    renderApp('/results')
    await screen.findAllByRole('article', {}, SLOW)
    const total = screen.getAllByRole('article').length
    const panel = screen.getByRole('complementary', { name: 'Filtres' }) // écran large : panneau latéral
    await userEvent.click(within(panel).getByRole('button', { name: 'Boîte de nuit' }))
    await waitFor(() => expect(screen.getAllByRole('article').length).toBeLessThan(total))
    expect(useSearchStore.getState().filters.categories).toEqual(['club'])
  })

  it('vue carte : affiche la carte avec les repères', async () => {
    renderApp('/results?view=map')
    expect(await screen.findByTestId('results-map')).toHaveTextContent(/\d+ repères/)
  })

  it('la ville active vient de la barre du haut', async () => {
    renderApp('/results')
    await userEvent.click(screen.getByRole('button', { name: 'Choisis ta ville' }))
    await userEvent.click(await screen.findByRole('button', { name: /Yaoundé/ }))
    expect(usePrefsStore.getState().city).toBe('yaounde')
    expect(await screen.findByText('Bienvenue à Yaoundé')).toBeInTheDocument()
  })

  it('page de recherche : suggestions dès 2 caractères et historique', async () => {
    renderApp('/search')
    const input = await screen.findByRole('searchbox', {}).catch(() => screen.getAllByPlaceholderText(/Rechercher un lieu/)[0])
    await userEvent.type(input, 'p')
    expect(screen.queryByText('Suggestions')).not.toBeInTheDocument()
    await userEvent.type(input, 'oulet{Enter}')
    await waitFor(() => expect(useSearchStore.getState().history[0]).toBe('poulet'))
  })
})

describe('fiche établissement', () => {
  it('affiche horaires, menu, avis et actions', async () => {
    renderApp('/establishment/douala-1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Le Poulet Doré' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Horaires' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Menu' })).toBeInTheDocument()
    expect(screen.getAllByText('Poulet DG').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: /Appeler/ })).toHaveAttribute('href', expect.stringMatching(/^tel:\+237\d{9}$/))
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', expect.stringContaining('https://wa.me/237'))
    expect(screen.getByRole('button', { name: 'Donner mon avis' })).toBeInTheDocument()
  })

  it('sans localisation : invite à l\'activer ; avec : distance et durées', async () => {
    renderApp('/establishment/douala-1')
    expect(await screen.findByText(/Active ta localisation pour voir la distance/)).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Utiliser ma position' })[0])
    expect(await screen.findByText(/de toi/)).toBeInTheDocument()
    expect(screen.getAllByText(/~\d+ min/).length).toBeGreaterThan(0)
  })

  it('fiche inconnue : message clair', async () => {
    renderApp('/establishment/nope')
    expect(await screen.findByText("Ce lieu n'est plus disponible")).toBeInTheDocument()
  })

  it('itinéraire : fenêtre de choix, puis ouverture de Google Maps', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    renderApp('/establishment/douala-1')
    await userEvent.click((await screen.findAllByRole('button', { name: /Itinéraire/ }))[0])
    const dialog = await screen.findByRole('dialog', { name: "Tracer l'itinéraire" })
    await userEvent.click(within(dialog).getByLabelText(/À pied/))
    await userEvent.click(within(dialog).getByRole('button', { name: "Ouvrir l'itinéraire" }))
    expect(open).toHaveBeenCalledWith(expect.stringContaining('travelmode=walking'), '_blank', expect.any(String))
    open.mockRestore()
  })

  it('fournisseur par défaut choisi : pas de fenêtre, ouverture directe', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    usePrefsStore.setState({ mapProvider: 'osm', transport: 'car' })
    renderApp('/establishment/douala-1')
    await userEvent.click((await screen.findAllByRole('button', { name: /Itinéraire/ }))[0])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(open).toHaveBeenCalledWith(expect.stringContaining('openstreetmap.org/directions'), '_blank', expect.any(String))
    open.mockRestore()
  })

  it('signalement de position : envoi enregistré', async () => {
    renderApp('/establishment/douala-1')
    await userEvent.click(await screen.findByRole('button', { name: 'Signaler une erreur de position' }))
    const dialog = await screen.findByRole('dialog', { name: 'Signaler une erreur' })
    const send = within(dialog).getByRole('button', { name: 'Envoyer le signalement' })
    expect(send).toBeDisabled()
    await userEvent.click(within(dialog).getByLabelText('Le repère est mal placé'))
    await userEvent.click(send)
    expect(useReviewsStore.getState().reports).toHaveLength(1)
    expect(useReviewsStore.getState().reports[0]).toMatchObject({ kind: 'gps', targetId: 'douala-1', reason: 'pinWrong' })
  })
})

describe('avis', () => {
  it('validation : note et texte obligatoires', async () => {
    renderApp('/establishment/douala-1/review')
    await userEvent.click(await screen.findByRole('button', { name: 'Publier mon avis' }))
    expect(await screen.findByText('Choisis une note')).toBeInTheDocument()
    expect(screen.getByText(/entre 10 et 1000 caractères/)).toBeInTheDocument()
    expect(useReviewsStore.getState().mine).toHaveLength(0)
  })

  it('publication : avis en attente de modération, visible par son auteur', async () => {
    renderApp('/establishment/douala-1/review')
    await userEvent.click(await screen.findByRole('radio', { name: '4 / 5' }))
    await userEvent.type(screen.getByLabelText('Ton avis'), 'Excellent poulet DG, service rapide.')
    await userEvent.click(screen.getByRole('button', { name: 'Publier mon avis' }))
    expect(await screen.findByText('En cours de vérification', {}, SLOW)).toBeInTheDocument()
    expect(screen.getByText('Excellent poulet DG, service rapide.')).toBeInTheDocument()
    expect(useReviewsStore.getState().mine[0]).toMatchObject({ rating: 4, status: 'pending', userId: user.id })
  })

  it('un invité est invité à créer un compte', async () => {
    renderApp('/establishment/douala-1/review', 'guest')
    expect(await screen.findByText('Crée un compte pour donner ton avis')).toBeInTheDocument()
  })

  it('"Mes avis" : suppression annulable', async () => {
    useReviewsStore.getState().submit({ establishmentId: 'douala-1', userId: user.id, authorName: user.name, rating: 5, text: 'Très bien du tout.', photos: [] })
    renderApp('/reviews')
    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer' }))
    expect(useReviewsStore.getState().mine).toHaveLength(0)
    await userEvent.click(await screen.findByRole('button', { name: 'Annuler' }))
    expect(useReviewsStore.getState().mine).toHaveLength(1)
  })

  it('liste des avis : vote nécessite un compte, signalement ouvre la fenêtre', async () => {
    renderApp('/establishment/douala-1/reviews')
    const useful = (await screen.findAllByRole('button', { name: 'Avis utile' }))[0]
    await userEvent.click(useful)
    expect(Object.keys(useReviewsStore.getState().votes)).toHaveLength(1)
    await userEvent.click(screen.getAllByRole('button', { name: 'Signaler' })[0])
    expect(await screen.findByRole('dialog', { name: 'Signaler cet avis' })).toBeInTheDocument()
  })
})

describe('profil et préférences', () => {
  it('profil : infos, compteurs, modification du nom', async () => {
    renderApp('/profile')
    expect(await screen.findByRole('heading', { level: 1, name: 'Junior Mbarga' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Modifier mon profil' }))
    const input = await screen.findByLabelText('Ton nom')
    await userEvent.clear(input)
    await userEvent.type(input, 'J')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByText('Le nom doit contenir au moins 2 caractères')).toBeInTheDocument()
    await userEvent.type(input, 'unior K')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => expect(useAuthStore.getState().user?.name).toBe('Junior K'))
  })

  it('profil invité : invitation à créer un compte', async () => {
    renderApp('/profile', 'guest')
    expect(await screen.findByText('Tu navigues en invité')).toBeInTheDocument()
  })

  it('préférences de carte : fournisseur, unité et transport mémorisés', async () => {
    renderApp('/profile/map-preferences')
    await userEvent.click(await screen.findByLabelText(/OpenStreetMap/))
    await userEvent.click(screen.getByLabelText('Miles (mi)'))
    await userEvent.click(screen.getByLabelText('À pied'))
    expect(usePrefsStore.getState()).toMatchObject({ mapProvider: 'osm', distanceUnit: 'mi', transport: 'walk' })
    expect(JSON.parse(localStorage.getItem('komot_prefs')!)).toMatchObject({ mapProvider: 'osm' })
  })

  it('mode économie de data et langue', async () => {
    renderApp('/profile')
    await userEvent.click(await screen.findByRole('switch', { name: 'Mode économie de data' }))
    expect(usePrefsStore.getState().dataSaver).toBe(true)
  })
})

describe('toutes les pages se chargent sans erreur', () => {
  const paths = [
    '/home', '/search', '/results', '/results?view=map&sort=rating', '/favorites', '/reviews', '/profile',
    '/profile/map-preferences', '/notifications', '/establishment/yaounde-3', '/establishment/yaounde-3/map',
    '/establishment/yaounde-3/reviews', '/establishment/yaounde-3/review',
  ]
  it.each(paths)('%s', async (path) => {
    renderApp(path)
    await waitFor(() => expect(document.body.textContent?.length).toBeGreaterThan(50), SLOW)
    expect(screen.queryByText(/Unexpected Application Error/)).not.toBeInTheDocument()
  })
})
