import React from 'react'

void React.createElement

import type { HubPageModel, SeoNavModel, SlicePageModel } from '../build-model'
import { ClassTimetable } from '../components/ClassTimetable'
import { MysteryDownloadCard, SeoEventCard } from '../components/SeoCards'
import { SeoFooterNav } from '../components/SeoFooterNav'
import { SeoHyperlocalBlocks } from '../components/SeoHyperlocal'
import { SeoPageHero, SeoShell, SeoUpdatedFootnote } from '../components/SeoShell'
import { SITE_ORIGIN, STYLE_LABELS, type DanceStyle } from '../config'
import { partnerForSchool } from '../../partners'
import { displayTitle, formatParisDateTime } from '../text'
import { styleSwitcherActiveClass, styleSwitcherIdleClass } from '../../utils/style-chips'
import {
  hubPageIntro,
  introWithStats,
  metaDescriptionFromIntro,
  slicePageIntro,
  stylePageSummary,
} from '../intro-copy'

type SliceProps = {
  page: SlicePageModel
  updatedAt: string
  cssHref: string
  nav: SeoNavModel
}

function sliceNav(page: SlicePageModel) {
  const soireesHref =
    page.kind === 'soirees'
      ? null
      : page.kind === 'cours'
        ? page.siblingPath
        : page.siblingPath
  const coursHref = page.kind === 'cours' ? null : page.kind === 'soirees' ? page.siblingPath : null
  const stagesHref =
    page.kind === 'stages' ? null : page.stagesSlicePath ?? (page.kind === 'soirees' ? page.stagesSlicePath : null)

  const tabs: { key: string; label: string; href: string | null; active: boolean }[] = [
    { key: 'soirees', label: 'Soirées', href: soireesHref, active: page.kind === 'soirees' },
    { key: 'cours', label: 'Cours', href: coursHref, active: page.kind === 'cours' },
    { key: 'stages', label: 'Stages', href: stagesHref, active: page.kind === 'stages' },
  ].filter((t) => t.active || t.href)

  if (tabs.length <= 1 && page.otherStyles.length === 0) return null

  return (
    <nav
      className="mb-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-3"
      aria-label="Navigation"
    >
      {tabs.length > 1 ? (
        <div className="inline-flex p-1 rounded-full bg-white/5 border border-white/10 gap-1 shrink-0">
          {tabs.map((t) =>
            t.active ? (
              <span
                key={t.key}
                className="px-4 py-2.5 rounded-full text-sm font-bold bg-butter text-background min-h-[44px] inline-flex items-center"
              >
                {t.label}
              </span>
            ) : (
              <a
                key={t.key}
                href={t.href!}
                className="px-4 py-2.5 rounded-full text-sm font-semibold text-secondary-text hover:text-primary-text min-h-[44px] inline-flex items-center"
              >
                {t.label}
              </a>
            ),
          )}
        </div>
      ) : null}
      {page.otherStyles.length > 0 ? (
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <span
            className={`text-sm px-4 py-2 rounded-full border font-bold min-h-[44px] inline-flex items-center ${styleSwitcherActiveClass(page.style)}`}
          >
            {STYLE_LABELS[page.style]}
          </span>
          {page.otherStyles.map((other) => (
            <a
              key={other.style}
              href={other.path}
              className={`text-sm px-4 py-2 rounded-full border font-semibold transition-colors min-h-[44px] inline-flex items-center ${styleSwitcherIdleClass(other.style as DanceStyle)}`}
            >
              {STYLE_LABELS[other.style as DanceStyle]}
            </a>
          ))}
        </div>
      ) : null}
    </nav>
  )
}

