import { useInView } from '../hooks/useInView'
import SceneBackground from './SceneBackground'
import DoodleIcon, { type PartyVisual } from './DoodleIcon'

const features: { visual: PartyVisual; title: string; description: string }[] = [
  {
    visual: 'musique',
    title: 'Applique tes filtres',
    description: "Salsa, bachata, kizomba — et d'autres styles.",
  },
  {
    visual: 'pin',
    title: 'Explore la carte',
    description: 'Soirées, stages et cours géolocalisés autour de toi.',
  },
  {
    visual: 'stars',
    title: 'Alertes personnalisées',
    description: 'Reçois une notification quand un événement match tes critères.',
  },
  {
    visual: 'piment',
    title: 'Filtre par type',
    description: 'Soirée, stage, festival ou soirée + stage — comme dans l’app.',
  },
]

export default function Features() {
  const { ref, inView } = useInView(0.1)

  return (
    <section className="relative bg-background/40 py-14 md:py-20 overflow-hidden">
      <SceneBackground
        src="/images/dance-club-crowd.png"
        imageClass="opacity-50"
        overlayClass="bg-background/55"
      />

      <div
        ref={ref}
        className={`relative z-10 max-w-3xl mx-auto px-4 transition-all duration-700 ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center text-balance">
          Une seule app. Tous les cours et les soirées.
        </h2>

        <div className="space-y-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-surface/95 border border-border rounded-2xl p-5 md:p-6 transition-transform duration-200 hover:-translate-y-0.5 flex gap-5 items-center"
            >
              <div
                className={`shrink-0 flex items-center justify-center ${
                  feature.visual === 'pin' || feature.visual === 'stars'
                    ? 'w-24 h-24 sm:w-32 sm:h-32'
                    : 'w-[4.5rem] h-[4.5rem] sm:w-24 sm:h-24'
                }`}
              >
                <DoodleIcon
                  name={feature.visual}
                  size={feature.visual === 'pin' || feature.visual === 'stars' ? 'xl' : 'feature'}
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-lg mb-1">{feature.title}</h3>
                <p className="text-secondary-text">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}