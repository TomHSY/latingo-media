import React from 'react'

void React.createElement

import type { RegionalStagesModel, SeriesPageModel, WeekendPageModel } from '../build-model'
import { MysteryDownloadCard, SeoEventCard } from '../components/SeoCards'
import { SeoFooterNav } from '../components/SeoFooterNav'
import { SeoHeader, SeoShell } from '../components/SeoShell'
import { SITE_ORIGIN } from '../config'
import { formatParisDateTime } from '../text'

type Base = { updatedAt: string; cssHref: string }

export function RegionalStagesPage({
  model,
  updatedAt,
  cssHref,
}: Base & { model: RegionalStagesModel }) {
  const title = 'Stages salsa, bachata et kizomba du Sud-Ouest'
  const canonical = `${SITE_ORIGIN}${model.path}`
  const description =
    'Stages et festivals SBK à venir dans le Pays Basque, les Landes et le Béarn — LatinGo.'
  const remainder = model.total - model.events.length

  return (
    <SeoShell
      style="salsa"
      cssHref={cssHref}
      title={title}
      description={description}
      canonical={canonical}
      jsonLd={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: title,
        numberOfItems: model.events.length,
        itemListElement: model.events.map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: e.title.trim(),
          url: `${SITE_ORIGIN}${e.wwwPath}`,
        })),
      }}
    >
      <main className="max-w-6xl mx-auto px-4 py-10">
        <SeoHeader
          cityName="Sud-Ouest"
          title={title}
          intro="LatinGo recense les stages et festivals salsa, bachata et kizomba du Sud-Ouest. Dates à venir ci-dessous."
          stats={`${model.total} stage${model.total > 1 ? 's' : ''} à venir.`}
          updatedAt={updatedAt}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {model.events.map((e) => (
            <SeoEventCard
              key={e.id}
              event={e}
              town={e.assignment.listedCity.name}
            />
          ))}
          <MysteryDownloadCard count={remainder} label="stages" />
        </div>
        <SeoFooterNav />
      </main>
    </SeoShell>
  )
}

export function WeekendPage({ page, updatedAt, cssHref }: Base & { page: WeekendPageModel }) {
  const isRegional = page.cityName == null
  const title = isRegional
    ? 'Agenda SBK ce week-end — Sud-Ouest'
    : `Soirées SBK ce week-end à ${page.cityName}`
  const canonical = `${SITE_ORIGIN}${page.path}`
  const description = isRegional
    ? 'Soirées salsa, bachata et kizomba ce week-end dans le Sud-Ouest — LatinGo.'
    : `Où danser ce week-end à ${page.cityName} ? Soirées SBK sur LatinGo.`

  return (
    <SeoShell
      style="salsa"
      cssHref={cssHref}
      title={title}
      description={description}
      canonical={canonical}
      jsonLd={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: title,
        numberOfItems: page.events.length,
        itemListElement: page.events.map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: e.title.trim(),
          url: `${SITE_ORIGIN}${e.wwwPath}`,
        })),
      }}
    >
      <main className="max-w-6xl mx-auto px-4 py-10">
        <SeoHeader
          cityName={page.cityName ?? 'Sud-Ouest'}
          title={title}
          intro={
            isRegional
              ? 'Les soirées et stages SBK prévus ce week-end dans la région LatinGo.'
              : `Les soirées et stages à ${page.cityName} pour ce week-end.`
          }
          stats={`${page.events.length} événement${page.events.length > 1 ? 's' : ''}.`}
          updatedAt={updatedAt}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {page.events.map((e) => (
            <SeoEventCard key={e.id} event={e} town={e.assignment.listedCity.name} />
          ))}
        </div>
        <SeoFooterNav />
      </main>
    </SeoShell>
  )
}

export function SeriesPage({ page, updatedAt, cssHref }: Base & { page: SeriesPageModel }) {
  const title = page.title
  const canonical = `${SITE_ORIGIN}${page.path}`
  const upcoming = page.events.filter((e) => !e.isPast)
  const past = page.events.filter((e) => e.isPast)

  return (
    <SeoShell
      style="salsa"
      cssHref={cssHref}
      title={`${title} — ${page.cityName}`}
      description={`Série d'événements ${title} à ${page.cityName} — calendrier LatinGo.`}
      canonical={canonical}
      jsonLd={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: title,
        numberOfItems: page.events.length,
        itemListElement: page.events.map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: e.title.trim(),
          url: `${SITE_ORIGIN}${e.wwwPath}`,
        })),
      }}
    >
      <main className="max-w-3xl mx-auto px-4 py-10">
        <SeoHeader
          cityName={page.cityName}
          title={title}
          intro="Soirée récurrente référencée sur LatinGo — prochaines dates et historique."
          stats={`${page.events.length} dates référencées.`}
          updatedAt={updatedAt}
        />
        {upcoming.length > 0 ? (
          <section className="mb-8">
            <h2 className="text-lg font-bold mb-3">À venir</h2>
            <ul className="space-y-2">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <a href={e.wwwPath} className="text-hot hover:underline font-medium">
                    {formatParisDateTime(e.startDatetime)} — {e.title.trim()}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {past.length > 0 ? (
          <details className="mb-8">
            <summary className="cursor-pointer font-semibold text-secondary-text">
              Dates passées ({past.length})
            </summary>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {past.slice(-12).map((e) => (
                <li key={e.id}>
                  <a href={e.wwwPath} className="hover:text-hot">
                    {formatParisDateTime(e.startDatetime)} — {e.title.trim()}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        <a
          href="#"
          data-download
          className="inline-block bg-hot text-white font-bold px-8 py-3 rounded-full hover:bg-peach transition-colors"
        >
          Télécharger LatinGo
        </a>
        <SeoFooterNav />
      </main>
    </SeoShell>
  )
}