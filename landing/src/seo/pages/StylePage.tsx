import React from 'react'

void React.createElement

import type { HubPageModel, SeoNavModel, SlicePageModel } from '../build-model'
import { ClassTimetable } from '../components/ClassTimetable'
import { MysteryDownloadCard, SeoEventCard } from '../components/SeoCards'
import { SeoFooterNav } from '../components/SeoFooterNav'
import { SeoHyperlocalBlocks } from '../components/SeoHyperlocal'
import { SeoHeader, SeoShell } from '../components/SeoShell'
import { SITE_ORIGIN, STYLE_LABELS, type DanceStyle } from '../config'
import { schemaDateTime, formatParisDateTime } from '../text'
import { styleSwitcherActiveClass, styleSwitcherIdleClass } from '../../utils/style-chips'
import { hubPageIntro, metaDescriptionFromIntro, slicePageIntro, stylePageSummary } from '../intro-copy'

type SliceProps = {
  page: SlicePageModel
  updatedAt: string
  cssHref: string
  nav: SeoNavModel
}

function siblingLabel(kind: SlicePageModel['kind'], target: 'sibling'): string {
  if (target !== 'sibling') return ''
  if (kind === 'cours') return 'Soirées'
  if (kind === 'stages') return 'Soirées'
  return 'Cours'
}

function switcher(page: SlicePageModel) {
  const stagesPath = page.kind === 'soirees' ? page.stagesSlicePath : null
  if (page.otherStyles.length === 0 && !page.siblingPath && !stagesPath) return null
  return (
    <nav className="flex flex-wrap gap-2 mb-8" aria-label="Navigation">
      <span
        className={`text-sm px-4 py-2 rounded-full border font-bold ${styleSwitcherActiveClass(page.style)}`}
      >
        {STYLE_LABELS[page.style]}
      </span>
      {page.otherStyles.map((other) => (
        <a
          key={other.style}
          href={other.path}
          className={`text-sm px-4 py-2 rounded-full border font-semibold transition-colors ${styleSwitcherIdleClass(other.style as DanceStyle)}`}
        >
          {STYLE_LABELS[other.style as DanceStyle]}
        </a>
      ))}
      {page.siblingPath ? (
        <a
          href={page.siblingPath}
          className="text-sm px-4 py-2 rounded-full border border-white/30 text-primary-text hover:border-hot"
        >
          {siblingLabel(page.kind, 'sibling')}
        </a>
      ) : null}
      {stagesPath && page.kind === 'soirees' ? (
        <a
          href={stagesPath}
          className="text-sm px-4 py-2 rounded-full border border-white/30 text-primary-text hover:border-hot"
        >
          Stages
        </a>
      ) : null}
    </nav>
  )
}

function nearbyNav(page: SlicePageModel) {
  const links = page.nearbyCities.filter((c) => c.soireesPath)
  if (links.length === 0) return null
  return (
    <nav className="mt-8 text-sm" aria-label="Villes voisines">
      <p className="text-muted mb-2">Villes proches</p>
      <div className="flex flex-wrap gap-2">
        {links.map((c) => (
          <a
            key={c.slug}
            href={c.soireesPath!}
            className="px-3 py-1 rounded-full border border-border hover:border-hot"
          >
            {c.name}
          </a>
        ))}
      </div>
    </nav>
  )
}

