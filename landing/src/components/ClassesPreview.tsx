import { useInView } from '../hooks/useInView'
import { classesPreview } from '../data/classes-preview'

export default function ClassesPreview() {
  const { ref, inView } = useInView(0.1)
  if (classesPreview.length === 0) return null

  return (
    <section className="bg-background py-10 md:py-12 border-b border-border">
      <div
        ref={ref}
        className={`max-w-3xl mx-auto px-4 transition-all duration-700 ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <h2 className="text-xl md:text-2xl font-bold mb-2 text-center">Cours cette semaine</h2>
        <p className="text-secondary-text text-center text-sm mb-8">
          Un aperçu — le planning complet est dans l&apos;app.
        </p>
        <ul className="space-y-3">
          {classesPreview.map((item) => (
            <li
              key={item.id}
              className="bg-surface border border-border rounded-xl px-4 py-3 md:px-5 md:py-4"
            >
              <p className="font-bold">{item.title}</p>
              <p className="text-secondary-text text-sm">
                {item.city}
                {item.scheduleLabel ? ` · ${item.scheduleLabel}` : ''}
              </p>
              {item.schoolName ? (
                <p className="text-muted text-sm mt-0.5">{item.schoolName}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}