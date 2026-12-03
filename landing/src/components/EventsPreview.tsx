import { useInView } from '../hooks/useInView'
import { events, eventsAreStale } from '../data'
import SceneBackground from './SceneBackground'
import { formatEventWhen } from '../utils/event-dates'
import { eventTeaserUrl } from '../constants'
import DoodleIcon from './DoodleIcon'

const styleColors: Record<string, string> = {
  Salsa: 'bg-coral/20 text-coral',
  Bachata: 'bg-[#FFB830]/20 text-[#FFB830]',
  Kizomba: 'bg-purple-500/20 text-purple-300',
  Semba: 'bg-emerald-500/20 text-emerald-300',
  Zouk: 'bg-blue-500/20 text-blue-300',
}

function styleClass(style: string): string {
  return styleColors[style] ?? 'bg-surface text-secondary-text'
}

export default function EventsPreview() {
  const { ref, inView } = useInView(0.1)
  const hasPreview = events.upcoming.length > 0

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
        <h2 className="text-2xl md:text-3xl font-bold mb-3 text-center">Cette semaine près de chez toi</h2>
        <p className="text-secondary-text text-center mb-2">
          Un aperçu en direct — calendrier mis à jour chaque semaine.
        </p>
        <p className="text-muted text-center text-sm mb-10">
          {events.stats.totalEvents} soirées sur les 30 prochains jours · clique une carte pour
          l'aperçu
        </p>

        <div className="-mx-4 flex gap-5 overflow-x-auto px-4 pb-2 snap-x snap-mandatory md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible lg:grid-cols-4">
          {events.upcoming.map((event) => (
            <a
              key={event.id}
              href={eventTeaserUrl(event.id)}
              className="w-[min(100%,19rem)] sm:w-80 shrink-0 snap-start bg-surface/95 border border-border rounded-2xl overflow-hidden md:w-auto hover:border-hot/50 transition-colors"
              data-event="cta_event_teaser"
            >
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
                <div className="p-4 md:p-5 flex-1 flex flex-col">
                  <p className="text-butter text-sm font-semibold mb-1.5">
                    {formatEventWhen(event.startDatetime)}
                  </p>
                  <h3 className="font-bold text-base leading-snug mb-2 line-clamp-2 flex-1">
                    {event.title.trim()}
                  </h3>
                  {event.city ? (
                    <p className="text-secondary-text text-sm mb-3">{event.city}</p>
                  ) : null}
                  <div className="flex flex-wrap gap-1.5">
                    {event.styles.map((style) => (
                      <span
                        key={style}
                        className={`text-xs px-2.5 py-1 rounded-full ${styleClass(style)}`}
                      >
                        {style}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}