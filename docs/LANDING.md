# Landing Page

Public marketing site for LatinGo. Converts local SBK dancers into app downloads on **Android and iOS**, builds trust with live event data, and recruits organizers. Lives in `landing/` — separate from the media engine (`src/`).

## Purpose

Single-page funnel: explain the problem, show features, prove local coverage, display live event previews, drive Play Store + App Store installs, recruit organizers. Deployed at **www.latingo.fr**.

Also the **indexable host** for city×style SEO pages and event teasers (see [SEO / GEO](#seo--geo) below). Instagram carousel CTAs link to app stores or this site.

Brand voice aligns with [strategy/CONTEXT.md](strategy/CONTEXT.md) and [../site_context.md](../site_context.md).

**Positioning:** Sud-Ouest first (Pays Basque, Landes, Béarn as sub-regions). Product: **soirées**, **stages** (dated `event_type` on the Découvrir feed — not a third URL tree), **cours réguliers** (`GET /classes`). No `/stages/` SEO slice.

## Stack

- React 18 + Vite + TypeScript
- Tailwind CSS 3 (custom dark theme tokens)
- French copy throughout
- Questrial (Google Fonts) — Party brand; see [CONVENTIONS.md](CONVENTIONS.md)

## Page structure

`landing/src/App.tsx` composes:

```
Navbar → Hero → EventsPreview → Problem → Features → LocalProof → Screenshots → Organizers → FAQ → Footer
```

| Component | Anchor | Notes |
|-----------|--------|-------|
| `Hero.tsx` | `#telecharger` | Sud-Ouest H1, soirée hook, cours/stage line, `StoreButtons` |
| `EventsPreview.tsx` | — | 30-day soirée+stage stats, class preview, Stage/Festival chips |
| `Problem.tsx` | — | WhatsApp / FB / IG overload |
| `Features.tsx` | — | Filters, map, Radar, type filter (soirée / stage / festival) |
| `LocalProof.tsx` | — | Cities, venues, social proof, API stats |
| `Screenshots.tsx` | — | 6-slide phone carousel |
| `Organizers.tsx` | `#organisateurs` | Organizer recruitment (cours, stages, soirées). Named partners: Latino Dax Festival, Herencia Dance Experience |
| `FAQ.tsx` | `#faq` | Accordion |
| `Footer.tsx` | — | Social, email, store links |

Shared UI: `StoreButtons.tsx` (Play + App Store badges), `SceneBackground.tsx` (section backgrounds).

**Removed (Aug 2026 overhaul):** `Download.tsx`, `IOSWaitlist.tsx`, Formspree iOS waitlist.

**Legacy (unused in `App.tsx`):** `Banner.tsx`, `Showcase.tsx`, `Trust.tsx`, `HowItWorks.tsx`, `ClassesPreview.tsx` (class list lives inside `EventsPreview`) — safe to delete when cleaning up.

## Store links

Defined in `landing/src/constants.ts`:

| Link | URL |
|------|-----|
| Google Play | `https://play.google.com/store/apps/details?id=fr.latingo.app` |
| App Store | `https://apps.apple.com/fr/app/latingo/id6783507682` |
| Instagram | `https://www.instagram.com/latingo.fr/` |
| Facebook | `https://www.facebook.com/profile.php?id=61590203503679` |
| Contact | `contact@latingo.fr` |

## Dynamic event data

Event stats, preview cards, class catalog, and SEO pages are fetched from `api.latingo.fr` at build time:

- Script: `landing/scripts/fetch-events.ts`
- Output: `events.json`, `classes-preview.json`, `seo-manifest.json` (committed; refreshed on deploy); `catalog.json` (gitignored)
- Fallback: `events.fallback.json` / empty class catalog if fetch fails locally
- Runtime filter: `landing/src/data/index.ts` picks up to 4 preview events (this week first, then any future)

**Stats window:** next 30 days, non-cancelled events. Venue count deduped by coordinates or city. SEO catalog also fetches **festivals up to 12 months** ahead so annual events get `/evenements/` pages.

**`event_type`:** mapped from `GET /events` onto homepage cards and SEO event cards (`landing/src/utils/event-types.ts`). Chips: **Stage**, **Festival**, **Soirée + stage**. On SEO city pages: **soirées** grid = soirées + combos only; **stages** and **festivals** are separate subsections (no duplicates). Pure stages never appear in the main soirées grid.

**Refresh schedule:**

- Every push to `main` (via `deploy-landing.yml`)
- Daily at 8am Paris (via `refresh-landing.yml`)

Requires GitHub secrets: `ADMIN_EMAIL`, `ADMIN_PASSWORD` (same service account as media engine).

## Commands

Run from `landing/`:

| Script | Purpose |
|--------|---------|
| `npm run dev` | Local dev server |
| `npm run fetch-events` | Refresh `events.json` from API |
| `npm run build` | Fetch events + production build → `landing/dist/` |
| `npm run build:site` | Build only (skip fetch) |
| `npm run preview` | Preview production build |
| `npm run submit:indexnow` | After the site is live, POST sitemap URLs to IndexNow |

Root `package.json` scripts do **not** cover the landing site.

## Deploy

GitHub Actions workflows:

- `.github/workflows/deploy-landing.yml` — push to `main`
- `.github/workflows/refresh-landing.yml` — daily cron + manual trigger

Both fetch events, build `landing/`, deploy `landing/dist/` to GitHub Pages, then run `submit:indexnow`. Custom domain: `landing/public/CNAME` → `www.latingo.fr`.

## SEO / GEO

Indexable host is **www.latingo.fr** ([DECISIONS 2026-12-03](strategy/DECISIONS.md)). Apex `latingo.fr` is the App Links / teaser layer.

### Homepage (`landing/index.html`)

Static head (React does not override `<title>`):

| Tag | Role |
|-----|------|
| `<title>` | `LatinGo — Cours et soirées SBK du Sud-Ouest` |
| `meta description` | Sud-Ouest + compact city list (Bayonne … Saint-Sébastien); keep ~155 chars so Google does not truncate mid-list |
| Canonical | `https://www.latingo.fr/` |
| Open Graph / Twitter | Absolute `https://www.latingo.fr/images/og-image.png` |
| JSON-LD | `Organization` + `SoftwareApplication` + `FAQPage` (incl. “soirée salsa à Bayonne”) |
| `#root` fallback | Crawlable `<h1>` + entity blurb + city links + partner links in the raw HTML (Bing Site Scan ignores `<noscript>` and JS-only headings). React replaces `#root` on load. |

Google may keep an old SERP title for days. After a title change: Search Console → inspect homepage → Request indexing.

### City × style pages

Built by `landing/scripts/generate-seo-pages.ts` from `GET /events` + `GET /classes`:

| Pattern | Content |
|---------|---------|
| `/{salsa\|bachata\|kizomba}/{city}/` | Hub |
| `…/cours/` | Weekly classes (schools, timetable by day, teacher, level) |
| `…/soirees/` | Generated only if the city has **≥1 own upcoming soirée**; pool = own events first, then neighbours within **8 km** (`AROUND_KM`). Mono-style events sort before SBK mixes. Hyperlocal: recurring nights (active without requiring a future date), geo-clustered **lieux** (`venues.ts`), schools. Collapsed **soirées passées** (10 links). |
| `…/stages/` | City pure-stage slice (≥3 upcoming) |
| `/stages/` | Regional hub: stages + combos, then festivals |
| `/{city}/ce-week-end/` | This weekend (all styles) for listed city |
| `/agenda/ce-week-end/` | Regional weekend agenda |
| `/series/{city}-{slug}-{hash}/` | Detected recurring nights (`landing/src/seo/series.ts`: same venue + title similarity + cadence; `series_id` when API provides it) |
| `/evenements/{date}-{city}-{id8}/` | Event teaser (past + future; street public; **no outbound** ticket/social links). Allowlisted partner site link when the event matches [`landing/src/partners.ts`](../landing/src/partners.ts). |

**Structured data:** schema.org `Event` JSON-LD is emitted **only** on `/evenements/` leaf pages ([`landing/src/seo/event-jsonld.ts`](../landing/src/seo/event-jsonld.ts)). Partner events also set `organizer.url` from [`landing/src/partners.ts`](../landing/src/partners.ts). Cours pages add `Course.provider.url` for Herencia. City `/soirees/` and `/stages/` pages use `ItemList` + URL links (no nested `Event` markup).

**Conversion:** single CTA `Télécharger LatinGo` on SEO pages (`seo-download.js`). Trust = rich on-page data (address, prof, level, horaires). Outbound links only for allowlisted partners (Herencia on Pau cours pages and school rows; Latino Dax Festival on the festival event page).

**Event lifecycle:** catalog fetch includes **historical** events (`include_past` + monthly windows); past events keep stable URLs with “événement passé” + links to upcoming city pages. See [strategy/SEO-GEO.md](strategy/SEO-GEO.md).

Intro copy: `landing/src/seo/intro-copy.ts` + `intro-data.ts` (data-driven French sentences per page). SEO shell loads **Questrial**, brand top bar + **Télécharger**, hero scrim (not full-page blur). Footer: one **Autour de {ville}** block with soirée counts; other cities in `<details>`. Validation: `landing/scripts/seo-round2-check.ts`. Sitemap `<lastmod>` per resource where available.

Cities: `LISTED_CITIES` in `landing/src/seo/config.ts` (Anglet, Bayonne, Biarritz, Bidart, Hossegor, Capbreton, Irun, Saint-Sébastien, Dax, Mont-de-Marsan, Pau, Tarbes).

### Crawlers

- `landing/public/robots.txt` — allow Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, **GPTBot**, **ChatGPT-User**, **ClaudeBot**, **anthropic-ai**, **Applebot**, **Google-Extended**; sitemap URL.
- `landing/public/404.html` — `noindex`, visible `<h1>`, links back to home and Bayonne salsa soirées.
- `llms.txt` — generated from `seo-manifest.json` (`landing/src/seo/llms-txt.ts`) on `fetch-events`, `write-manifest`, and `generate-seo`. Writes `public/llms.txt` (Vite copies it) and `dist/llms.txt`. **Edit the generator, not the file by hand.**
- **IndexNow** — key file `landing/public/{key}.txt` (public by design). After each GitHub Pages deploy, `npm run submit:indexnow` waits for the live key URL, then POSTs the sitemap to `https://api.indexnow.org/indexnow`.

### Outside this repo

- Google Search Console: request index of `/`, `/salsa/bayonne/`, `/salsa/bayonne/soirees/` after deploys that change titles.
- Bing Webmaster Tools + sitemap (Copilot). After the IndexNow key is live, Bing’s “IndexNow” recommendation should clear on the next site scan.
- Apex teaser `noindex` + canonical to www (latingo-app worker).
- Store listings: same Sud-Ouest + city wording.

## Analytics

CTA elements expose `data-event` attributes (store badges, navbar, FAQ, organizer contact, social). No analytics script is loaded in `index.html` yet.

## Design tokens

Tailwind config in `landing/tailwind.config.js`:

| Token | Hex |
|-------|-----|
| background | `#0F0F14` |
| surface | `#1C1C24` |
| coral | `#FF4E3A` |
| gold | `#FFB830` |
| primary-text | `#F5F0EA` |
| secondary-text | `#9B97A3` |

Similar palette to media engine Noche theme but independently configured.

## Assets

Images in `landing/public/images/`. App screenshots: `screenshot-*.jpg`. Section backgrounds include `hero-dance.png`, `dance-club-crowd.png`, `dance-social-neon.png`, `dance-coastal-sunset.png`. Social preview: `og-image.png` (1200×630 preferred; currently Party lockup).

## Relationship to media engine

| | Media engine (`src/`) | Landing (`landing/`) |
|--|----------------------|---------------------|
| Build | Root `package.json` | `landing/package.json` |
| Output | PNG files in `output/` | Static HTML in `landing/dist/` |
| API | Reads api.latingo.fr | Build-time `GET /events` + `GET /classes` |
| Deploy | Manual / GitHub Actions | GitHub Pages auto |

## Strategy reference

Marketing positioning and copy principles: [../site_context.md](../site_context.md).
