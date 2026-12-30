# Roadmap

GTM and marketing strategy source of truth: **latingo-app** `docs/strategy/` (CONTEXT, ROADMAP, IDEAS, DECISIONS). This repo renders the assets and delivers them by Google Drive + Gmail.

## Shipped (Phase 0–1)

- Strategic decisions locked
- Scaffolding: tokens, components, renderer, preview server
- Visual iteration: logo, TLS, image cropping, layout
- Working render pipeline with real API data
- Weekly digest carousel (Template 1)
- Ce Soir story template (Template 2) + closing story (*ENCORE !*, leftover polaroids; cap 3 events, wired in `publish-stories-today`)
- Template extraction into `src/templates/weekly-digest/` and `src/templates/ce-soir/`
- Publisher: Google Drive + Gmail, captions. Optional R2 upload only when `R2_PUBLIC_URL` is set.
- Marketing landing page at www.latingo.fr (Aug 2026 overhaul: both-store CTAs, local proof, live events preview)
- **Scheduled delivery** — Monday podium story, Tuesday week carousel, and CE SOIR stories via GitHub Actions (Drive + Gmail)

## Phase 2.5 — API hygiene (current)

- [x] Add `status` fields to `MediaEvent` type
- [x] `activeEventsOnly()` / `cancelledEventsOnly()` in API client
- [x] Filter before carousel selection in render scripts
- [x] Mock data includes cancelled event; carousel excludes it
- [x] `docs/` structure + `AGENTS.md`

## 5-pillar editorial framework (from latingo-app strategy, Aug 2026)

| Pillar | This engine | Manual / other |
|--------|-------------|----------------|
| **1. Ce week-end** | **Automated** — Mon top-3 story + Tue carousel | — |
| **2. Ancrage local / FOMO** | **Partial** — CE SOIR stories; hero picks via `selectSpicyEvents()` | Venue-specific spotlight posts; organizer tags (pending) |
| **3. Produit** | — | Screen-record reels (Radar, map, filters) — no video pipeline here |
| **4. Fondateur / communauté** | — | Founder posts, IRL content bank (latingo-app ROADMAP) |
| **5. Organisateurs** | Monday podium story (peer FOMO) | Same-morning WhatsApp + `@` tags; claim/create in app |

## Phase 3 — n8n orchestration (optional)

Cron → API query → render → deliver PNGs to admin/founder. **Note:** GitHub Actions already covers publish cron; n8n is optional if founder wants a visual workflow.

## Phase 4 — Thursday lens templates

Aligned with Instagram calendar ([CONTEXT.md](CONTEXT.md)): Thursday lens cycle `dance → area → dance → stats → …`. Full spec: [THURSDAY-LENS.md](THURSDAY-LENS.md).

- [x] **Docs** — DECISIONS, CONTEXT, PRD, DEPLOYMENT, THURSDAY-LENS.md
- [x] **`src/config/areas.ts`** — city → BAB / Landes / Béarn / Euskadi
- [x] **`src/utils/thursday-selector.ts`** — Thu–Sun window, SBK tiers, variants, ledger, Tue overlap
- [x] Template 3 — Dance spotlight + **autres danses** bundle variant
- [x] Template 4 — **Area focus** (four areas, replaces city-focus)
- [x] Template 7 — Weekly stats + **Salsa vs Bachata duel** variant
- [x] Template 9 — Cross-border as **area-slot variant**
- [x] **Party visuals** — `thursday-lens/` (dance/area/autres covers + 3 flyers + closing; spicy standalone; radar/duel/cross-border)
- [x] **Review workflow** — local/manual preview (`render:thursday-preview`). Cloudflare cron does not dispatch a Wednesday preview. Thursday's stories email includes the feed pack. `job=thursday` is a separate manual deliver.
- **Rentrée / seasonal** — Template 8; replaces a feed slot when warranted (manual)
- New event alert — Template 6 — **not** a daily IG habit; rare teaser only
- Map digest — Template 5 (future)

**Autonomous delivery:** Monday weekend podium story, Tuesday week carousel, and Thu/Fri/Sat CE SOIR stories. The Thursday stories email also includes the feed pack. A separate manual Actions job (`job=thursday`) can deliver a founder-approved lens pack.

## Still open

- [ ] **Organizer `@`-tagging in captions** — read `ig_handle` from a future API field or the latingo-app playbook; `caption.ts` still leaves a manual placeholder
- [ ] Reliable error alerting (optional — founder monitors Actions today)
- [ ] Map digest template (future)

## Known gaps

- **Reels / video** — no automated pipeline. IRL footage banked manually; publish via Instagram app or separate tooling.
- **Story link stickers** — PNGs have no ticket link or sticker. The founder posts the JPEG by hand.
- **Landing SEO / GEO** — Phase A–B in progress per [SEO-GEO.md](SEO-GEO.md): durable event pages, cours/stages enrichment, schema fixes, maillage, ce-week-end, hyperlocal blocks, homepage crawlable H1, IndexNow after deploy, allowlisted partner links. Founder: GSC/Bing sitemap + index requests (checklist in SEO-GEO). Apex teaser `noindex`/canonical in latingo-app (see [LANDING.md](../LANDING.md)).

## Future ideas

- Extract duplicated `selectDiverseEvents` into a shared util if a second caller appears
- Event rotation seed / anti-repeat logic for carousel selection
