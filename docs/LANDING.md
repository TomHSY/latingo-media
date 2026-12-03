# Landing Page

Public marketing site for LatinGo. Converts local SBK dancers into app downloads on **Android and iOS**, builds trust with live event data, and recruits organizers. Lives in `landing/` — separate from the media engine (`src/`).

## Purpose

Single-page funnel: explain the problem, show features, prove local coverage, display live event previews, drive Play Store + App Store installs, recruit organizers. Deployed at **www.latingo.fr**.

Brand voice aligns with [strategy/CONTEXT.md](strategy/CONTEXT.md). Instagram carousel CTAs link to app stores or this site.

## Stack

- React 18 + Vite + TypeScript
- Tailwind CSS 3 (custom dark theme tokens)
- French copy throughout
- DM Sans (Google Fonts)

## Page structure

`landing/src/App.tsx` composes:

```
Navbar → Hero → Problem → Features → LocalProof → EventsPreview → Screenshots → Organizers → FAQ → Footer
```

| Component | Anchor | Notes |
|-----------|--------|-------|
| `Hero.tsx` | `#telecharger` | Kicker (“L'application des danseurs”), headline, hook, `StoreButtons` |
| `Problem.tsx` | — | WhatsApp / FB / IG overload |
| `Features.tsx` | — | Filters, map, Radar |
| `LocalProof.tsx` | — | Cities, venues, “100+ danseurs”, API stats |
| `EventsPreview.tsx` | — | Up to 4 cards + store CTAs. Cards are **not** linked yet — see Planned below |
| `Screenshots.tsx` | — | 5-slide phone carousel |
| `Organizers.tsx` | `#organisateurs` | Organizer recruitment |
| `FAQ.tsx` | `#faq` | Accordion |
| `Footer.tsx` | — | Tagline, social, email, store links |

Shared UI: `StoreButtons.tsx` (Play + App Store badges), `SceneBackground.tsx` (section backgrounds).

**Removed (Aug 2026 overhaul):** `Download.tsx`, `IOSWaitlist.tsx`, Formspree iOS waitlist.

**Legacy (unused in `App.tsx`):** `Banner.tsx`, `Showcase.tsx`, `Trust.tsx`, `HowItWorks.tsx` — safe to delete when cleaning up.

## Store links

Defined in `landing/src/constants.ts`:

| Link | URL |
|------|-----|
| Google Play | `https://play.google.com/store/apps/details?id=fr.latingo.app` |
| App Store | `https://apps.apple.com/fr/app/latingo/id6783507682` |
| Instagram | `https://www.instagram.com/latingo.fr/` |
| Facebook | `https://www.facebook.com/profile.php?id=61590203503679` |
| Contact | `contact@latingo.fr` |

Store badges stay **store URLs**. Play/App Store links never become `deep_link_open` in the app dash — do not add `src`/`camp` on them. Attribution params belong on `https://latingo.fr/event/{id}` teasers (apex host, not `www`).

## Planned (not built)

### Event preview cards → attributed teaser

**What:** In `EventsPreview.tsx`, wrap each soirée card in a link to the app teaser:

`https://latingo.fr/event/{id}?src=seo&camp=landing`

Use the **apex** host (`latingo.fr`, not `www.latingo.fr`). App Links and the Cloudflare teaser worker live on the apex.

**Why:** Today the four cards are display-only; the only CTAs in that section are store badges. A card tap would open the same WhatsApp-style teaser as in-app share, with `src=seo` so Analytique **Link origin** can tell landing traffic from WhatsApp.

**Do not:** put `latingo://` on the public site; put a username on the URL; change Hero/Footer store buttons.

**Depends on:** latingo-app deep-link teaser CTA (P0) so **Ouvrir dans LatinGo** actually opens the app from the teaser. Safe to ship the href earlier — unattributed taps still land on the teaser.

**Contract:** [API.md](API.md) § Deep-link + attribution; latingo-app admin glossary `src=seo`.

## Dynamic event data

Event stats and preview cards are fetched from `api.latingo.fr` at build time:

- Script: `landing/scripts/fetch-events.ts`
- Output: `landing/src/data/events.json` (committed; refreshed on deploy)
- Fallback: `landing/src/data/events.fallback.json` if fetch fails locally
- Runtime filter: `landing/src/data/index.ts` picks up to 4 preview events (this week first, then any future)

**Stats window:** next 30 days, non-cancelled events. Venue count deduped by coordinates or city.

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

Root `package.json` scripts do **not** cover the landing site.

## Deploy

GitHub Actions workflows:

- `.github/workflows/deploy-landing.yml` — push to `main`
- `.github/workflows/refresh-landing.yml` — daily cron + manual trigger

Both fetch events, build `landing/`, deploy `landing/dist/` to GitHub Pages. Custom domain: `landing/public/CNAME` → `www.latingo.fr`.

## Analytics

CTA elements expose `data-event` attributes (store badges, navbar, FAQ, organizer contact, social). No analytics script is loaded in `index.html` yet.

## Design tokens

Tailwind config in `landing/tailwind.config.js` — **Party chart** (aligned with `latingo-app/frontend/src/theme/colors.ts`):

| Token | Hex |
|-------|-----|
| background | `#0B0B0B` |
| surface | `#161616` |
| hot (`coral` alias) | `#FF3E34` |
| punch | `#FC5F68` |
| butter (`gold` alias) | `#FFF6AD` |
| primary-text | `#FFFFFF` |
| secondary-text | `#B8B8B8` |

Marketing typeface: **Questrial** (Google Fonts). Brand lockups in `landing/public/images/brand/` (trimmed from Pack1 — run `python landing/scripts/trim-brand-assets.py` after replacing logo PNGs). Doodles: `landing/public/images/doodles/`; Pack1 stickers: `landing/public/images/stickers/`. UI: `BrandLogo.tsx`, `DoodleIcon.tsx` (doodles + stickers).

## Assets

Images in `landing/public/images/`. App screenshots sourced from repo `pictures/Screenshot_*.jpg`. Section backgrounds include `hero-dance.png`, `dance-club-crowd.png`, `dance-social-neon.png`, `dance-coastal-sunset.png`.

## Relationship to media engine

| | Media engine (`src/`) | Landing (`landing/`) |
|--|----------------------|---------------------|
| Build | Root `package.json` | `landing/package.json` |
| Output | PNG files in `output/` | Static HTML in `landing/dist/` |
| API | Reads api.latingo.fr | Build-time events fetch only |
| Deploy | Manual / GitHub Actions | GitHub Pages auto |

## Strategy reference

Marketing positioning and copy principles: [../site_context.md](../site_context.md).
