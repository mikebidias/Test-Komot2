export type UserRole = 'user' | 'pro' | 'admin'
export type City = 'douala' | 'yaounde'
export type PriceRange = 1 | 2 | 3
export type Category = 'restaurant' | 'snack' | 'club'
export type Ambiance = 'ac' | 'terrace' | 'live' | 'dj'
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
export interface DayHours {
  closed: boolean
  /** "HH:MM". Si close <= open, la fermeture est le lendemain (ex. 21:00 → 04:00). */
  open: string
  close: string
}
export type Hours = Record<DayKey, DayHours>

export interface AppUser {
  id: string
  name: string
  phone: string
  email?: string
  avatarUrl?: string
  city: City
  role: UserRole
  memberSince: string
}

export interface MenuItem {
  name: string
  /** Prix en FCFA */
  price: number
}

export interface Establishment {
  id: string
  name: string
  category: Category
  city: City
  neighborhood: string
  address: string
  lat: number
  lng: number
  phone: string
  whatsapp: string
  priceRange: PriceRange
  rating: number
  reviewCount: number
  description: string
  hours: Hours
  ambiance: Ambiance[]
  menu: MenuItem[]
  /** Graines pour les photos placeholder (voir lib/images.ts) */
  photos: string[]
  verified: boolean
  pro: boolean
  isNew: boolean
  createdAt: string
}

export type ReviewStatus = 'published' | 'pending' | 'rejected'

export interface Review {
  id: string
  establishmentId: string
  /** Renseigné uniquement pour les avis écrits dans l'app (pas les avis mockés) */
  userId?: string
  authorName: string
  rating: number
  text: string
  createdAt: string
  likes: number
  dislikes: number
  status: ReviewStatus
  /** Miniatures (data URL) ajoutées par l'auteur */
  photos?: string[]
  /** Réponse du propriétaire */
  ownerReply?: { text: string; createdAt: string }
}