function nearbyNav(page: SlicePageModel) {
  const links = page.nearbyCities.filter((c) => c.soireesPath && c.soireeCount > 0)
  if (links.length === 0) return null
  return (
    <nav className="mt-10 text-sm" aria-label="Villes proches">
      <h2 className="text-base font-bold mb-3">Autour de {page.cityName}</h2>
      <ul className="space-y-2">
        {links.map((c) => (
          <li key={c.slug}>
            <a
              href={c.soireesPath!}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-[#1f1a1d]/80 px-4 py-3 hover:border-hot min-h-[44px]"
            >
              <span className="font-medium">{c.name}</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/10">
                {c.soireeCount} soirée{c.soireeCount > 1 ? 's' : ''}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function pastSoireesBlock(page: SlicePageModel) {
  if (page.kind !== 'soirees' || page.pastSoirees.length === 0) return null
  return (
    <details className="mt-10 text-sm">
      <summary className="cursor-pointer font-bold text-secondary-text min-h-[44px] flex items-center">
        Soirées passées à {page.cityName} ({page.pastSoirees.length})
      </summary>
      <ul className="mt-3 space-y-2 text-muted">
        {page.pastSoirees.map((e) => (
          <li key={e.id}>
            <a href={e.wwwPath} className="hover:text-hot">
              {formatParisDateTime(e.startDatetime)} — {displayTitle(e.title)}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}

function townLabel(page: SlicePageModel, e: SlicePageModel['soirees'][number]): string {
  const own = e.assignment.listedCity.slug === page.citySlug
  const placeName = e.assignment.actualTown || e.city || e.assignment.listedCity.name
  if (own && !e.assignment.actualTown) return page.cityName
  if (own) return placeName
  return `à ${placeName}`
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
  const introBase = slicePageIntro(page)
  const statsLine = stylePageSummary(
    page.classTotal,
    page.kind === 'stages' ? page.stageTotal : page.soireeTotal,
    page.hasCombo,
  )
  const intro = introWithStats(introBase, statsLine)
  const metaDescription = metaDescriptionFromIntro(introBase)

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
            ...(c.schoolName
              ? {
                  provider: {
                    '@type': 'Organization' as const,
                    name: c.schoolName,
                    ...(partnerForSchool(c.schoolName)?.url
                      ? { url: partnerForSchool(c.schoolName)!.url }
                      : {}),
                  },
                }
              : {}),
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
          name: displayTitle(e.title),
          url: `${SITE_ORIGIN}${e.wwwPath}`,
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
    page.kind === 'stages' ? page.stageTotal - page.stageEvents.length : soireeRemainder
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
      <main className="max-w-6xl mx-auto px-4 py-6 pb-12">
        <SeoPageHero cityName={page.cityName} title={title} intro={intro} />
        {sliceNav(page)}

        {page.kind === 'cours' ? (
          <>
            <ClassTimetable classes={page.allClasses} classTotal={page.classTotal} />
            <SeoHyperlocalBlocks
              cityName={page.cityName}
              venueStats={[]}
              classes={page.allClasses}
              citySeries={[]}
            />
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {eventsToShow.map((e) => (
                <SeoEventCard
                  key={e.id}
                  event={e}
                  town={townLabel(page, e)}
                  pageStyle={page.style}
                />
              ))}
              <MysteryDownloadCard count={remainder} label={mysteryLabel} />
            </div>
            {page.kind === 'soirees' && stagesOnly.length > 0 ? (
              <section className="mt-10">
                <h2 className="text-lg font-bold mb-4">Stages à venir</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {stagesOnly.map((e) => (
                    <SeoEventCard key={e.id} event={e} town={townLabel(page, e)} pageStyle={page.style} />
                  ))}
                  {stageRemainder > 0 ? (
                    <MysteryDownloadCard count={stageRemainder} label="stages" />
                  ) : null}
                </div>
              </section>
            ) : null}
            {page.festivalEvents.length > 0 ? (
              <section className="mt-10">
                <h2 className="text-lg font-bold mb-4">Festivals à venir</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {page.festivalEvents.map((e) => (
                    <SeoEventCard key={e.id} event={e} town={townLabel(page, e)} pageStyle={page.style} />
                  ))}
                </div>
              </section>
            ) : null}
            {page.kind === 'soirees' ? (
              <SeoHyperlocalBlocks
                cityName={page.cityName}
                venueStats={page.venueStats}
                classes={page.regionClasses}
                citySeries={page.citySeries}
              />
            ) : null}
            {pastSoireesBlock(page)}
          </>
        )}
        {nearbyNav(page)}
        <SeoFooterNav style={page.style} citySlug={page.citySlug} cityName={page.cityName} nav={nav} />
        <SeoUpdatedFootnote updatedAt={updatedAt} />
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
      <main className="max-w-3xl mx-auto px-4 py-6 pb-12">
        <SeoPageHero cityName={page.cityName} title={title} intro={intro} />
        <div className="grid sm:grid-cols-2 gap-4">
          {page.coursPath ? (
            <a
              href={page.coursPath}
              className="rounded-2xl border border-border bg-[#1f1a1d]/90 p-6 hover:border-hot min-h-[44px]"
            >
              <p className="text-sm text-muted mb-1">Cours</p>
              <p className="text-2xl font-bold">{page.classTotal}</p>
              <p className="text-hot mt-3 font-semibold">Voir les cours</p>
            </a>
          ) : null}
          {page.soireesPath ? (
            <a
              href={page.soireesPath}
              className="rounded-2xl border border-border bg-[#1f1a1d]/90 p-6 hover:border-hot min-h-[44px]"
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
        <SeoUpdatedFootnote updatedAt={updatedAt} />
      </main>
    </SeoShell>
  )
}