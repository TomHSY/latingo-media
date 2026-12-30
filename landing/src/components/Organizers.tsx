import { useInView } from '../hooks/useInView'
import { CONTACT_EMAIL } from '../constants'
import { HOMEPAGE_PARTNERS } from '../partners'
import SceneBackground from './SceneBackground'
import DoodleIcon, { type PartyVisual } from './DoodleIcon'

const benefits: { visual: PartyVisual; title: string; description: string }[] = [
  {
    visual: 'soleil',
    title: 'Visibilité gratuite',
    description: 'Tes soirées et stages visibles par tous les danseurs de la région.',
  },
  {
    visual: 'piment',
    title: 'Ajoute tes événements',
    description: "Crée et gère tes soirées et stages directement depuis l'app.",
  },
  {
    visual: 'coeur-bachata',
    title: 'Audience ciblée',
    description: 'Atteins les danseurs qui cherchent activement un style particulier.',
  },
  {
    visual: 'social-club-sticker',
    title: 'Réseau local',
    description: 'Rejoins les organisateurs du Sud-Ouest.',
  },
]

export default function Organizers() {
  const { ref, inView } = useInView(0.1)

  return (
    <section id="organisateurs" className="relative bg-background py-20 md:py-28 overflow-hidden">
      <SceneBackground
        src="/images/dance-coastal-sunset.png"
        imageClass="opacity-45"
        overlayClass="bg-background/55"
        topScrim
      />

      <div
        ref={ref}
        className={`relative z-10 max-w-4xl mx-auto px-4 transition-all duration-700 ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center text-balance">
          Tu organises des cours, des stages ou des soirées ?
        </h2>
        <p className="text-secondary-text text-center mb-6 max-w-2xl mx-auto text-lg">
          LatinGo centralise la demande des danseurs locaux. Référence tes événements
          gratuitement et touche une communauté qui cherche où sortir ce week-end.
        </p>
        <p className="text-hot font-bold text-xl md:text-2xl text-center mb-4">
          Des organisateurs locaux nous ont déjà rejoints.
        </p>
        <p className="text-secondary-text text-center mb-12">
          Parmi eux :{' '}
          {HOMEPAGE_PARTNERS.map((partner, index) => (
            <span key={partner.id}>
              {index > 0 ? ' · ' : null}
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-hot font-semibold hover:underline"
              >
                {partner.name}
              </a>
            </span>
          ))}
        </p>

        <div className="grid sm:grid-cols-2 gap-5 mb-12">
          {benefits.map((item) => (
            <div
              key={item.title}
              className="bg-background/95 border border-border rounded-2xl p-6 flex gap-4 items-center"
            >
              <div className="w-[4.5rem] h-[4.5rem] sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
                <DoodleIcon name={item.visual} size="feature" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-secondary-text">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center space-y-4">
          <p className="text-primary-text font-medium text-lg">
            Crée tes événements dans l'app — c'est gratuit.{' '}
            <a href="#telecharger" className="text-hot hover:underline">
              Télécharger
            </a>
          </p>
          <p className="text-secondary-text text-sm">
            Une question ?{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Organisateur LatinGo`}
              data-event="organizer_contact"
              className="text-hot hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}