interface SceneBackgroundProps {
  src: string
  imageClass?: string
  overlayClass?: string
  /** Stronger ink gradient from the top — for bright photos (sunset) */
  topScrim?: boolean
}

export default function SceneBackground({
  src,
  imageClass = 'opacity-50',
  overlayClass = 'bg-background/60',
  topScrim = false,
}: SceneBackgroundProps) {
  return (
    <>
      <img
        src={src}
        alt=""
        className={`absolute inset-0 w-full h-full object-cover ${imageClass}`}
        loading="lazy"
      />
      <div className={`absolute inset-0 ${overlayClass}`} />
      {topScrim ? (
        <div
          className="absolute inset-0 bg-photo-top-scrim pointer-events-none"
          aria-hidden="true"
        />
      ) : null}
    </>
  )
}