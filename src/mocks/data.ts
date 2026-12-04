import type {
  AppUser,
  Ambiance,
  Category,
  City,
  Establishment,
  Hours,
  MenuItem,
  Review,
} from '@/types'

// Backend mocké. À remplacer par de vrais appels API une fois le backend NestJS
// disponible. Les coordonnées sont approximatives (centres de quartiers + léger
// décalage) : elles servent uniquement à démontrer distances, carte et itinéraires.

export const NEIGHBORHOODS: Record<City, string[]> = {
  douala: ['Bonapriso', 'Akwa', 'Bonamoussadi', 'Makepe', 'Bonanjo', 'Bonabéri'],
  yaounde: ['Bastos', 'Nlongkak', 'Odza', 'Mvan', 'Centre-ville', 'Biyem-Assi'],
}

export const CITY_CENTER: Record<City, { lat: number; lng: number }> = {
  douala: { lat: 4.0511, lng: 9.7679 },
  yaounde: { lat: 3.848, lng: 11.5021 },
}

const NEIGHBORHOOD_CENTER: Record<string, { lat: number; lng: number }> = {
  Bonapriso: { lat: 4.0435, lng: 9.6966 },
  Akwa: { lat: 4.0511, lng: 9.701 },
  Bonamoussadi: { lat: 4.085, lng: 9.737 },
  Makepe: { lat: 4.077, lng: 9.744 },
  Bonanjo: { lat: 4.047, lng: 9.693 },
  Bonabéri: { lat: 4.078, lng: 9.679 },
  Bastos: { lat: 3.89, lng: 11.516 },
  Nlongkak: { lat: 3.876, lng: 11.524 },
  Odza: { lat: 3.812, lng: 11.529 },
  Mvan: { lat: 3.825, lng: 11.513 },
  'Centre-ville': { lat: 3.868, lng: 11.517 },
  'Biyem-Assi': { lat: 3.838, lng: 11.489 },
}

export const CATEGORIES: Category[] = ['restaurant', 'snack', 'club']

export const MOCK_USERS: AppUser[] = [
  { id: 'u1', name: 'Junior Mbarga', phone: '+237 6 99 12 34 56', city: 'douala', role: 'user', memberSince: '2025-03-01' },
  { id: 'u2', name: 'Aïcha Kamdem', phone: '+237 6 77 88 99 00', city: 'yaounde', role: 'pro', memberSince: '2025-01-15' },
  { id: 'u3', name: 'Admin Komot', phone: '+237 6 55 00 11 22', city: 'douala', role: 'admin', memberSince: '2024-12-01' },
]

const DOUALA_NAMES = [
  'Le Poulet Doré', 'Chez Mama Ngo', 'Le Wouri Lounge', 'Le Bistrot', 'Le Platinum', 'Le VIP Club',
  'Poulet Braisé du Wouri', 'Akwa Grill', 'Bonapriso Café', 'Le Manguier', 'Chez Tantine', 'Le Lagon Bleu',
  'Sunset Bonanjo', 'Le Braisier', 'Makepe Snack', 'La Terrasse', 'Le Night Club', 'Le Nkondo',
  'Le Petit Paris', 'Douala By Night',
]
const YAOUNDE_NAMES = [
  'Le Bastos Grill', 'Chez Fifi', 'Le Nlongkak Lounge', 'Odza Café', 'Le Mvan Snack', 'Centre-Ville Resto',
  'Biyem-Assi Braise', 'Le Cristal', 'Le Palace', 'La Corniche', 'Le Jardin', 'Le Nkolbisson',
  "L'Escale", 'Yaoundé By Night', 'Le Sable Fin',
]

const MENUS: Record<Category, MenuItem[]> = {
  restaurant: [
    { name: 'Poulet DG', price: 5000 },
    { name: 'Poulet braisé', price: 3500 },
    { name: 'Poisson braisé', price: 4000 },
    { name: 'Ndolé', price: 3000 },
    { name: 'Eru', price: 3000 },
    { name: 'Brochettes de bœuf', price: 2000 },
  ],
  snack: [
    { name: 'Brochettes de bœuf', price: 1500 },
    { name: 'Soya', price: 1000 },
    { name: 'Poisson braisé', price: 3500 },
    { name: 'Beignets haricots', price: 500 },
    { name: 'Plantain frit', price: 1000 },
    { name: 'Bière locale', price: 1000 },
  ],
  club: [
    { name: 'Bière locale', price: 1500 },
    { name: 'Cocktail maison', price: 4000 },
    { name: 'Whisky (verre)', price: 5000 },
    { name: 'Jus naturel', price: 1500 },
    { name: 'Bouteille spéciale', price: 35000 },
    { name: 'Chicha', price: 8000 },
  ],
}

const DESCRIPTIONS: Record<Category, string> = {
  restaurant:
    "{name} est un restaurant du quartier {hood}, connu pour sa cuisine camerounaise généreuse : poulet DG, poisson braisé, ndolé. Une adresse conviviale, aussi bien pour un déjeuner entre collègues que pour un dîner en famille. Le service est rapide et l'ambiance chaleureuse.",
  snack:
    '{name} est un snack-bar du quartier {hood} où l\'on vient pour les brochettes, le poisson braisé et une bière bien fraîche. Ambiance détendue, musique du moment et terrasse animée dès la fin de journée.',
  club:
    '{name} est une boîte de nuit du quartier {hood}. DJ résidents, bouteilles en service et piste de danse jusqu\'au petit matin. Les soirées du week-end affichent souvent complet : mieux vaut arriver tôt.',
}

