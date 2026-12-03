import { useState, type MouseEvent, type ReactNode } from 'react'
import DownloadModal from './DownloadModal'
import { detectStore, getStoreUrl } from '../utils/store'

type Props = {
  children: ReactNode
  className?: string
  eventName: string
}

/** Store link on iOS/Android, chooser modal on desktop. */
export default function DownloadCta({ children, className, eventName }: Props) {
  const [storeHref] = useState(() => {
    const platform = detectStore()
    return platform === 'unknown' ? null : getStoreUrl(platform)
  })
  const [modalOpen, setModalOpen] = useState(false)

  const openModal = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    setModalOpen(true)
  }

  return (
    <>
      {storeHref ? (
        <a
          href={storeHref}
          target="_blank"
          rel="noopener noreferrer"
          data-event={eventName}
          className={className}
        >
          {children}
        </a>
      ) : (
        <a href="#telecharger" onClick={openModal} data-event={eventName} className={className}>
          {children}
        </a>
      )}
      <DownloadModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