function pastSoireesBlock(page: SlicePageModel) {
  if (page.kind !== 'soirees' || page.pastSoirees.length === 0) return null
  return (
    <details className="mt-10 text-sm">
      <summary className="cursor-pointer font-bold text-secondary-text">
        Soirées passées à {page.cityName} ({page.pastSoirees.length})
      </summary>
      <ul className="mt-3 space-y-2 text-muted">
        {page.pastSoirees.map((e) => (
          <li key={e.id}>
            <a href={e.wwwPath} className="hover:text-hot">
              {formatParisDateTime(e.startDatetime)} — {e.title.trim()}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}

export function SlicePage({ page, updatedAt, cssHref, nav }: SliceProps) {
  const noun =
    page.kind === 'cours' ? 'Cours' : page.kind === 'stages' ? 'Stages' : 'Soirées'
  const place =
    page.kind === 'soirees' || page.kind === 'stages'
      ? `autour de ${page.cityName}`
      : `à ${page.cityName}`
  const title = `${noun} ${STYLE_LABELS[page.style].toLowerCase()} ${place}`
  const canonical = `${SITE_ORIGIN}${page.path}`
  const intro = slicePageIntro(page.kind, page.style, page.cityName, page.hasCombo)
  const stats =
    page.kind === 'cours'
      ? stylePageSummary(page.classTotal, 0)
      : page.kind === 'stages'
        ? stylePageSummary(0, page.soireeTotal)
        : stylePageSummary(0, page.soireeTotal, page.hasCombo)
  const metaDescription = metaDescriptionFromIntro(intro)

  const eventListForSchema =
    page.kind === 'cours'
      ? null
      : page.kind === 'stages'
        ? page.stageEvents
        : page.soirees

  const itemListItems =
    page.kind === 'cours'
      ? page.allClasses.map((c, i) => ({
          '@type': 'ListItem' as const,
          position: i + 1,
          item: {
            '@type': 'Course',
            name: c.title,
            ...(c.schoolName ? { provider: { '@type': 'Organization', name: c.schoolName } } : {}),
            ...(c.level ? { educationalLevel: c.level } : {}),
            ...(c.teacher ? { instructor: { '@type': 'Person', name: c.teacher } } : {}),
            location: {
              '@type': 'Place',
              name: c.locationLabel || c.address || c.city,
              address: c.address || c.city,
            },
          },
        }))
      : (eventListForSchema ?? []).map((e, i) => ({
          '@type': 'ListItem' as const,
          position: i + 1,
          item: {
            '@type': 'Event',
            name: e.title.trim(),
            url: `${SITE_ORIGIN}${e.wwwPath}`,
            startDate: schemaDateTime(e.startDatetime),
          },
        }))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'LatinGo', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: title, item: canonical },
        ],
      },
      {
        '@type': 'ItemList',
        name: title,
        numberOfItems: itemListItems.length,
        itemListElement: itemListItems,
      },
    ],
  }

  const soireeRemainder = page.soireeTotal - page.soirees.length
  const stageRemainder = page.stageTotal - page.stageEvents.length
  const eventsToShow = page.kind === 'stages' ? page.stageEvents : page.soirees
  const remainder =
    page.kind === 'stages'
      ? page.soireeTotal - page.stageEvents.length
      : soireeRemainder
  const mysteryLabel = page.kind === 'stages' ? 'stages' : 'soirées'

  const stagesOnly = page.stageEvents

  return (
    <SeoShell
      style={page.style}
      cssHref={cssHref}
      title={title}
      description={metaDescription}
      canonical={canonical}
      jsonLd={jsonLd}
    >
      <main className="max-w-6xl mx-auto px-4 py-10">
        <SeoHeader
          cityName={page.cityName}
          title={title}
          intro={intro}
          stats={stats}
          updatedAt={updatedAt}
        />
        {switcher(page)}

        {page.kind === 'cours' ? (
          <>
            <ClassTimetable classes={page.allClasses} classTotal={page.classTotal} />
            <SeoHyperlocalBlocks
              cityName={page.cityName}
              hyperlocalPool={[]}
              classes={page.allClasses}
              citySeries={[]}
            />
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {eventsToShow.map((e) => {
                const elsewhere =
                  e.assignment.listedCity.slug !== page.citySlug || Boolean(e.assignment.actualTown)
                const placeName = e.assignment.actualTown || e.city || e.assignment.listedCity.name
                const town = elsewhere ? `${placeName} · autour de ${page.cityName}` : page.cityName
                return <SeoEventCard key={e.id} event={e} town={town} />
              })}
              <MysteryDownloadCard count={remainder} label={mysteryLabel} />
            </div>
            {page.kind === 'soirees' && stagesOnly.length > 0 ? (
              <section className="mt-10">
                <h2 className="text-lg font-bold mb-4">Stages à venir</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {stagesOnly.map((e) => (
                    <SeoEventCard key={e.id} event={e} town={page.cityName} />
                  ))}
                  {stageRemainder > 0 ? (
                    <MysteryDownloadCard count={stageRemainder} label="stages" />
                  ) : null}
                </div>
              </section>
            ) : null}
            {page.kind === 'soirees' && page.festivalEvents.length > 0 ? (
              <section className="mt-10">
                <h2 className="text-lg font-bold mb-4">Festivals à venir</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {page.festivalEvents.map((e) => (
                    <SeoEventCard key={e.id} event={e} town={page.cityName} />
                  ))}
                </div>
              </section>
            ) : null}
            {page.kind === 'stages' && page.festivalEvents.length > 0 ? (
              <section className="mt-10">
                <h2 className="text-lg font-bold mb-4">Festivals à venir</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {page.festivalEvents.map((e) => (
                    <SeoEventCard key={e.id} event={e} town={page.cityName} />
                  ))}
                </div>
              </section>
            ) : null}
            {(page.kind === 'soirees' || page.kind === 'stages') && page.hyperlocalPool.length > 0 ? (
              <SeoHyperlocalBlocks
                cityName={page.cityName}
                hyperlocalPool={page.hyperlocalPool}
                classes={[]}
                citySeries={page.citySeries}
              />
            ) : null}
            {pastSoireesBlock(page)}
          </>
        )}
        {nearbyNav(page)}
        <SeoFooterNav style={page.style} citySlug={page.citySlug} cityName={page.cityName} nav={nav} />
      </main>
    </SeoShell>
  )
}

