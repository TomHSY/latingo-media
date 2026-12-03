import { useInView } from '../hooks/useInView'
import DownloadCta from './DownloadCta'

type Bubble = {
  from: 'lea' | 'toi'
  text: string
  download?: boolean
}

const thread: Bubble[] = [
  { from: 'toi', text: 'On se fait un film ce soir ?' },
  { from: 'lea', text: "Je peux pas, j'ai salsa ce soir !" },
  { from: 'toi', text: "Encore une soirée ? Mais t'as vu ça où ?" },
  { from: 'lea', text: 'Sur mon radar LatinGo. Il y a une soirée à Anglet. Ça te dit ?' },
  { from: 'toi', text: "J'ai rien vu passer sur le groupe ?" },
  { from: 'lea', text: "Télécharge l'application !", download: true },
]

export default function Problem() {
  const { ref, inView } = useInView(0.1)

  return (
    <section className="bg-punch-wash py-14 md:py-20">
      <div
        ref={ref}
        className={`max-w-[520px] mx-auto px-4 transition-all duration-700 ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center text-balance">
          Tu rates des soirées. C'est normal.
        </h2>

        <div className="rounded-3xl bg-background p-4 sm:p-5 space-y-3 shadow-xl">
          {thread.map((msg, i) => {
            const mine = msg.from === 'toi'
            return (
              <div key={i} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                <span
                  className={`text-xs uppercase tracking-wide mb-1 px-1 ${
                    mine ? 'text-hot' : 'text-[#C4B4B6]'
                  }`}
                >
                  {mine ? 'Toi' : 'Léa'}
                </span>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-base leading-snug ${
                    mine
                      ? 'bg-hot text-white rounded-br-md'
                      : 'bg-white text-background rounded-bl-md'
                  }`}
                >
                  {msg.download ? (
                    <DownloadCta
                      eventName="cta_chat_link"
                      className="text-hot underline underline-offset-2"
                    >
                      {msg.text}
                    </DownloadCta>
                  ) : (
                    <p>{msg.text}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}