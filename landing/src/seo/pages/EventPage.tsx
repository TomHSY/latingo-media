import React from 'react'

void React.createElement
import type { AssignedEvent } from '../build-model'
import { SITE_ORIGIN, styleSlicePath } from '../config'
import { placeNameFromAddress } from '../place'
import { formatParisDateTime, publicDescription, schemaDateTime } from '../text'
import { styleChipClass } from '../../utils/style-chips'
import { eventTypeBucket } from '../../utils/event-types'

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
  const placeName = placeNameFromAddress(locationAddress, town)
  const typeBucket = eventTypeBucket(event.eventType)
  const eventKeywords =
    typeBucket === 'stage' || typeBucket === 'combo'
      ? ['stage', 'danse latine']
      : typeBucket === 'festival'
        ? ['festival', 'danse latine']
        : undefined

  const primaryStyle = event.styles[0] ?? 'salsa'
  const citySoireesPath = styleSlicePath(primaryStyle, event.assignment.listedCity.slug, 'soirees')

  const eventStatusUrl =
    event.status === 'cancelled'
      ? 'https://schema.org/EventCancelled'
      : event.isPast
        ? 'https://schema.org/EventScheduled'
        : 'https://schema.org/EventScheduled'

  const offers =
    event.price != null && event.price.trim()
      ? {
          '@type': 'Offer',
          price: event.price.replace(/[^\d,.]/g, '').replace(',', '.') || '0',
          priceCurrency: 'EUR',
          url: canonical,
          availability: 'https://schema.org/InStock',
        }
      : undefined

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title.trim(),
    startDate: schemaDateTime(event.startDatetime),
    ...(event.endDatetime ? { endDate: schemaDateTime(event.endDatetime) } : {}),
    eventStatus: eventStatusUrl,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: placeName,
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
    ...(eventKeywords ? { keywords: eventKeywords.join(', ') } : {}),
    image: event.imageUrl || undefined,
    ...(offers ? { offers } : {}),
    ...(event.organizerName
      ? {
          organizer: {
            '@type': 'Organization',
            name: event.organizerName,
          },
        }
      : {}),
    publisher: {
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
            <a
              href="/"
              className="inline-flex items-center justify-center text-hot hover:text-peach transition-colors -ml-1"
              aria-label="Retour à l'accueil"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M15 6l-6 6 6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <img
              src="/images/brand/wordmark-gradient.png"
              alt="LatinGo"
              className="h-9 sm:h-12 w-auto"
            />
          </header>

          {event.status === 'cancelled' ? (
            <p className="mb-4 rounded-xl border border-hot/40 bg-hot/10 px-4 py-3 text-sm font-semibold text-hot">
              Événement annulé
              {event.cancellationReason ? ` — ${event.cancellationReason}` : ''}
            </p>
          ) : null}
          {event.isPast && event.status !== 'cancelled' ? (
            <p className="mb-4 rounded-xl border border-border bg-surface/80 px-4 py-3 text-sm text-secondary-text">
              Cet événement est passé.{' '}
              <a href={citySoireesPath} className="text-hot font-semibold hover:underline">
                Voir les prochaines soirées à {event.assignment.listedCity.name}
              </a>
            </p>
          ) : null}

          <article className="rounded-2xl border border-border bg-surface overflow-hidden">
            <div className="aspect-[4/3] md:aspect-[21/9] bg-black relative overflow-hidden">
              {event.imageUrl ? (
                <img
                  src={event.imageUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-contain md:object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted bg-raised">LatinGo</div>
              )}
            </div>
            <div className="p-4 md:p-8 text-sm md:text-base">
              <p className="text-butter text-sm font-semibold mb-1">
                {formatParisDateTime(event.startDatetime)}
              </p>
              <h1 className="text-xl md:text-3xl font-bold mb-3 text-balance">{event.title.trim()}</h1>
              <p className="text-secondary-text mb-1">{town}</p>
              {locationAddress ? (
                <p className="text-secondary-text text-sm mb-4">{locationAddress}</p>
              ) : (
                <div className="mb-4" />
              )}
              {event.organizerName ? (
                <p className="text-secondary-text text-sm mb-4">Organisé par {event.organizerName}</p>
              ) : null}
              {event.price ? (
                <p className="text-secondary-text text-sm mb-4">Tarif : {event.price}</p>
              ) : null}
              <div className="flex flex-wrap gap-2 mb-6">
                {event.styleLabels.map((label) => (
                  <span
                    key={label}
                    className={`text-[11px] md:text-xs px-2 py-0.5 md:px-2.5 md:py-1 rounded-full ${styleChipClass(label)}`}
                  >
                    {label}
                  </span>
                ))}
              </div>
              {description ? (
                <p className="text-secondary-text leading-relaxed mb-6">{description}</p>
              ) : null}
              {event.seriesWwwPath ? (
                <p className="text-sm mb-6">
                  <a href={event.seriesWwwPath} className="text-hot font-semibold hover:underline">
                    Voir toutes les dates de cette série
                  </a>
                </p>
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