// Registre des icônes Komot. La plupart viennent de Lucide (lucide-react,
// licence MIT) : trait 2px, coins arrondis, rendu net à toute taille — exactement
// le style demandé par la charte. Les 3 icônes "de marque" ne sont plus dessinées
// à la main : WhatsApp vient de Simple Icons (via react-icons), le "G" Google
// est le logo officiel 4 couleurs, et le drapeau du Cameroun vient de
// country-flag-icons (tracé exact).
import type { CSSProperties, SVGProps } from 'react'
import { SiWhatsapp } from 'react-icons/si'
import { CM } from 'country-flag-icons/react/3x2'
import { GoogleLogo } from './GoogleLogo'
import {
  Home,
  Compass,
  Search,
  Heart,
  User,
  Navigation,
  Phone,
  Share2,
  Star,
  X,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Settings,
  Bell,
  SunMoon,
  Pencil,
  Eye,
  Check,
  TriangleAlert,
  SlidersHorizontal,
  ImagePlus,
  Plus,
  MapPin,
  LocateFixed,
  Crosshair,
  UtensilsCrossed,
  Sandwich,
  Disc3,
  Clock,
  CircleX,
  BadgeCheck,
  Gem,
  Globe,
  Lock,
  DoorOpen,
  PartyPopper,
  Building2,
  Trash2,
  FolderPlus,
  LogOut,
  LogIn,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Copy,
  Map,
  List,
  ArrowUpDown,
  ChevronLeft,
  ChevronUp,
  Maximize2,
  Flame,
  Sparkles,
  Tag,
  Info,
  CircleHelp,
  FileText,
  BookOpen,
  LayoutDashboard,
  ShieldCheck,
  Route,
  LayoutGrid,
  Car,
  Footprints,
  Motorbike,
  CarTaxiFront,
  Share,
  Layers,
  BellOff,
  Mail,
  type LucideIcon,
} from 'lucide-react'

export type IconName =
  | 'nav_home'
  | 'nav_explore'
  | 'nav_search'
  | 'nav_favorite'
  | 'nav_profile'
  | 'action_route'
  | 'action_call'
  | 'action_whatsapp'
  | 'action_share'
  | 'action_star'
  | 'action_close'
  | 'action_back'
  | 'action_chevron_right'
  | 'action_chevron_down'
  | 'action_more'
  | 'action_settings'
  | 'action_notification'
  | 'action_theme'
  | 'action_edit'
  | 'action_view'
  | 'action_check'
  | 'action_warning'
  | 'action_filter'
  | 'action_google'
  | 'action_add_photo'
  | 'action_plus'
  | 'gps_pin'
  | 'gps_recenter'
  | 'gps_coordinates'
  | 'gps_my_position'
  | 'category_restaurant'
  | 'category_snack'
  | 'category_club'
  | 'status_open'
  | 'status_closed'
  | 'status_verified'
  | 'pro_diamond'
  | 'system_cameroon'
  | 'system_clock'
  | 'system_globe'
  | 'system_lock'
  | 'system_bell'
  | 'system_door'
  | 'system_confetti'
  | 'admin_establishment'
  | 'transport_car'
  | 'transport_walk'
  | 'transport_moto'
  | 'transport_taxi'
  | 'action_share_native'
  | 'system_layers'
  | 'system_bell_off'
  | 'system_mail'
  | 'action_delete'
  | 'action_list_add'
  | 'action_logout'
  | 'action_login'
  | 'action_thumb_up'
  | 'action_thumb_down'
  | 'action_flag'
  | 'action_copy'
  | 'action_map'
  | 'action_list'
  | 'action_sort'
  | 'action_chevron_left'
  | 'action_chevron_up'
  | 'action_expand'
  | 'status_trending'
  | 'status_new'
  | 'status_promo'
  | 'system_info'
  | 'system_help'
  | 'system_file'
  | 'system_menu_book'
  | 'system_dashboard'
  | 'system_shield'
  | 'gps_distance'
  | 'category_all'

