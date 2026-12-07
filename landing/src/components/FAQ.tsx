import { useState } from 'react'
import { useInView } from '../hooks/useInView'
import { CONTACT_EMAIL } from '../constants'

const faqs = [
  {
    question: "C'est quoi SBK ?",
    answer:
      'Salsa, bachata, kizomba : c\'est le raccourci des danseurs. LatinGo couvre ces trois danses, ainsi que d\'autres styles (zouk, semba, etc.) quand ils passent dans la région.',
  },
  {
    question: "C'est gratuit ?",
    answer: "Oui, totalement gratuit pour les danseurs. Aujourd'hui et pour toujours.",
  },
  {
    question: 'Disponible sur Android et iOS ?',
    answer: 'Oui. LatinGo est disponible sur Android (Google Play) et iOS (App Store).',
  },
  {
    question: 'Comment vous trouvez les événements et les cours ?',
    answer:
      "Les organisateurs et les écoles publient leurs soirées, stages et cours dans l'app. On centralise tout pour un calendrier fiable, à jour et complet.",
  },
  {
    question: "Ma ville est-elle disponible dans l'application ?",
    answer: `On couvre le Sud-Ouest : Pays Basque, Landes, Béarn, Pau, Tarbes, Irun et Saint-Sébastien. Ta ville n'y est pas encore ? Contacte-nous à ${CONTACT_EMAIL} — on collabore avec les organisateurs locaux pour l'intégrer.`,
  },
  {
    question: "Comment ajouter mon événement en tant qu'organisateur ?",
    answer: `Télécharge l'app sur Android ou iOS, crée ton compte et ajoute tes soirées, stages ou cours directement. C'est gratuit. Pour toute question : ${CONTACT_EMAIL}.`,
  },
  {
    question: "C'est payant pour les organisateurs ?",
    answer: 'Non. Référencer tes soirées et stages sur LatinGo est entièrement gratuit.',
  },
  {
    question: 'Comment vous contacter ?',
    answer: `Écris-nous à ${CONTACT_EMAIL} — on répond rapidement.`,
  },
]

export default function FAQ() {
  const { ref, inView } = useInView(0.1)
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section id="faq" className="bg-punch-wash py-14 md:py-20">
      <div
        ref={ref}
        className={`max-w-2xl mx-auto px-4 transition-all duration-700 ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-12 text-center">Questions fréquentes</h2>

        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const open = openIndex === i
            return (
              <div
                key={faq.question}
                className={`bg-surface border rounded-xl overflow-hidden transition-colors ${
                  open ? 'border-hot/60' : 'border-border'
                }`}
              >
                <button
                  onClick={() => setOpenIndex(open ? null : i)}
                  data-event={`faq_expand_${i}`}
                  className="w-full flex items-center justify-between px-6 py-4 text-left font-medium hover:bg-raised/50 transition-colors"
                  aria-expanded={open}
                >
                  <span>{faq.question}</span>
                  <span
                    className={`text-butter text-xl ml-4 flex-shrink-0 transition-transform ${
                      open ? 'rotate-45' : ''
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    open ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="px-6 pb-4 text-secondary-text border-t border-border pt-3">
                    {faq.answer}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}