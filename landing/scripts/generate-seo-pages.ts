import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { buildSeoModel } from '../src/seo/build-model'
import { SITE_ORIGIN } from '../src/seo/config'
import { renderLlmsTxt } from '../src/seo/llms-txt'
import { EventPage } from '../src/seo/pages/EventPage'
import { RegionalStagesPage, SeriesPage, WeekendPage } from '../src/seo/pages/ExtraPages'
import { HubPage, SlicePage } from '../src/seo/pages/StylePage'
import type { CatalogData } from '../src/types/catalog'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DIST = join(__dirname, '../dist')
const CATALOG_PATH = join(__dirname, '../src/data/catalog.json')
const CATALOG_FALLBACK = join(__dirname, '../src/data/catalog.fallback.json')

function loadCatalog(): CatalogData {
  try {
    return JSON.parse(readFileSync(CATALOG_PATH, 'utf8')) as CatalogData
  } catch {
    return JSON.parse(readFileSync(CATALOG_FALLBACK, 'utf8')) as CatalogData
  }
}

function readCssHref(): string {
  const indexHtml = readFileSync(join(DIST, 'index.html'), 'utf8')
  const match = indexHtml.match(/href="(\/assets\/[^"]+\.css)"/)
  if (!match) throw new Error('Could not find CSS href in dist/index.html — run vite build first')
  return match[1]
}

function writePage(relativeDir: string, html: string) {
  const dir = join(DIST, relativeDir)
  mkdirSync(dir, { recursive: true })
  const withDoctype = html.startsWith('<!DOCTYPE') ? html : `<!DOCTYPE html>${html}`
  writeFileSync(join(dir, 'index.html'), withDoctype, 'utf8')
}

function formatUpdated(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

function writeSitemap(paths: string[], lastMods: Record<string, string>, defaultLastMod: string) {
  const body = paths
    .map((path) => {
      const lastmod = lastMods[path] ?? defaultLastMod
      return `  <url><loc>${SITE_ORIGIN}${path}</loc><lastmod>${lastmod}</lastmod></url>`
    })
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
  writeFileSync(join(DIST, 'sitemap.xml'), xml, 'utf8')
}

function main() {
  const catalog = loadCatalog()
  const model = buildSeoModel(catalog)
  const cssHref = readCssHref()
  const updatedAt = formatUpdated(catalog.fetchedAt)
  const defaultLastMod = catalog.fetchedAt.slice(0, 10)
  const sitemapPaths = new Set<string>(['/'])

  const lastMods: Record<string, string> = { ...model.sitemapLastMod }

  for (const page of model.hubPages) {
    const html = renderToStaticMarkup(createElement(HubPage, { page, updatedAt, cssHref }))
    writePage(page.path.replace(/^\//, '').replace(/\/$/, ''), html)
    sitemapPaths.add(page.path)
    lastMods[page.path] = defaultLastMod
  }

  for (const page of model.slicePages) {
    const html = renderToStaticMarkup(createElement(SlicePage, { page, updatedAt, cssHref }))
    writePage(page.path.replace(/^\//, '').replace(/\/$/, ''), html)
    sitemapPaths.add(page.path)
    lastMods[page.path] = defaultLastMod
  }

  for (const event of model.assignedEvents) {
    const html = renderToStaticMarkup(
      createElement(EventPage, { event, updatedAt, cssHref }),
    )
    const relative = event.wwwPath.replace(/^\//, '').replace(/\/$/, '')
    writePage(relative, html)
    sitemapPaths.add(event.wwwPath)
  }

  if (model.regionalStages) {
    const html = renderToStaticMarkup(
      createElement(RegionalStagesPage, { model: model.regionalStages, updatedAt, cssHref }),
    )
    writePage('stages', html)
    sitemapPaths.add(model.regionalStages.path)
    lastMods[model.regionalStages.path] = defaultLastMod
  }

  for (const page of model.weekendPages) {
    const html = renderToStaticMarkup(createElement(WeekendPage, { page, updatedAt, cssHref }))
    const rel = page.path.replace(/^\//, '').replace(/\/$/, '')
    writePage(rel, html)
    sitemapPaths.add(page.path)
    lastMods[page.path] = defaultLastMod
  }

  for (const page of model.seriesPages) {
    const html = renderToStaticMarkup(createElement(SeriesPage, { page, updatedAt, cssHref }))
    const rel = page.path.replace(/^\//, '').replace(/\/$/, '')
    writePage(rel, html)
    sitemapPaths.add(page.path)
    lastMods[page.path] = defaultLastMod
  }

  writeSitemap([...sitemapPaths].sort(), lastMods, defaultLastMod)
  writeFileSync(join(DIST, 'llms.txt'), renderLlmsTxt(model.manifest), 'utf8')
  console.log(
    `Wrote ${model.hubPages.length} hubs, ${model.slicePages.length} slice pages, ${model.assignedEvents.length} event pages, ${model.weekendPages.length} weekend, ${model.seriesPages.length} series, sitemap (${sitemapPaths.size} URLs), llms.txt`,
  )
}

main()