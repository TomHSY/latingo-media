export type LandingDoodle =
  | 'notes'
  | 'stars'
  | 'sun'
  | 'pin'
  | 'couple'
  | 'heart'
  | 'drum'
  | 'pin-location'
  | 'social-club'

export type LandingSticker =
  | 'sms-sbk'
  | 'sms-salsa'
  | 'sms-bachata'
  | 'soy-sbk'
  | 'musique'
  | 'logo-rond'
  | 'couple-dark'
  | 'couple-light'
  | 'cha'
  | '100-so'
  | 'coeur-salsa'
  | 'coeur-bachata'
  | 'piment'
  | 'soleil'
  | 'social-club-sticker'

export type PartyVisual = LandingDoodle | LandingSticker

const DOODLE_FILES: Record<LandingDoodle, string> = {
  notes: '/images/doodles/notes.png',
  stars: '/images/doodles/stars-burst.png',
  sun: '/images/doodles/sun-spiral.png',
  pin: '/images/pin.png',
  couple: '/images/doodles/couple-white.png',
  heart: '/images/doodles/heart-filled.png',
  drum: '/images/doodles/drum.png',
  'pin-location': '/images/doodles/pin-location.png',
  'social-club': '/images/doodles/social-club.png',
}

const STICKER_FILES: Record<LandingSticker, string> = {
  'sms-sbk': '/images/stickers/SMSsbk.png',
  'sms-salsa': '/images/stickers/SMSsalsa.png',
  'sms-bachata': '/images/stickers/SMSbachata.png',
  'soy-sbk': '/images/stickers/SoySBK.png',
  musique: '/images/stickers/Musique.png',
  'logo-rond': '/images/stickers/LogoRond.png',
  'couple-dark': '/images/stickers/CoupleD.png',
  'couple-light': '/images/stickers/CoupleBlanc.png',
  cha: '/images/stickers/cha-degrade.png',
  '100-so': '/images/stickers/100so.png',
  'coeur-salsa': '/images/stickers/CoeurSalsa.png',
  'coeur-bachata': '/images/stickers/CoeurBachata.png',
  piment: '/images/stickers/pimentRouge.png',
  soleil: '/images/stickers/SoleilRouge.png',
  'social-club-sticker': '/images/stickers/social-club-color.png',
}

const DOODLE_SIZES = {
  sm: 'h-9 w-auto',
  md: 'h-14 w-auto',
  lg: 'h-20 w-auto',
  xl: 'h-32 sm:h-40 w-auto',
} as const

const STICKER_SIZES = {
  sm: 'h-14 w-auto',
  md: 'h-16 w-auto',
  lg: 'h-20 w-auto',
  xl: 'h-32 sm:h-40 w-auto',
  feature: 'h-[4.5rem] sm:h-24 w-auto',
  sms: 'w-[min(100%,20rem)] sm:w-[22rem] h-auto',
  wide: 'w-48 sm:w-56 h-auto',
} as const

export type VisualSize = keyof typeof DOODLE_SIZES | keyof typeof STICKER_SIZES

function isSticker(name: PartyVisual): name is LandingSticker {
  return name in STICKER_FILES
}

interface DoodleIconProps {
  name: PartyVisual
  size?: VisualSize
  className?: string
  label?: string
  /** Load immediately (above-the-fold hero doodles). */
  priority?: boolean
}

export default function DoodleIcon({
  name,
  size = 'md',
  className = '',
  label = '',
  priority = false,
}: DoodleIconProps) {
  const src = isSticker(name) ? STICKER_FILES[name] : DOODLE_FILES[name]
  const sizeClass = isSticker(name)
    ? (STICKER_SIZES[size as keyof typeof STICKER_SIZES] ?? STICKER_SIZES.md)
    : (DOODLE_SIZES[size as keyof typeof DOODLE_SIZES] ?? DOODLE_SIZES.md)

  return (
    <img
      src={src}
      alt={label}
      aria-hidden={!label}
      className={`${sizeClass} object-contain object-center shrink-0 ${className}`}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
    />
  )
}