import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildSeoModel, pickDiverseSchools } from '../src/seo/build-model'
import { renderLlmsTxt } from '../src/seo/llms-txt'
import { getParisDateLabel } from '../src/utils/event-dates'
import type { CatalogData } from '../src/types/catalog'

const __dirname = dirname(fileURLToPath(import.meta.url))
const catalogPath = join(__dirname, '../src/data/catalog.json')
const manifestPath = join(__dirname, '../src/data/seo-manifest.json')
const classesPath = join(__dirname, '../src/data/classes-preview.json')
const llmsPublicPath = join(__dirname, '../public/llms.txt')

try {
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as CatalogData
  const { manifest } = buildSeoModel(catalog)
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

  const diverse = pickDiverseSchools(catalog.classes, 3, getParisDateLabel())
  const uniqueSessions = new Set(
    catalog.classes.map((c) => c.id.replace(/-(salsa|bachata|kizomba)$/, '')),
  )
  writeFileSync(
    classesPath,
    `${JSON.stringify(
      {
        total: uniqueSessions.size,
        items: diverse.map((c) => ({
          id: c.id,
          title: c.title,
          city: c.city,
          scheduleLabel: c.scheduleLabel,
          schoolName: c.schoolName,
        })),
      },
      null,
      2,
    )}\n`,
    'utf8',
  )
  writeFileSync(llmsPublicPath, renderLlmsTxt(manifest), 'utf8')
  console.log(`Wrote seo-manifest.json (${manifest.stylePages.length} paths), public/llms.txt`)
} catch {
  console.warn('No catalog.json — seo-manifest.json left unchanged')
}
