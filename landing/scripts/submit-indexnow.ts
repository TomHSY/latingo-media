/**
 * Notify IndexNow (Bing, Yandex, …) after a landing deploy.
 * Key file lives in landing/public/{key}.txt and is copied to the site root.
 *
 * Usage (after the key URL is live):
 *   cd landing && npm run submit:indexnow
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITE_ORIGIN } from '../src/seo/config'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = join(__dirname, '../public')
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'
const KEY_FILE_RE = /^[A-Za-z0-9-]{8,128}\.txt$/
const HOST = new URL(SITE_ORIGIN).host

function fail(msg: string): never {
  console.error(`IndexNow: ${msg}`)
  process.exit(1)
}

function findKey(): { key: string; fileName: string } {
  const matches = readdirSync(PUBLIC_DIR).filter((name) => KEY_FILE_RE.test(name))
  if (matches.length !== 1) {
    fail(`expected exactly one IndexNow key file in landing/public, found ${matches.length}`)
  }
  const fileName = matches[0]
  const key = readFileSync(join(PUBLIC_DIR, fileName), 'utf8').trim()
  if (`${key}.txt` !== fileName) {
    fail(`key file ${fileName} must contain only the key`)
  }
  return { key, fileName }
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, { headers: { Accept: 'text/plain, application/xml, text/xml, */*' } })
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`)
  return res.text()
}

async function waitForLiveKey(key: string, fileName: string) {
  const url = `${SITE_ORIGIN}/${fileName}`
  let lastError = 'not attempted'
  for (let attempt = 1; attempt <= 12; attempt++) {
    try {
      const body = (await fetchText(url)).trim()
      if (body === key) {
        console.log(`IndexNow: key file live at ${url}`)
        return url
      }
      lastError = `body mismatch at ${url}`
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err)
    }
    console.log(`IndexNow: waiting for key file (${attempt}/12): ${lastError}`)
    if (attempt < 12) await sleep(10_000)
  }
  fail(`key file not live: ${lastError}`)
}

function parseSitemapLocs(xml: string): string[] {
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1])
  const unique = [...new Set(locs)].filter((url) => url.startsWith(`${SITE_ORIGIN}/`) || url === SITE_ORIGIN || url === `${SITE_ORIGIN}/`)
  if (unique.length === 0) fail('sitemap contained no www.latingo.fr URLs')
  if (unique.length > 10_000) fail(`sitemap has ${unique.length} URLs; IndexNow max is 10000`)
  return unique
}

async function submit(key: string, keyLocation: string, urlList: string[]) {
  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key,
      keyLocation,
      urlList,
    }),
  })
  const text = await res.text()
  if (res.status !== 200 && res.status !== 202) {
    fail(`submit failed HTTP ${res.status}${text ? `: ${text}` : ''}`)
  }
  console.log(`IndexNow: submitted ${urlList.length} URLs (HTTP ${res.status})`)
}

async function main() {
  const { key, fileName } = findKey()
  const keyLocation = await waitForLiveKey(key, fileName)
  const sitemap = await fetchText(`${SITE_ORIGIN}/sitemap.xml`)
  const urlList = parseSitemapLocs(sitemap)
  await submit(key, keyLocation, urlList)
}

main().catch((err) => {
  fail(err instanceof Error ? err.message : String(err))
})
