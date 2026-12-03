type BrandLogoVariant = 'gradient' | 'white' | 'couple' | 'couple-color' | 'lockup'

const SRC: Record<BrandLogoVariant, string> = {
  gradient: '/images/brand/wordmark-gradient.png',
  white: '/images/brand/wordmark-white.png',
  couple: '/images/brand/logo-couple.png',
  'couple-color': '/images/brand/logo-couleur.png',
  lockup: '/images/brand/lockup-full.png',
}

type BrandLogoSize = 'nav' | 'footer' | 'hero'

const SIZE_CLASS: Record<BrandLogoVariant, Partial<Record<BrandLogoSize, string>>> = {
  gradient: {
    nav: 'h-5 sm:h-7 md:h-9 w-auto',
    footer: 'h-10 md:h-12 w-auto',
  },
  white: {
    footer: 'h-10 md:h-12 w-auto',
  },
  couple: {
    hero: 'h-28 sm:h-32 w-auto max-w-[12rem]',
  },
  'couple-color': {
    hero: 'h-20 sm:h-24 w-auto',
  },
  lockup: {
    hero: 'h-24 sm:h-28 md:h-32 w-auto max-w-[min(100%,28rem)]',
    footer: 'h-16 sm:h-20 md:h-[5.5rem] w-auto max-w-[min(100%,24rem)]',
  },
}

interface BrandLogoProps {
  variant?: BrandLogoVariant
  size?: BrandLogoSize
  className?: string
}

export default function BrandLogo({
  variant = 'gradient',
  size = 'nav',
  className = '',
}: BrandLogoProps) {
  const heightClass = SIZE_CLASS[variant][size] ?? SIZE_CLASS[variant].nav ?? 'h-10 w-auto'

  return (
    <img
      src={SRC[variant]}
      alt="LatinGo — l'appli des danseurs SBK"
      className={`${heightClass} object-contain ${className}`}
      decoding="async"
    />
  )
}