// Icônes génériques → composant Lucide correspondant.
const LUCIDE: Partial<Record<IconName, LucideIcon>> = {
  nav_home: Home,
  nav_explore: Compass,
  nav_search: Search,
  nav_favorite: Heart,
  nav_profile: User,
  action_route: Navigation,
  action_call: Phone,
  action_share: Share2,
  action_star: Star,
  action_close: X,
  action_back: ArrowLeft,
  action_chevron_right: ChevronRight,
  action_chevron_down: ChevronDown,
  action_more: MoreHorizontal,
  action_settings: Settings,
  action_notification: Bell,
  action_theme: SunMoon,
  action_edit: Pencil,
  action_view: Eye,
  action_check: Check,
  action_warning: TriangleAlert,
  action_filter: SlidersHorizontal,
  action_add_photo: ImagePlus,
  action_plus: Plus,
  gps_pin: MapPin,
  gps_recenter: LocateFixed,
  gps_coordinates: Crosshair,
  gps_my_position: LocateFixed,
  category_restaurant: UtensilsCrossed,
  category_snack: Sandwich,
  category_club: Disc3,
  status_open: Clock,
  status_closed: CircleX,
  status_verified: BadgeCheck,
  pro_diamond: Gem,
  system_clock: Clock,
  system_globe: Globe,
  system_lock: Lock,
  system_bell: Bell,
  system_door: DoorOpen,
  system_confetti: PartyPopper,
  admin_establishment: Building2,
  transport_car: Car,
  transport_walk: Footprints,
  transport_moto: Motorbike,
  transport_taxi: CarTaxiFront,
  action_share_native: Share,
  system_layers: Layers,
  system_bell_off: BellOff,
  system_mail: Mail,
  action_delete: Trash2,
  action_list_add: FolderPlus,
  action_logout: LogOut,
  action_login: LogIn,
  action_thumb_up: ThumbsUp,
  action_thumb_down: ThumbsDown,
  action_flag: Flag,
  action_copy: Copy,
  action_map: Map,
  action_list: List,
  action_sort: ArrowUpDown,
  action_chevron_left: ChevronLeft,
  action_chevron_up: ChevronUp,
  action_expand: Maximize2,
  status_trending: Flame,
  status_new: Sparkles,
  status_promo: Tag,
  system_info: Info,
  system_help: CircleHelp,
  system_file: FileText,
  system_menu_book: BookOpen,
  system_dashboard: LayoutDashboard,
  system_shield: ShieldCheck,
  gps_distance: Route,
  category_all: LayoutGrid,
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'color' | 'strokeWidth'> {
  name: IconName
  size?: number
  variant?: 'outline' | 'filled'
  color?: string
  strokeWidth?: number
}

/** Icône Komot : trait 2px par défaut, coins arrondis, hérite de la couleur du
 * texte parent (currentColor) sauf si `color` la fixe. `variant="filled"`
 * ajoute un remplissage (utile pour un cœur ou une étoile actifs). */
export function Icon({
  name,
  size = 24,
  variant = 'outline',
  color,
  strokeWidth = 2,
  className,
  style,
}: IconProps) {
  const Lucide = LUCIDE[name]
  const colorStyle = color ? { color, ...style } : style

  if (Lucide) {
    return (
      <Lucide
        size={size}
        strokeWidth={strokeWidth}
        fill={variant === 'filled' ? 'currentColor' : 'none'}
        className={className}
        style={colorStyle}
        aria-hidden="true"
      />
    )
  }

  // Icônes de marque : composants dédiés (pas de trait Lucide)
  if (name === 'action_whatsapp') {
    return <SiWhatsapp size={size} className={className} style={{ color: color ?? '#25D366', ...style }} aria-hidden="true" />
  }
  if (name === 'action_google') {
    return <GoogleLogo size={size} className={className} />
  }
  if (name === 'system_cameroon') {
    const flagStyle: CSSProperties = { width: size * 1.5, height: size, borderRadius: 3, ...style }
    return <CM className={className} style={flagStyle} aria-hidden="true" />
  }
  return null
}
