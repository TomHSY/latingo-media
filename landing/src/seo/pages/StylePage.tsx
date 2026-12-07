import React from 'react'

void React.createElement

import type { HubPageModel, SlicePageModel } from '../build-model'
import { MysteryDownloadCard, SeoEventCard } from '../components/SeoCards'
import { SeoHeader, SeoShell } from '../components/SeoShell'
import { SITE_ORIGIN, STYLE_LABELS, type DanceStyle } from '../config'
import { styleSwitcherActiveClass, styleSwitcherIdleClass } from '../../utils/style-chips'
import { hubPageIntro, metaDescriptionFromIntro, slicePageIntro, stylePageSummary } from '../intro-copy'

type SliceProps = {
  page: SlicePageModel
  updatedAt: string
  cssHref: string
}

function switcher(page: SlicePageModel) {
  if (page.otherStyles.length === 0 && !page.siblingPath) return null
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
          {page.kind === 'cours' ? 'Soirées' : 'Cours'}
        </a>
      ) : null}
    </nav>
  )
}

export function SlicePage({ page, updatedAt, cssHref }: SliceProps) {
  const noun =
    page.kind === 'cours' ? 'Cours' : page.soireeSliceHasStages ? 'Soirées et stages' : 'Soirées'
  const place = page.kind === 'soirees' ? `autour de ${page.cityName}` : `à ${page.cityName}`
  const title = `${noun} ${STYLE_LABELS[page.style].toLowerCase()} ${place}`
  const canonical = `${SITE_ORIGIN}${page.path}`
  const intro = slicePageIntro(page.kind, page.style, page.cityName, page.soireeSliceHasStages)
  const stats =
    page.kind === 'cours'
      ? stylePageSummary(page.classTotal, 0)
      : stylePageSummary(0, page.soireeTotal, page.soireeSliceHasStages)
  const metaDescription = metaDescriptionFromIntro(intro)

  const names =
    page.kind === 'cours' ? page.classes.map((c) => c.title) : page.soirees.map((e) => e.title)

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
        numberOfItems: names.length,
        itemListElement: names.map((name, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
        })),
      },
    ],
  }

  const classRemainder = page.classTotal - page.classes.length
  const soireeRemainder = page.soireeTotal - page.soirees.length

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
          <ul className="rounded-2xl border border-border bg-background/80 divide-y divide-border overflow-hidden">
            {page.classes.map((c) => (
              <li key={c.id} className="px-4 py-4">
                <p className="font-bold">{c.title}</p>
                {c.schoolName ? <p className="text-butter text-sm mt-0.5">{c.schoolName}</p> : null}
                {c.scheduleLabel ? (
                  <p className="text-secondary-text text-sm">{c.scheduleLabel}</p>
                ) : null}
                <p className="text-secondary-text text-sm">
                  {[c.address, c.city].filter(Boolean).join(' · ')}
                </p>
              </li>
            ))}
            {classRemainder > 0 ? (
              <li>
                <a href="#" data-download className="block px-4 py-4 font-bold text-hot hover:bg-hot/10">
                  +{classRemainder} cours dans l&apos;app
                </a>
              </li>
            ) : null}
          </ul>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {page.soirees.map((e) => {
              const elsewhere =
                e.assignment.listedCity.slug !== page.citySlug || Boolean(e.assignment.actualTown)
              const placeName = e.assignment.actualTown || e.city || e.assignment.listedCity.name
              const town = elsewhere ? `${placeName} · autour de ${page.cityName}` : page.cityName
              return <SeoEventCard key={e.id} event={e} town={town} />
            })}
            <MysteryDownloadCard
              count={soireeRemainder}
              label={page.soireeSliceHasStages ? 'soirées et stages' : 'soirées'}
            />
          </div>
        )}
      </main>
    </SeoShell>
  )
}

export function HubPage({
  page,
  updatedAt,
  cssHref,
}: {
  page: HubPageModel
  updatedAt: string
  cssHref: string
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
      </main>
    </SeoShell>
  )
}
