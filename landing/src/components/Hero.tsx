import { useInView } from '../hooks/useInView'
import StoreButtons from './StoreButtons'
import BrandLogo from './BrandLogo'

export default function Hero() {
  const { ref, inView } = useInView(0.1)

  return (
    <section
      id="telecharger"
      className="relative min-h-screen md:min-h-[88vh] flex items-center justify-center overflow-hidden"
    >
      <img
        src="/images/hero-dance.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-background/55" />
      <div className="absolute inset-0 bg-hero-scrim" />

      <div
        ref={ref}
        className={`relative z-10 max-w-2xl mx-auto px-4 pt-24 pb-12 md:pt-32 md:pb-16 text-center transition-all duration-700 ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <BrandLogo variant="lockup" size="hero" className="mx-auto mb-6 drop-shadow-md" />

        <h1 className="font-sans text-lg md:text-xl text-secondary-text font-normal leading-snug mb-3 text-balance">
          Tous les cours et soirées salsa, bachata et kizomba du Sud-Ouest, en une seule app
        </h1>
        <p className="text-hot font-bold text-base md:text-lg mb-1">
          3 secondes pour savoir où sortir ce soir.
        </p>
        <p className="text-secondary-text text-sm md:text-base mb-8">
          Et où prendre un cours ou un stage cette semaine.
        </p>

        <StoreButtons eventPrefix="cta_hero" />
      </div>
    </section>
  )
}