function hoursFor(category: Category, i: number): Hours {
  const mk = (open: string, close: string, closed = false) => ({ open, close, closed })
  if (category === 'club') {
    return {
      mon: mk('21:00', '04:00', true),
      tue: mk('21:00', '04:00', true),
      wed: mk('21:00', '03:00'),
      thu: mk('21:00', '04:00'),
      fri: mk('21:00', '05:00'),
      sat: mk('21:00', '05:00'),
      sun: mk('21:00', '02:00', i % 2 === 0),
    }
  }
  if (category === 'snack') {
    const base = mk('12:00', '01:00')
    return { mon: { ...base, closed: i % 5 === 0 }, tue: base, wed: base, thu: base, fri: mk('12:00', '02:00'), sat: mk('12:00', '02:00'), sun: mk('14:00', '00:00') }
  }
  const base = mk('11:00', '23:00')
  return {
    mon: { ...base, closed: i % 5 === 0 },
    tue: base,
    wed: base,
    thu: base,
    fri: mk('11:00', '00:00'),
    sat: mk('11:00', '00:00'),
    sun: mk('12:00', '22:00'),
  }
}

function ambianceFor(category: Category, i: number): Ambiance[] {
  const out: Ambiance[] = []
  if (i % 2 === 0 || category === 'club') out.push('ac')
  if (category !== 'club' && i % 3 !== 1) out.push('terrace')
  if (category !== 'restaurant' && i % 3 === 0) out.push('live')
  if (category === 'club' || i % 4 === 0) out.push('dj')
  return out
}

function phoneFor(n: number) {
  const digits = String(600000000 + ((n + 1) * 4930271) % 99999999)
  return `+237 ${digits[0]} ${digits.slice(1, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`
}

const DAY = 86400000

function build(names: string[], city: City, offset: number): Establishment[] {
  const hoods = NEIGHBORHOODS[city]
  return names.map((name, i) => {
    const category = CATEGORIES[i % 3]
    const hood = hoods[i % hoods.length]
    const c = NEIGHBORHOOD_CENTER[hood]
    const jitter = (k: number) => (((i * 37 + k * 11) % 21) - 10) / 3000
    const phone = phoneFor(offset + i)
    return {
      id: `${city}-${i + 1}`,
      name,
      category,
      city,
      neighborhood: hood,
      address: `Rue ${100 + i * 3}, ${hood}`,
      lat: c.lat + jitter(1),
      lng: c.lng + jitter(2),
      phone,
      whatsapp: phone,
      priceRange: (((i + offset) % 3) + 1) as 1 | 2 | 3,
      rating: Math.round((3.8 + ((i * 7 + offset) % 12) / 10) * 10) / 10,
      reviewCount: 20 + i * 11 + offset * 3,
      description: DESCRIPTIONS[category].replace('{name}', name).replace('{hood}', hood),
      hours: hoursFor(category, i),
      ambiance: ambianceFor(category, i),
      menu: MENUS[category],
      photos: Array.from({ length: 6 }, (_, k) => `${city}-${i}-${k}`),
      verified: i % 3 === 0,
      pro: i % 4 === 0,
      isNew: i % 7 === 3,
      createdAt: new Date(Date.now() - (i % 7 === 3 ? 12 : 90 + i * 9) * DAY).toISOString(),
    }
  })
}

export const MOCK_ESTABLISHMENTS: Establishment[] = [
  ...build(DOUALA_NAMES, 'douala', 1),
  ...build(YAOUNDE_NAMES, 'yaounde', 2),
]

export function getEstablishment(id: string) {
  return MOCK_ESTABLISHMENTS.find((e) => e.id === id)
}

const REVIEW_TEXTS = [
  'Le meilleur endroit du quartier, ambiance chaleureuse et service rapide.',
  "Très bon rapport qualité-prix. Un peu d'attente le week-end.",
  "Ambiance au top, je reviendrai c'est sûr.",
  'Accueil très sympa, à recommander à tous mes amis.',
  'Correct sans plus, mais les prix restent raisonnables.',
  "Le patron est très accueillant et les plats sont copieux.",
  'Belle découverte ! Propre, bien situé et personnel souriant.',
]

const AUTHORS = ['Junior M.', 'Aïcha K.', 'Patrick N.', 'Sarah B.', 'Yves T.', 'Carine E.', 'Brice O.']

export const MOCK_REVIEWS: Review[] = MOCK_ESTABLISHMENTS.flatMap((est, ei) =>
  Array.from({ length: 5 + (ei % 4) }, (_, i) => ({
    id: `${est.id}-r${i}`,
    establishmentId: est.id,
    authorName: AUTHORS[(i + ei) % AUTHORS.length],
    rating: 3 + ((i + ei) % 3),
    text: REVIEW_TEXTS[(i * 2 + ei) % REVIEW_TEXTS.length],
    createdAt: new Date(Date.now() - ((i * 4 + (ei % 6) + 1) * DAY)).toISOString(),
    likes: (i * 3 + ei) % 20,
    dislikes: (i + ei) % 3,
    status: 'published' as const,
    ownerReply:
      est.pro && i === 0
        ? { text: 'Merci pour votre retour, au plaisir de vous revoir !', createdAt: new Date(Date.now() - (i * 4 + (ei % 6)) * DAY).toISOString() }
        : undefined,
  }))
)
