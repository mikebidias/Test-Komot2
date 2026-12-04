# Komot PWA — Phase 0 (socle)

Stack : React 18 + Vite + TypeScript, Tailwind v4 + CSS variables, Zustand, React Router v6,
react-i18next (FR/EN), vite-plugin-pwa. Backend **mocké** (`src/mocks/data.ts`).

## Lancer
    npm install
    npm run dev      # développement
    npm run build    # build de production + service worker + manifest

## Ce que contient la Phase 0
- `src/core/theme/` : tokens CSS Komot (light/dark), `ThemeProvider` (suit le système, persistance localStorage)
- `src/core/i18n.ts` + `src/locales/{fr,en}.json` : bilingue, français par défaut, persistance localStorage
- `src/shared/icons/registry.tsx` : composant `<Icon name="gps_pin" />` (SVG maison, aucun emoji).
  38 icônes sur 82 pour l'instant (nav, actions, GPS, catégories, statuts) ; les autres s'ajoutent
  dans `PATHS` selon le même gabarit.
- `src/components/ui/` : Button, Input, Chip, Badge (les autres composants du brief arrivent avec les écrans qui en ont besoin)
- `src/stores/authStore.ts` : auth simulée (téléphone + n'importe quel code à 6 chiffres, Google simulé, mode invité)
- `src/router.tsx` : toutes les routes existent ; les écrans des phases suivantes sont des `PlaceholderPage`
- `src/features/auth/` : Landing publique + Auth Gateway (fonctionnels)
- `src/assets/branding/` : logos et icônes d'origine, **non modifiés** (pleine résolution).
  `public/icons/` contient uniquement les redimensionnements PWA (192/512, maskable, apple-touch).

## Photos
Placeholders via `https://picsum.photos/seed/{seed}/800/600` (voir `mocks/data.ts`, fonction `seedImage`).
Pour passer aux vraies photos : remplacer `seedImage()` par l'URL réelle de chaque établissement.

## Reste à faire (phases suivantes)
Écrans connexion/inscription/Pro (Phase 1), onboarding (2), écrans utilisateur (3), établissement (4),
Pro+ (5), admin (6), pages utilitaires (7), polish + Lighthouse (8).

## Phase 1 — Écrans publics (fait)
- **Landing** (`/`) : logo intégré, tout le contenu du brief, footer complet avec liens fonctionnels (les pages légales/contact pointent vers des `PlaceholderPage` Phase 7).
- **Auth Gateway** (`/auth`) : les 4 options.
- **Connexion** (`/login`) et **Inscription** (`/signup`) : téléphone + OTP (6 champs, collage du code, renvoi avec minuteur) ou **Google simulé**. L'inscription enchaîne sur l'étape profil (nom, email, ville, photo) puis `/onboarding` (Phase 2).
- **Inscription Pro** (`/pro/onboarding`) : 6 étapes + confirmation — bienvenue, compte (téléphone/OTP ou Google), informations, **localisation GPS** (3 méthodes : GPS auto, carte Leaflet/OpenStreetMap avec repère déplaçable, saisie manuelle avec validation des bornes), détails (horaires jour par jour, prix, description, photos), récapitulatif + CGU pro. Le compte passe en rôle "pro" seulement à la soumission — l'upsell Pro+ n'apparaît qu'après, jamais pendant l'inscription gratuite.
- **Mode invité** : bandeau discret sur les écrans utilisateur (`GuestBanner`), fermable, avec incitation à créer un compte.
- Nouveaux composants : `Logo`, `OtpInput`, `PhoneInput` (format camerounais + validation), `Select`, `Textarea`, `Checkbox`, `SegmentedControl`, `Stepper`, `ImageUpload`, `LocationPicker` (Leaflet/OpenStreetMap, sans dépendance aux icônes PNG par défaut).
- Comptes de démonstration sur l'écran de connexion pour atteindre directement le dashboard Pro ou l'admin sans repasser par tout le flux.

### Limites connues de cette phase
- Le bundle JS n'est pas encore découpé (`chunkSizeWarningLimit`) — prévu en Phase 8 (polish/perf).
- Les pages légales et le contact sont des `PlaceholderPage` (Phase 7).
- Les icônes du registre restent le sous-ensemble de la Phase 0 + `action_google`, `action_add_photo`, `action_plus`, `gps_my_position`.

## Phase 2 — Onboarding (fait)
- `/onboarding` : bienvenue → `/onboarding/city` (choix Douala/Yaoundé, compteur de lieux issu des données mockées, met à jour le profil) → `/onboarding/interests` (catégories multi-select, au moins une requise) → `/onboarding/location` (vraie demande `navigator.geolocation`, "Plus tard" possible) → `/onboarding/notifications` (vraie demande `Notification.requestPermission`, "Plus tard" possible) → `/onboarding/done` → `/home`.
- Indicateur de progression à points (5 étapes visibles, l'écran "Terminé" n'en fait pas partie).
- Nouveau store `usePrefsStore` (`src/stores/prefsStore.ts`) : centres d'intérêt et permissions persistés en localStorage, indépendant du compte (utile aussi pour le mode invité).
- Nouvelles icônes : `system_bell`, `system_door`, `system_confetti`.

## Correctif — Système d'icônes (après retour sur la qualité)
Les tracés SVG dessinés à la main en Phase 0 manquaient de précision. Ils sont
remplacés par **Lucide** (`lucide-react`, licence MIT) : trait 2px, coins
arrondis, rendu net à toute taille — le standard utilisé par la plupart des
produits modernes (Figma, Notion, Linear...).

- L'API du composant `<Icon name="gps_pin" />` n'a pas changé : aucun autre
  fichier n'a eu besoin d'être modifié.
- Seules 3 icônes restent des tracés maison, faute d'équivalent générique :
  `action_whatsapp`, `action_google`, `system_cameroon` (drapeau).
- Prop `strokeWidth` maintenant ajustable (`<Icon name="..." strokeWidth={3} />`),
  défaut à 2 comme avant.
- Catalogue complet et aperçu de toutes les icônes : https://lucide.dev/icons
- Si une icône précise ne te convient pas une fois vue dans l'app, dis-moi
  laquelle et je la remplace par une autre icône Lucide ou j'en dessine une
  sur mesure — plus simple à juger sur quelques icônes précises que sur
  l'ensemble du set.

## Correctif — Icônes de marque (WhatsApp, Google, drapeau Cameroun)
Plus aucune de ces 3 icônes n'est dessinée à la main :
- **WhatsApp** : logo officiel via Simple Icons (`react-icons/si`), vert de marque `#25D366` par défaut, ou la couleur passée en prop `color`.
- **Google** : logo "G" officiel en 4 couleurs (`src/shared/icons/GoogleLogo.tsx`), conforme aux consignes de marque de Google pour les boutons de connexion.
- **Drapeau du Cameroun** : tracé exact fourni par `country-flag-icons` (vert/rouge/jaune + étoile), affiché en ratio 3:2 avec coins légèrement arrondis.
L'API reste `<Icon name="action_whatsapp" />`, `<Icon name="action_google" />`, `<Icon name="system_cameroon" />`.

## Correctif — Favicon déformé
**Cause** : `fav_ico.png` fourni est au format 16:9 (1698×926, cercle au centre d'un fond transparent). Il avait été réduit directement en 64×64 carré, ce qui écrasait le cercle en ovale.
**Correction** : recadrage carré centré sur le cercle (master pleine résolution conservé dans `src/assets/branding/trimmed/favicon_square.png`), puis génération de `public/favicon.ico` (16/32/48) et des PNG 16, 32, 48, 96, 192. Coins transparents, bords antialiasés.
`index.html` référence maintenant ces fichiers ; l'icône écran d'accueil iPhone (`apple-touch-icon.png`, 180×180) est générée depuis l'image carrée plein cadre, et les fichiers du modèle Vite (`favicon.svg`, `icons.svg`) ont été supprimés.
Astuce : les navigateurs mettent les favicons en cache. Après mise à jour, faire Ctrl+F5 (PC) ou fermer/rouvrir l'onglet, voire supprimer le site de l'écran d'accueil et le rajouter (mobile).

## Phase 3 — Écrans utilisateur (fait)

### Navigation
- **Cadre de l'app** (`components/layout/AppShell.tsx`) : barre du haut (logo, recherche, ville, notifications, profil), barre latérale (icônes seules de 600 à 899 px, complète dès 900 px, avec bascule thème/langue), navigation basse sous 600 px. Les breakpoints Tailwind sont alignés sur le brief (md = 600 px, lg = 900 px, xl = 1200 px).
- Sans compte ni mode invité, toute page de l'app renvoie vers la landing.
- Routes : `/home`, `/search`, `/results` (`?q=`, `?sort=`, `?view=map`), `/favorites`, `/reviews` (mes avis), `/profile`, `/profile/map-preferences`, `/notifications`, `/establishment/:id` (+ `/map`, `/reviews`, `/review`).

### Écrans
- **Accueil** : salutation selon l'heure, « Près de moi », catégories, tendances, sections par catégorie (celles choisies à l'onboarding passent en premier), états de chargement (skeletons simulés).
- **Recherche** : historique (5 max), suggestions dès 2 caractères (lieux, quartiers, catégories, plats), recherches populaires, « Autour de moi ».
- **Résultats** : liste ou carte, tri (pertinence / distance / note / prix), filtres appliqués immédiatement (panneau latéral dès 900 px, fenêtre en dessous), pagination « Charger plus », compteur, états vides. Recherche tolérante aux fautes de frappe, sur nom, quartier, catégorie et plats.
- **Fiche établissement** : galerie (carrousel ou mosaïque + visionneuse plein écran avec flèches/balayage/double-clic zoom), statut ouvert/fermé **calculé en temps réel** (y compris horaires passant minuit), distance et durées estimées, horaires, menu, ambiance, à propos, photos, aperçu des avis, mini-carte, coordonnées copiables, signalement de position, partage, appel, WhatsApp (message pré-rempli), itinéraire.
- **Itinéraire** : choix Google Maps / OpenStreetMap / carte Komot + mode de transport ; si un fournisseur par défaut est choisi dans les préférences, la fenêtre est sautée.
- **Carte plein écran** : destination, ma position, ligne à vol d'oiseau, recentrage, partage, signalement.
- **Avis** : résumé et répartition par étoiles (cliquable pour filtrer), tri, votes utile/pas utile, signalement, rédaction/modification (note, texte 10–1000 caractères, 5 photos max, brouillon enregistré automatiquement), « Mes avis » avec suppression annulable. **Un avis publié passe en « en cours de vérification »** (visible seulement de son auteur) ; la validation par l'admin arrive en Phase 6 (`reviewsStore.setStatus`).
- **Favoris** : ajout/retrait annulable depuis partout, tri, listes personnalisées (créer, renommer, supprimer, ajouter des lieux).
- **Profil** : infos, compteurs, modification, notifications (vraie demande de permission), mode sombre, langue, économie de data (réduit réellement la taille des photos), aide, légal, déconnexion. **Préférences de carte** : localisation, fournisseur, unités (km/mi), transport par défaut. « Notifications de proximité » est affiché mais désactivé (« Bientôt »).
- **Mode invité** : peut tout consulter ; favoris, avis, votes et signalements d'avis ouvrent la fenêtre « Crée un compte ».

### Ce qui est simulé (backend mocké)
- Établissements, horaires, menus, avis : `src/mocks/data.ts`. Les **coordonnées sont approximatives** (centres de quartiers) et le contenu est en français.
- Les durées de trajet sont **estimées à vol d'oiseau** (vitesses moyennes urbaines), pas un vrai calcul d'itinéraire.
- La répartition des notes par étoile est calculée pour rester cohérente avec la note moyenne et le nombre d'avis.
- Photos : `lib/images.ts` (picsum.photos). Pour les vraies photos, remplacer `photoUrl()`.
- Les signalements (avis, position GPS) sont conservés en local (`reviewsStore.reports`) — à relier au backend.

### Tests (`npm test`)
58 tests automatisés : logique (horaires de nuit, distances, recherche, filtres, liens) et parcours réels sur les routes de l'app (invité, favoris, recherche, filtres, fiche, itinéraire, avis, profil, préférences, chargement de chaque page). Les cartes Leaflet sont remplacées par des stubs dans jsdom : leur rendu visuel reste à vérifier dans un vrai navigateur.

### Corrections trouvées en testant
- Les champs sans `id`/`name` n'étaient pas reliés à leur libellé (lecteurs d'écran, clic sur le libellé) : corrigé dans `Input`, `Textarea`, `Select`, `PhoneInput`.
- `Sheet` reprenait le focus à chaque rendu du parent : on perdait le curseur après chaque lettre dans « Modifier mon profil » / « Nouvelle liste » : corrigé. Le focus revient aussi au bouton d'origine à la fermeture.

### Pas encore fait (phases suivantes)
Tirer pour actualiser, bandeau hors-ligne, notifications réelles (centre de notifications vide pour l'instant), découpage du bundle (≈ 870 Ko), audit Lighthouse (Phase 8).
