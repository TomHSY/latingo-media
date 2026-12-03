import { useScrollSpy } from '../hooks/useScrollSpy'
import BrandLogo from './BrandLogo'
import DownloadCta from './DownloadCta'

export default function Navbar() {
  const scrolled = useScrollSpy(50)

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-background/95 backdrop-blur-md border-b border-border'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-3">
        <a href="#" className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <img
            src="/images/pin.png"
            alt=""
            className="h-11 sm:h-12 md:h-14 w-auto shrink-0 drop-shadow-md"
            aria-hidden
          />
          <BrandLogo variant="gradient" size="nav" className="drop-shadow-sm" />
        </a>

        <div className="flex items-center gap-3 sm:gap-7 text-base md:text-lg shrink-0">
          <a
            href="#organisateurs"
            className="hidden sm:inline text-secondary-text hover:text-primary-text transition-colors"
          >
            Organisateurs
          </a>
          <a
            href="#faq"
            className="hidden sm:inline text-secondary-text hover:text-primary-text transition-colors"
          >
            FAQ
          </a>
          <DownloadCta
            eventName="cta_navbar_download"
            className="inline-block bg-hot text-white font-bold px-4 py-2.5 rounded-full hover:bg-peach transition-colors text-sm sm:text-base shadow-lg shadow-hot/20"
          >
            Télécharger
          </DownloadCta>
        </div>
      </div>
    </nav>
  )
}