export function HubPage({
  page,
  updatedAt,
  cssHref,
  nav,
}: {
  page: HubPageModel
  updatedAt: string
  cssHref: string
  nav: SeoNavModel
}) {
  const title = `${STYLE_LABELS[page.style]} à ${page.cityName}`
  const canonical = `${SITE_ORIGIN}${page.path}`
  const intro = hubPageIntro(page.style, page.cityName)
  const stats = stylePageSummary(page.classTotal, page.soireeTotal)
  const metaDescription = metaDescriptionFromIntro(intro)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'LatinGo', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: title, item: canonical },
    ],
  }

  return (
    <SeoShell
      style={page.style}
      cssHref={cssHref}
      title={title}
      description={metaDescription}
      canonical={canonical}
      jsonLd={jsonLd}
    >
      <main className="max-w-3xl mx-auto px-4 py-10">
        <SeoHeader
          cityName={page.cityName}
          title={title}
          intro={intro}
          stats={stats}
          updatedAt={updatedAt}
        />
        <div className="grid sm:grid-cols-2 gap-4">
          {page.coursPath ? (
            <a
              href={page.coursPath}
              className="rounded-2xl border border-border bg-background/80 p-6 hover:border-hot"
            >
              <p className="text-sm text-muted mb-1">Cours</p>
              <p className="text-2xl font-bold">{page.classTotal}</p>
              <p className="text-hot mt-3 font-semibold">Voir les cours</p>
            </a>
          ) : null}
          {page.soireesPath ? (
            <a
              href={page.soireesPath}
              className="rounded-2xl border border-border bg-background/80 p-6 hover:border-hot"
            >
              <p className="text-sm text-muted mb-1">Soirées</p>
              <p className="text-2xl font-bold">{page.soireeTotal}</p>
              <p className="text-hot mt-3 font-semibold">Voir les soirées</p>
            </a>
          ) : null}
        </div>
        <SeoFooterNav
          style={page.style}
          citySlug={page.citySlug}
          cityName={page.cityName}
          nav={nav}
        />
      </main>
    </SeoShell>
  )
}