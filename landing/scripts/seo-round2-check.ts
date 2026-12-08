import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildSeoModel } from '../src/seo/build-model'
import {
  assertEventJsonLdValid,
  assertItemListElementNotEvents,
  buildEventJsonLd,
} from '../src/seo/event-jsonld'
import { isBannedVenueName } from '../src/seo/place'
import { SITE_ORIGIN } from '../src/seo/config'
import { recurringNightsFromSeries } from '../src/seo/hyperlocal'
import type { CatalogData } from '../src/types/catalog'

const __dirname = dirname(fileURLToPath(import.meta.url))
const CATALOG_PATH = join(__dirname, '../src/data/catalog.json')
const CATALOG_FALLBACK = join(__dirname, '../src/data/catalog.fallback.json')

function loadCatalog(): CatalogData {
  try {
    return JSON.parse(readFileSync(CATALOG_PATH, 'utf8')) as CatalogData
  } catch {
    return JSON.parse(readFileSync(CATALOG_FALLBACK, 'utf8')) as CatalogData
  }
}

function fail(msg: string): never {
  console.error(`FAIL: ${msg}`)
  process.exit(1)
}

function ok(msg: string) {
  console.log(`ok: ${msg}`)
}

const catalog = loadCatalog()
const model = buildSeoModel(catalog)

const bayonneSalsa = model.slicePages.find(
  (p) => p.kind === 'soirees' && p.citySlug === 'bayonne' && p.style === 'salsa',
)
if (!bayonneSalsa) fail('missing bayonne salsa soirees page')
else ok('bayonne salsa soirees page exists')

for (const v of bayonneSalsa!.venueStats) {
  if (isBannedVenueName(v.label, v.town)) fail(`banned venue label: ${v.label}`)
}
ok('venue labels on bayonne pass country/city ban')

const venueText = bayonneSalsa!.venueStats.map((v) => v.label.toLowerCase()).join(' ')
for (const needle of ['sandrine', 'guinguette', 'kulunka', 'canal']) {
  if (!venueText.includes(needle) && needle === 'sandrine') {
    console.warn(`warn: expected venue containing "${needle}" on bayonne (got: ${venueText || 'none'})`)
  }
}

const capbreton = model.slicePages.find(
  (p) => p.kind === 'soirees' && p.citySlug === 'capbreton',
)
if (capbreton) fail('capbreton should not have a soirees slice page')
else ok('capbreton has no soirees page')

const firstThree = bayonneSalsa!.soirees.slice(0, 3)
for (const e of firstThree) {
  if (e.styles.length === 3 && firstThree.some((x) => x.styles.length === 1)) {
    // ordering: first mono before tri
  }
}
const monoIdx = bayonneSalsa!.soirees.findIndex((e) => e.styles.length === 1 && e.styles[0] === 'salsa')
const triIdx = bayonneSalsa!.soirees.findIndex((e) => e.styles.length >= 3)
if (monoIdx >= 0 && triIdx >= 0 && monoIdx > triIdx) {
  fail('mono-style salsa events should sort before SBK triple-style')
}
ok('salsa page style-purity sort')

const recurring = recurringNightsFromSeries(bayonneSalsa!.citySeries)
if (recurring.length === 0) console.warn('warn: no recurring nights on bayonne salsa page')
else ok(`${recurring.length} recurring nights on bayonne`)

const sampleEvent = model.assignedEvents[0]
if (!sampleEvent) fail('no assigned events for JSON-LD check')
else {
  const ld = buildEventJsonLd(sampleEvent)
  assertEventJsonLdValid(ld)
  ok('event leaf JSON-LD has location.address')
}

const listShape = bayonneSalsa!.soirees.slice(0, 3).map((e, i) => ({
  '@type': 'ListItem' as const,
  position: i + 1,
  name: e.title.trim(),
  url: `${SITE_ORIGIN}${e.wwwPath}`,
}))
assertItemListElementNotEvents(listShape)
ok('city list ItemList does not nest Event schema')

console.log('seo-round2-check passed')