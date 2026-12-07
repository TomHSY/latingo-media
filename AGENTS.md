# LatinGo Media Engine — Agent Instructions

Generates Instagram/social PNG assets from LatinGo event data. Separate repo from the main `latingo-app` monorepo. Also contains the marketing landing page under `landing/` (Play + App Store funnel at www.latingo.fr).

## Stack

TypeScript, React SSR (`renderToStaticMarkup`), Playwright screenshots, Node.js.

## Setup

```bash
npm install
cp .env.example .env   # fill in secrets — see docs/DEPLOYMENT.md
npx playwright install chromium
```

## Commands (media engine — root)

| Script | Purpose |
|--------|---------|
| `npm run render:real` | Carousel + stories from live API |
| `npm run render:week [date] [--upload]` | Week-scoped render + optional Drive upload |
| `npm run publish:real` | Tuesday week carousel → Drive + Gmail (caption in body) |
| `npm run publish:weekend-podium` | Mon weekend top-3 story → Drive + Gmail |
| `npm run publish:stories-today` | CE SOIR stories (max 3 + closing story); Thu adds feed pack |
| `npm run publish:podium-if-scheduled` | Mon 16:00 Paris → weekend podium (GitHub Actions) |
| `npm run publish:carousel-if-scheduled` | Tue 16:00 Paris → carousel (GitHub Actions) |
| `npm run publish:stories-if-scheduled` | Thu/Fri 16:00, Sat 12:00 Paris → stories (+ Thu feed) |
| `npm run render:thursday-preview` | Thursday lens preview (local, DRY_RUN) |
| `npm run render:thursday-gallery` | All 6 Thursday variants for template inspection |
| `npm run publish:thursday-if-approved` | Publish Thursday lens after founder review |
| `npm run render:thursday-stages` | Standalone stages carousel preview (DRY_RUN; skip if < 3 pure stages) |
| `npm run publish:thursday-stages-if-approved` | Publish stages pack after founder review |
| `npm run render:test` | Mock-data render |
| `npm run render:store` | App Store & Play Store screenshot set + Play feature graphic |
| `npm run render:facebook-cover` | Facebook Page cover (1640×1000; cream/ink/salmon + overlay; Ink is the upload) |
| `npm run test:api` | API diagnostic |
| `npm run preview` | Preview server at localhost:3456 |
| `npm run typecheck` | TypeScript check |

TLS for `api.latingo.fr`: npm scripts use [`scripts/run-tsx.mjs`](scripts/run-tsx.mjs) — adds `tsx --use-system-ca` on Windows/macOS only; Linux CI uses default CAs.

## Landing page (`landing/`)

Separate npm project — see [docs/LANDING.md](docs/LANDING.md).

```bash
cd landing && npm install && npm run dev
```

Deployed to GitHub Pages at `www.latingo.fr` on push to `main`.

## Docs

| Doc | Purpose |
|-----|---------|
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Drive + Gmail delivery and GitHub Actions |
| [docs/PRD.md](docs/PRD.md) | Templates, Instagram rules, shipped/planned |
| [docs/API.md](docs/API.md) | LatinGo API consumer contract — update when main repo API changes |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Render pipeline, project layout |
| [docs/CONVENTIONS.md](docs/CONVENTIONS.md) | Party chart (Noche leftover: thursday-concepts + brand boards) |
| [docs/LANDING.md](docs/LANDING.md) | Marketing site, SEO/GEO, `llms.txt` generator |
| [docs/strategy/SEO-GEO.md](docs/strategy/SEO-GEO.md) | SEO/GEO audit, decisions, GSC checklist, authority playbook |
| [docs/strategy/](docs/strategy/) | Brand voice, decisions, roadmap, [THURSDAY-LENS.md](docs/strategy/THURSDAY-LENS.md) |

## Scope rules

- Read-only API consumer — no writes except auth login.
- **Carousels:** exclude cancelled events (`status !== 'cancelled'`) before selection.
- **Stories:** include cancelled events with visual "ANNULÉE" mark so users are informed.
- Instagram shows teasers only — no full address, ticket links, or full descriptions.
- User-facing copy in French; developer communication in English.
