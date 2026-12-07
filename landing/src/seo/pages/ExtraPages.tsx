import React from 'react'

void React.createElement

import type {
  RegionalStagesModel,
  SeoNavModel,
  SeriesPageModel,
  WeekendPageModel,
} from '../build-model'
import { MysteryDownloadCard, SeoEventCard } from '../components/SeoCards'
import { SeoFooterNav } from '../components/SeoFooterNav'
import { SeoPageHero, SeoShell, SeoUpdatedFootnote } from '../components/SeoShell'
import { SITE_ORIGIN } from '../config'
import { introWithStats } from '../intro-copy'
import { displayTitle, formatParisDateTime } from '../text'

const WEEKDAY_FR = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
] as const

type Base = { updatedAt: string; cssHref: string; nav: SeoNavModel }

export function RegionalStagesPage({
  model,
  updatedAt,
  cssHref,
  nav,
}: Base & { model: RegionalStagesModel }) {
  const title = 'Stages salsa, bachata et kizomba du Sud-Ouest'
  const canonical = `${SITE_ORIGIN}${model.path}`
  const description =
    'Stages et festivals SBK à venir dans le Pays Basque, les Landes et le Béarn — LatinGo.'
  const stageRemainder = model.stageTotal - model.stageEvents.length
  const comboRemainder = model.comboTotal - model.comboEvents.length
  const allListed = [...model.stageEvents, ...model.comboEvents, ...model.festivalEvents]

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
        numberOfItems: allListed.length,
        itemListElement: allListed.map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: e.title.trim(),
          url: `${SITE_ORIGIN}${e.wwwPath}`,
        })),
      }}
    >
      <main className="max-w-6xl mx-auto px-4 py-10">
        <SeoPageHero
          cityName="Sud-Ouest"
          title={title}
          intro={introWithStats(
            'LatinGo recense les stages et festivals salsa, bachata et kizomba du Sud-Ouest. Dates à venir ci-dessous.',
            `${model.stageTotal + model.comboTotal + model.festivalTotal} événements listés`,
          )}
        />
        {model.stageEvents.length > 0 ? (
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-4">Stages</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {model.stageEvents.map((e) => (
                <SeoEventCard key={e.id} event={e} town={e.assignment.listedCity.name} />
              ))}
              <MysteryDownloadCard count={stageRemainder} label="stages" />
            </div>
          </section>
        ) : null}
        {model.comboEvents.length > 0 ? (
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-4">Soirées avec stage</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {model.comboEvents.map((e) => (
                <SeoEventCard key={e.id} event={e} town={e.assignment.listedCity.name} />
              ))}
              <MysteryDownloadCard count={comboRemainder} label="événements" />
            </div>
          </section>
        ) : null}
        {model.festivalEvents.length > 0 ? (
          <section>
            <h2 className="text-lg font-bold mb-4">Festivals</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {model.festivalEvents.map((e) => (
                <SeoEventCard key={e.id} event={e} town={e.assignment.listedCity.name} />
              ))}
            </div>
          </section>
        ) : null}
        <SeoFooterNav style="salsa" citySlug="" cityName="Sud-Ouest" nav={nav} />
        <SeoUpdatedFootnote updatedAt={updatedAt} />
      </main>
    </SeoShell>
  )
}

export function WeekendPage({
  page,
  updatedAt,
  cssHref,
  nav,
}: Base & { page: WeekendPageModel }) {
  const isRegional = page.cityName == null
  const title = isRegional
    ? 'Agenda SBK ce week-end — Sud-Ouest'
    : `Soirées SBK ce week-end à ${page.cityName}`
  const canonical = `${SITE_ORIGIN}${page.path}`
  const description = isRegional
    ? 'Soirées salsa, bachata et kizomba ce week-end dans le Sud-Ouest — LatinGo.'
    : `Où danser ce week-end à ${page.cityName} ? Soirées SBK sur LatinGo.`
  const citySlug = page.citySlug ?? ''
  const cityName = page.cityName ?? 'Sud-Ouest'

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
        <SeoPageHero
          cityName={cityName}
          title={title}
          intro={introWithStats(
            isRegional
              ? 'Les soirées et stages SBK prévus ce week-end dans la région LatinGo.'
              : `Les soirées et stages à ${page.cityName} pour ce week-end.`,
            `${page.events.length} événements listés`,
          )}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {page.events.map((e) => (
            <SeoEventCard key={e.id} event={e} town={e.assignment.listedCity.name} />
          ))}
        </div>
        <SeoFooterNav style="salsa" citySlug={citySlug} cityName={cityName} nav={nav} />
        <SeoUpdatedFootnote updatedAt={updatedAt} />
      </main>
    </SeoShell>
  )
}

export function SeriesPage({
  page,
  updatedAt,
  cssHref,
  nav,
}: Base & { page: SeriesPageModel }) {
  const title = displayTitle(page.title)
  const canonical = `${SITE_ORIGIN}${page.path}`
  const upcoming = page.events.filter((e) => !e.isPast && e.status !== 'cancelled')
  const past = page.events.filter((e) => e.isPast)
  const wd = WEEKDAY_FR[page.weekday] ?? 'jour'
  const cadence = page.cadence === 'weekly' ? 'chaque semaine' : 'chaque mois'

  return (
    <SeoShell
      style="salsa"
      cssHref={cssHref}
      title={`${title} — ${page.cityName}`}
      description={`Soirée récurrente ${title} à ${page.placeLabel}, ${page.cityName} — ${wd}, ${cadence}. Calendrier LatinGo.`}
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
        <SeoPageHero
          cityName={page.cityName}
          title={title}
          intro={introWithStats(
            `Série à ${page.placeLabel} : prochaines dates et historique sur LatinGo.`,
            `${page.events.length} dates référencées`,
          )}
        />
        {upcoming.length > 0 ? (
          <section className="mb-8">
            <h2 className="text-lg font-bold mb-3">À venir</h2>
            <ul className="space-y-2">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <a href={e.wwwPath} className="text-hot hover:underline font-medium">
                    {formatParisDateTime(e.startDatetime)} — {displayTitle(e.title)}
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
                    {formatParisDateTime(e.startDatetime)} — {displayTitle(e.title)}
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
        <SeoFooterNav
          style="salsa"
          citySlug={page.citySlug}
          cityName={page.cityName}
          nav={nav}
        />
        <SeoUpdatedFootnote updatedAt={updatedAt} />
      </main>
    </SeoShell>
  )
}