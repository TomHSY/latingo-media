# Architecture

## Repo layout

This repository contains two independent subprojects:

| Path | Purpose | Stack |
|------|---------|-------|
| `src/` | Media engine — render social PNGs from API data | React SSR + Playwright + Node |
| `landing/` | Marketing site (app download funnel) | React + Vite + Tailwind |

See [LANDING.md](LANDING.md) for the landing subproject.

## Media engine stack

- **Language:** TypeScript
- **Rendering:** React SSR (`renderToStaticMarkup`) → HTML → Playwright screenshot → PNG
- **Runtime:** Node.js with `--use-system-ca` (TLS for api.latingo.fr)
- **Delivery:** Google Drive folder + Gmail (caption in the body, JPEGs attached)
- **Orchestration:** Cloudflare Worker cron → GitHub Actions. n8n is not wired.

## Render pipeline

```
API fetch → activeEventsOnly (carousels only) → select events → React SSR → HTML
  → Playwright page.setContent → screenshot → PNG in output/
```

Story scripts may include cancelled events. Qualifying rows use `CancelledStory` or the CE SOIR card's ANNULÉE treatment. A popular cancellation can also send an immediate pack (`publish:cancelled-story`).

## Event selection (carousel)

1. Fetch events for date range
2. Filter to active only (`status !== 'cancelled'`)
3. Score and rank candidates with RSVP/views/popularity plus diversity bonuses
4. Apply recurring down-rank heuristic (no hard exclusion without API metadata)
5. Select top 4 with **city diversity** and **dance diversity** bonuses
6. Closing slide: total active events minus 4

The Tuesday job is one week carousel. Selection uses `fetchTueSunWeekEvents` (events from Tuesday through Sunday). Packs are JPEGs for the founder to post. The PNGs do not include ticket links or link stickers.

## Image handling

- Source aspect ratios vary: 746×1600, 800×800, 800×450, etc.
- Fixed height container (820px), `object-fit: cover`, `object-position: center top`
- Fallback: branded gradient when `image_url` is null

## Project structure

```
latingo-media-engine/
├── src/
│   ├── tokens/              # party.ts (live), noche.ts (concepts + brand boards), dance-types.ts
│   ├── components/          # party/ scrapbook, DanceTypePill, EventImage, layouts/
│   ├── templates/
│   │   ├── weekly-digest/   # Tue carousel: Cover, EventSlide, ClosingSlide
│   │   ├── weekend-podium/  # Mon story: top 3 prev Fri–Sun
│   │   ├── ce-soir/         # EventStory + ClosingStory (max 3 events, then closer)
│   │   ├── thursday-lens/   # Production Thursday (Party): dance/area/autres covers, flyer, spicy, closing, radar, duel, cross-border
│   │   ├── annulee/         # ANNULÉE story
│   │   ├── store/           # App Store & Play Store screenshots + Play feature graphic (Party)
│   │   ├── social/          # Facebook Page cover variants
│   │   └── thursday-concepts/  # Noche exploration gallery (not production)
│   ├── renderer/            # render.ts (Playwright)
│   ├── api/                 # client.ts — auth, fetch, activeEventsOnly
│   ├── publisher/           # Drive, Gmail, captions; optional R2 upload for Thursday preview URLs
│   ├── scripts/             # render-real, render-week, publish-real, test-api, …
│   ├── mock/                # Fake events for offline render
│   ├── utils/               # dates.ts (French formatting)
│   ├── server/              # preview.ts (Express :3456)
│   └── types.ts             # MediaEvent, MediaFormat, DIMENSIONS
├── landing/                 # Marketing site (separate package.json)
├── assets/                  # icon-text.png (logo)
├── output/                  # Generated PNGs (gitignored)
├── docs/
├── AGENTS.md
├── .env                     # API credentials (gitignored)
└── package.json
```

## Key scripts

| Script | File | Purpose |
|--------|------|---------|
| `render:real` | `render-real.ts` | Weekend carousel + stories from live API |
| `render:week` | `render-week.ts` | Week-scoped carousel; optional Drive upload |
| `publish:real` | `publish-real.ts` | Tuesday week carousel → Drive + Gmail |
| `render:test` | `test-render.ts` | Offline render from mock data |
| `test:api` | `test-api.ts` | API diagnostic + image analysis |
| `preview` | `preview.ts` | Local preview server |

Additional one-off scripts: `render-week-stories.ts`, `render-story-d.ts`, `rerender-sbrk.ts`, `upload-drive.ts`.

## Publishing pipeline

`src/publisher/` handles post-render delivery:

- `deliver.ts` — JPEG conversion, Drive upload, Gmail, `SENT.txt`
- `gdrive.ts` — Drive + Gmail client
- `caption.ts` — French captions (carousel, Thursday feed, story email lines)
- `upload.ts` / `r2.ts` — optional public URLs when `R2_PUBLIC_URL` is set (Thursday preview). Not the delivery path.
