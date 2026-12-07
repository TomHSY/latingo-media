import { useInView } from '../hooks/useInView'
import { events, eventsAreStale } from '../data'
import SceneBackground from './SceneBackground'
import { formatEventWhen } from '../utils/event-dates'
import { wwwEventPath } from '../data/seo-manifest'
import { styleChipClass } from '../utils/style-chips'
import DownloadCta from './DownloadCta'
import { classesPreview, classesTotal } from '../data/classes-preview'
import DoodleIcon from './DoodleIcon'
import { eventTypeChipClass, eventTypeChipLabel } from '../utils/event-types'

export default function EventsPreview() {
  const { ref, inView } = useInView(0.1)
  const hasPreview = events.upcoming.length > 0
  const mysteryCount = Math.max(0, events.stats.totalEvents - events.upcoming.length)

  if (!hasPreview) {
    return (
      <section className="bg-surface py-10 md:py-14 border-y border-border">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-xl md:text-2xl font-bold">Cette semaine près de chez toi</h2>
          <p className="text-secondary-text">
            {eventsAreStale
              ? "L'aperçu des soirées n'est pas disponible : le fichier calendrier du site est en retard. Sur www.latingo.fr il est mis à jour chaque jour."
              : "Aucune soirée cette semaine dans l'aperçu — ouvre l'app pour tout le calendrier."}
          </p>
        </div>
      </section>
    )
  }

  const cardClass =
    'min-w-0 bg-surface/95 border border-border rounded-2xl overflow-hidden hover:border-hot/50 transition-colors h-full'

  return (
    <section className="relative bg-background/40 py-14 md:py-20 overflow-hidden">
      <SceneBackground
        src="/images/dance-social-neon.png"
        imageClass="opacity-45"
        overlayClass="bg-background/55"
      />

      <div
        ref={ref}
        className={`relative z-10 max-w-6xl mx-auto px-4 transition-all duration-700 ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">Cette semaine près de chez toi</h2>
        <div className="flex justify-center gap-10 mb-10">
          <div className="text-center">
            <p className="text-4xl md:text-5xl font-bold text-butter">{events.stats.totalEvents}</p>
            <p className="text-secondary-text text-sm md:text-base mt-1">soirées et stages sur 30 jours</p>
          </div>
          {classesTotal > 0 ? (
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-butter">{classesTotal}</p>
              <p className="text-secondary-text text-sm md:text-base mt-1">cours réguliers</p>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {events.upcoming.map((event) => {
            const href = wwwEventPath(event.id)
            const inner = (
              <article className="h-full flex flex-col">
                <div className="aspect-[4/3] bg-raised relative overflow-hidden">
                  {event.imageUrl ? (
                    <img
                      src={event.imageUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover object-center"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <DoodleIcon name="couple-dark" size="lg" />
                    </div>
                  )}
                </div>
                <div className="p-3 md:p-4 flex-1 flex flex-col">
                  <p className="text-butter text-xs md:text-sm font-semibold mb-1.5">
                    {formatEventWhen(event.startDatetime)}
                  </p>
                  <h3 className="font-bold text-sm md:text-base leading-snug mb-2 line-clamp-2 flex-1">
                    {event.title.trim()}
                  </h3>
                  {event.city ? (
                    <p className="text-secondary-text text-xs md:text-sm mb-2">{event.city}</p>
                  ) : null}
                  <div className="flex flex-wrap gap-1">
                    {eventTypeChipLabel(event.eventType) ? (
                      <span
                        className={`text-[11px] md:text-xs px-2 py-0.5 md:px-2.5 md:py-1 rounded-full ${eventTypeChipClass(event.eventType)}`}
                      >
                        {eventTypeChipLabel(event.eventType)}
                      </span>
                    ) : null}
                    {event.styles.map((style) => (
                      <span
                        key={style}
                        className={`text-[11px] md:text-xs px-2 py-0.5 md:px-2.5 md:py-1 rounded-full ${styleChipClass(style)}`}
                      >
                        {style}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            )
            return href ? (
              <a
                key={event.id}
                href={href}
                className={cardClass}
                data-event="cta_event_teaser"
              >
                {inner}
              </a>
            ) : (
              <div key={event.id} className={cardClass}>
                {inner}
              </div>
            )
          })}

          {mysteryCount > 0 ? (
            <DownloadCta
              eventName="cta_mystery_week"
              className={`${cardClass} flex flex-col items-center justify-center bg-background/95 border-white/10 text-center px-3`}
            >
              <span className="text-4xl md:text-5xl font-bold text-hot leading-none">+{mysteryCount}</span>
              <span className="mt-3 text-sm font-semibold">
                soirée{mysteryCount > 1 ? 's' : ''} dans l&apos;app
              </span>
            </DownloadCta>
          ) : null}
        </div>

        {classesPreview.length > 0 ? (
          <div className="mt-12">
            <ul className="max-w-2xl mx-auto rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
              {classesPreview.map((item) => (
                <li key={item.id} className="px-4 py-4">
                  <p className="font-bold text-butter">{item.schoolName ?? item.city}</p>
                  <p className="font-semibold mt-0.5">{item.title}</p>
                  <p className="text-secondary-text text-sm">
                    {item.city}
                    {item.scheduleLabel ? ` · ${item.scheduleLabel}` : ''}
                  </p>
                </li>
              ))}
              {classesTotal > classesPreview.length ? (
                <li>
                  <DownloadCta
                    eventName="cta_mystery_classes"
                    className="block px-4 py-4 font-bold text-hot hover:bg-hot/10"
                  >
                    +{classesTotal - classesPreview.length} cours dans l&apos;app
                  </DownloadCta>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}