import type { SeoManifest } from '../types/catalog'
import { cityBySlug, DANCE_STYLES, LISTED_CITIES, SITE_ORIGIN, STYLE_LABELS, type DanceStyle } from './config'

const PLAY_STORE = 'https://play.google.com/store/apps/details?id=fr.latingo.app'
const APP_STORE = 'https://apps.apple.com/fr/app/latingo/id6783507682'

type SliceKind = 'soirees' | 'cours'

function parseSlicePath(path: string): { style: DanceStyle; citySlug: string; slice: SliceKind } | null {
  const m = path.match(/^\/(salsa|bachata|kizomba)\/([^/]+)\/(soirees|cours)\/$/)
  if (!m) return null
  const style = m[1] as DanceStyle
  return { style, citySlug: m[2], slice: m[3] as SliceKind }
}

function parseHubPath(path: string): { style: DanceStyle; citySlug: string } | null {
  const m = path.match(/^\/(salsa|bachata|kizomba)\/([^/]+)\/$/)
  if (!m) return null
  return { style: m[1] as DanceStyle, citySlug: m[2] }
}

function cityDisplayName(slug: string): string {
  return cityBySlug(slug)?.name ?? slug
}

function citySortKey(slug: string): string {
  return cityDisplayName(slug).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function sectionLines(
  manifest: SeoManifest,
  style: DanceStyle,
  slice: SliceKind,
): string[] {
  const slugs = new Set<string>()
  for (const page of manifest.stylePages) {
    const parsed = parseSlicePath(page.path)
    if (parsed?.style === style && parsed.slice === slice) slugs.add(parsed.citySlug)
  }
  return [...slugs]
    .sort((a, b) => citySortKey(a).localeCompare(citySortKey(b), 'fr'))
    .map((slug) => {
      const label = cityDisplayName(slug)
      return `- ${label}: ${SITE_ORIGIN}/${style}/${slug}/${slice}/`
    })
}

function hubSectionLines(manifest: SeoManifest, style: DanceStyle): string[] {
  const slugs = new Set<string>()
  for (const page of manifest.stylePages) {
    const parsed = parseHubPath(page.path)
    if (parsed?.style === style) slugs.add(parsed.citySlug)
  }
  return [...slugs]
    .sort((a, b) => citySortKey(a).localeCompare(citySortKey(b), 'fr'))
    .map((slug) => {
      const label = cityDisplayName(slug)
      return `- ${label}: ${SITE_ORIGIN}/${style}/${slug}/`
    })
}

function hasPath(manifest: SeoManifest, style: DanceStyle, citySlug: string, slice: SliceKind): boolean {
  const target = `/${style}/${citySlug}/${slice}/`
  return manifest.stylePages.some((p) => p.path === target)
}

const FAQ_SPECS: {
  question: (city: string, styleLabel: string) => string
  style: DanceStyle
  citySlug: string
  slice: SliceKind
  suffix?: string
}[] = [
  {
    question: (city) => `Où trouver une soirée salsa à ${city} ?`,
    style: 'salsa',
    citySlug: 'bayonne',
    slice: 'soirees',
    suffix: ' — app LatinGo, gratuite.',
  },
  {
    question: (city) => `Où trouver une soirée salsa à ${city} ?`,
    style: 'salsa',
    citySlug: 'pau',
    slice: 'soirees',
  },
  {
    question: (city, styleLabel) => `Où trouver une soirée ${styleLabel.toLowerCase()} à ${city} ?`,
    style: 'bachata',
    citySlug: 'biarritz',
    slice: 'soirees',
  },
  {
    question: (city) => `Cours de salsa à ${city} ?`,
    style: 'salsa',
    citySlug: 'pau',
    slice: 'cours',
  },
  {
    question: (city) => `Où trouver une soirée salsa à ${city} ?`,
    style: 'salsa',
    citySlug: 'dax',
    slice: 'soirees',
  },
  {
    question: (city) => `Où trouver une soirée salsa à ${city} ?`,
    style: 'salsa',
    citySlug: 'saint-sebastien',
    slice: 'soirees',
  },
]

function faqLines(manifest: SeoManifest): string[] {
  const lines: string[] = []
  for (const spec of FAQ_SPECS) {
    if (!hasPath(manifest, spec.style, spec.citySlug, spec.slice)) continue
    const city = cityDisplayName(spec.citySlug)
    const styleLabel = STYLE_LABELS[spec.style]
    const url = `${SITE_ORIGIN}/${spec.style}/${spec.citySlug}/${spec.slice}/`
    const q = spec.question(city, styleLabel)
    lines.push(`- ${q} ${url}${spec.suffix ?? ''}`)
  }
  return lines
}

export function renderLlmsTxt(manifest: SeoManifest): string {
  const regionCities = LISTED_CITIES.map((c) => c.name).join(', ')

  const sections: string[] = [
    '# LatinGo',
    '',
    "> LatinGo est l'application gratuite (Android et iOS) qui centralise les cours, stages et soirées salsa, bachata et kizomba du Sud-Ouest français et du Pays Basque.",
    '',
    `- Site: ${SITE_ORIGIN}/`,
    `- Région: Sud-Ouest (${regionCities})`,
    '- Styles: salsa, bachata, kizomba (SBK)',
    `- Google Play: ${PLAY_STORE}`,
    `- App Store: ${APP_STORE}`,
    '',
  ]

  for (const style of DANCE_STYLES) {
    const lines = sectionLines(manifest, style, 'soirees')
    if (lines.length === 0) continue
    sections.push(`## Soirées ${STYLE_LABELS[style].toLowerCase()}`, '', ...lines, '')
  }

  const salsaCours = sectionLines(manifest, 'salsa', 'cours')
  if (salsaCours.length > 0) {
    sections.push('## Cours réguliers (salsa)', '', ...salsaCours, '')
  }

  for (const style of DANCE_STYLES) {
    if (style === 'salsa') continue
    const lines = sectionLines(manifest, style, 'cours')
    if (lines.length === 0) continue
    sections.push(`## Cours réguliers (${STYLE_LABELS[style].toLowerCase()})`, '', ...lines, '')
  }

  const salsaHubs = hubSectionLines(manifest, 'salsa')
  if (salsaHubs.length > 0) {
    sections.push('## Hubs salsa (cours + soirées)', '', ...salsaHubs, '')
  }

  const faq = faqLines(manifest)
  if (faq.length > 0) {
    sections.push('## Questions fréquentes', '', ...faq, '')
  }

  return `${sections.join('\n').trimEnd()}\n`
}