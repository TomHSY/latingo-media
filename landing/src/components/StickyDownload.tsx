import { useState } from 'react'
import { useScrollSpy } from '../hooks/useScrollSpy'
import DownloadModal from './DownloadModal'
import { detectStore, openStore } from '../utils/store'

/** Mobile-only install bar after the hero — one download path with the hero badges. */
export default function StickyDownload() {
  const pastHero = useScrollSpy(typeof window === 'undefined' ? 480 : Math.round(window.innerHeight * 0.55))
  const [modalOpen, setModalOpen] = useState(false)

  const handleClick = () => {
    const platform = detectStore()
    if (platform === 'ios' || platform === 'android') {
      openStore(platform)
      return
    }
    setModalOpen(true)
  }

  return (
    <>
      <div
        className={`md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-border bg-background/95 backdrop-blur-md px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${
          pastHero ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <button
          type="button"
          onClick={handleClick}
          data-event="cta_sticky_download"
          className="w-full bg-hot text-white font-bold py-3 rounded-full hover:bg-peach transition-colors"
        >
          Télécharger LatinGo
        </button>
      </div>
      <DownloadModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}