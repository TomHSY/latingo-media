import React from 'react'

void React.createElement
import type { AssignedEvent } from '../build-model'
import { SITE_ORIGIN } from '../config'
import { formatParisDateTime, publicDescription } from '../text'
import { styleChipClass } from '../../utils/style-chips'

type Props = {
  event: AssignedEvent
  updatedAt: string
  cssHref: string
}

export function EventPage({ event, updatedAt, cssHref }: Props) {
  const canonical = `${SITE_ORIGIN}${event.wwwPath}`
  const description = publicDescription(event.description)
  const town =
    event.assignment.actualTown &&
    event.assignment.actualTown !== event.assignment.listedCity.name
      ? `${event.assignment.actualTown}, près de ${event.assignment.listedCity.name}`
      : event.assignment.listedCity.name
  const locationAddress = event.address?.trim() || undefined

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title.trim(),
    startDate: event.startDatetime,
    ...(event.endDatetime ? { endDate: event.endDatetime } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: town,
      address: locationAddress
        ? {
            '@type': 'PostalAddress',
            streetAddress: locationAddress,
            addressLocality: event.assignment.listedCity.name,
            addressCountry: 'FR',
          }
        : {
            '@type': 'PostalAddress',
            addressLocality: event.assignment.listedCity.name,
            addressCountry: 'FR',
          },
    },
    description: description || undefined,
    image: event.imageUrl || undefined,
    organizer: {
      '@type': 'Organization',
      name: 'LatinGo',
      url: SITE_ORIGIN,
    },
  }

  return (
    <html lang="fr">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" href="/images/favicon-48.png" sizes="48x48" />
        <title>{`${event.title.trim()} — LatinGo`}</title>
        <meta
          name="description"
          content={
            description
              ? `${description.slice(0, 150)}`
              : `${event.title} à ${town} — LatinGo`
          }
        />
        <link rel="canonical" href={canonical} />
        <link rel="stylesheet" href={cssHref} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-background text-primary-text font-sans antialiased">
        <main className="max-w-4xl mx-auto px-4 py-8">
          <header className="flex items-center justify-between gap-4 mb-6">
            <p className="text-sm text-muted">
              <a className="text-hot hover:underline" href="/">
                LatinGo
              </a>
            </p>
            <img
              src="/images/brand/logo-couple.png"
              alt="LatinGo"
              className="h-14 sm:h-16 w-auto"
            />
          </header>

          <article className="rounded-2xl border border-border bg-surface overflow-hidden">
            <div className="aspect-[21/9] bg-raised relative overflow-hidden">
              {event.imageUrl ? (
                <img
                  src={event.imageUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted">LatinGo</div>
              )}
            </div>
            <div className="p-5 md:p-8">
              <p className="text-butter text-sm font-semibold mb-1">
                {formatParisDateTime(event.startDatetime)}
              </p>
              <h1 className="text-2xl md:text-3xl font-bold mb-3 text-balance">{event.title.trim()}</h1>
              <p className="text-secondary-text mb-1">{town}</p>
              {locationAddress ? (
                <p className="text-secondary-text text-sm mb-4">{locationAddress}</p>
              ) : (
                <div className="mb-4" />
              )}
              <div className="flex flex-wrap gap-2 mb-6">
                {event.styleLabels.map((label) => (
                  <span
                    key={label}
                    className={`text-xs px-2.5 py-1 rounded-full ${styleChipClass(label)}`}
                  >
                    {label}
                  </span>
                ))}
              </div>
              {description ? (
                <p className="text-secondary-text leading-relaxed mb-6">{description}</p>
              ) : null}
              <p className="text-muted text-sm mb-8">Mis à jour le {updatedAt}</p>
              <a
                href="#"
                data-download
                className="inline-block bg-hot text-white font-bold px-8 py-3 rounded-full hover:bg-peach transition-colors"
              >
                Télécharger LatinGo
              </a>
            </div>
          </article>
        </main>
        <script src="/js/seo-download.js" defer />
      </body>
    </html>
  )
}