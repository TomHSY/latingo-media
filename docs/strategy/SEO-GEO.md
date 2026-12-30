# SEO & GEO — LatinGo (www.latingo.fr)

Source of truth for organic search and generative-engine visibility of the landing site (`landing/`). Technical implementation lives in [LANDING.md](../LANDING.md) and code under `landing/src/seo/`.

## Executive summary

LatinGo has a solid **SSG SEO foundation** (city×style hubs, `/cours/`, `/soirees/`, event teasers, sitemap, `robots.txt` open to AI bots, generated `llms.txt`). **Gaps:** almost no visibility on **generic local queries** (dominated by sabaki.dance, airdancia.com, schools); **event pages disappeared** after dates passed (link rot); **low external authority**; cours catalog under-exposed on the web despite being a **comparative strength** vs scrapers.

**Strategy:** durable enriched event pages, hyperlocal city content, **rich `/cours/` pages** (schools, schedule, teacher, level), **stages** hub + threshold city pages, outbound links only for allowlisted partners (single CTA = app), local backlinks.

## Locked decisions (2026-12 audit)

| Topic | Choice |
|-------|--------|
| Past events | Keep ~historical events as **indexable** pages with enrichment + series consolidation (anti-thin). |
| Outbound links | **None** on SEO pages except named partners in [`landing/src/partners.ts`](../../landing/src/partners.ts) (Latino Dax Festival, Herencia Dance Experience). No ticket/FB links. CTA = Télécharger LatinGo. |
| Stages | **Hybrid:** `/stages/` regional hub always; `/{style}/{city}/stages/` only if ≥3 upcoming stages; inline block on `/soirees/`. |
| Cours | Enrich `/cours/` (weekly grid, schools section, teacher/level/time). Dedicated school pages when `actor_id` KG is public (latingo-app). |
| Series | Detect recurring soirées by venue + title similarity (`series.ts`); pages `/series/…` + block on city soirées. **Active** if last date within `max(21d, 1.5×median interval)` or a future date exists. |
| City radius | **`AROUND_KM = 8`**: neighbouring soirées listed only within 8 km, labelled by commune. **No `/soirees/` page** for a city with zero own upcoming soirées (links via nearby cities). |
| Lieux | Geo clusters ≤150 m (`venues.ts`): name from address segment, school at same coords, title after « à/chez », else street if ≥3 events; filter country/commune false positives. |
| Style pages | On `/{style}/…/soirees/`, sort **mono-style** → two styles → full SBK before date. |
| Index host | `www.latingo.fr`; apex 301 → www. |

See [DECISIONS.md](DECISIONS.md) for dated rows.

## Visibility diagnostic (method)

Measure with Google Search Console, Bing Webmaster, and periodic checks on brand vs local generic queries. Benchmark list (24 queries): brand (LatinGo, LatinGo application…), local (bachata Bayonne, salsa Biarritz…), temporal (ce week-end…), national (agenda salsa France…). Track: presence, cited URL (brand vs page), competitors cited.

**Observed pattern (Dec 2026):** strong on **brand**; weak on **generic local**; national app-intent queries may list LatinGo among regional options.

## Technical architecture

```
api.latingo.fr (GET /events, /classes)
  → landing/scripts/fetch-events.ts → catalog.json
  → vite build + generate-seo-pages.ts (renderToStaticMarkup)
  → landing/dist/ (GitHub Pages)
```

- **SEO pages:** full HTML + JSON-LD at build time.
- **Homepage:** CSR SPA. Raw HTML keeps a crawlable `<h1>` and city/partner links in `#root` (Bing Site Scan ignores `<noscript>`-only headings). React replaces `#root` on load.
- **Catalog window:** homepage stats stay on the next 30 days. SEO pages also fetch **festivals up to 12 months** ahead. `Saint-Lon-les-Mines` aliases to Dax.
- **Refresh:** push to `main` + daily cron (`refresh-landing.yml`). After Pages deploy, CI pings IndexNow.

## Priority problems (P0–P3)

| P | Issue | Mitigation |
|---|--------|------------|
| P0 | Generic local invisibility | Content + authority + durable event URLs |
| P0 | Past event 404s | Keep pages; past state + link to city/upcoming |
| P0 | No backlinks | School/orga outreach (playbook below) |
| P1 | Thin Event JSON-LD | **Shipped:** full `Event` on `/evenements/` only (`event-jsonld.ts`); city lists use `ItemList` links, not nested Event |
| P1 | Thin city/cours pages | Hyperlocal blocks + cours grid |
| P2 | Home CSR | Static `<h1>` + crawlable links in `#root` (Bing ignores noscript-only H1); optional prerender later |
| P3 | Uniform sitemap lastmod | Per-resource lastmod |

## Scores (Dec 2026 audit, indicative)

SEO technical ~72, indexability ~60, content ~55, local SEO ~45, structured data ~68, GEO ~58, authority ~12, brand visibility ~70.

## Founder actions (not in CI)

### Google Search Console / Bing

1. Verify `www.latingo.fr` (file in `landing/public/google5e906812a5a537c9.html`).
2. Submit `https://www.latingo.fr/sitemap.xml`.
3. Request indexing after deploy: `/`, `/salsa/bayonne/soirees/`, `/salsa/bayonne/cours/`, `/stages/`, priority cities (Bayonne, Anglet, Bidart, Hossegor, Pau).
4. Bing Webmaster: same sitemap. IndexNow is wired in CI (`submit:indexnow` after landing deploy).

### Authority playbook

- Ask each listed **school/organizer** for a site link: “Nos soirées sur LatinGo” → relevant `/{style}/{city}/` page (**dofollow** on their site).
- Reciprocal partners already linked from LatinGo: [Latino Dax Festival](https://www.latinodaxfestival.fr/) → `/evenements/2027-07-02-dax-e853c590/`; [Herencia Dance Experience](https://www.herenciadance.fr/) → `/salsa/pau/cours/` and `/bachata/pau/cours/`.
- Post **city/week-end page links** in local FB groups (nofollow but drives brand search).
- Pitch **Sud-Ouest / France Bleu Pays Basque** + tourism offices: hyperlocal SBK calendar story.
- Do **not** rely on personal IG/FB profile links for SEO (nofollow).

## Competitors (reference)

sabaki.dance (broad scrape + Event schema), airdancia.com, agendadanse.com, fiesta-sbkr.com, school sites (dansesandrine.com…). LatinGo edge: **first-party Sud-Ouest completeness**, **class timetables**, cross-border BAB/Pau/Landes.

## Roadmap phases

| Phase | Scope |
|-------|--------|
| A (7d) | Doc, past events fetch, Event schema, site schema, 404 |
| B (30d) | Maillage, home crawl hints, ce-week-end, hyperlocal, cours, stages |
| C (90d) | Series pages, lieu/orga when API exposes actors, webhook rebuild (optional) |

## Optional automation (cross-repo)

Today the landing rebuilds on push to `main` and via the daily `refresh-landing` workflow (~08:00 Paris). For fresher SEO after API changes:

1. **latingo-app (FastAPI):** on event/class write, call GitHub `repository_dispatch` (`event_type: refresh-landing`) with a PAT scoped to this repo.
2. **API data quality:** populate `organizer_name` on `list_events` (today often only on `GET /events/{id}`) and expose public venue/organizer actors when the KG is ready.

No webhook is wired in CI yet — founder/dev configures dispatch when needed.

## Deferred: pages lieu & organisateur

Blocked on public `EventActor` (venue/organiser) in **latingo-app**. Until then, parse place hints from `address` and show `organizer_name` when the API returns it.

## Related docs

- [LANDING.md](../LANDING.md) — URL patterns, deploy, llms.txt
- [API.md](../API.md) — consumer contract for `GET /events` / `classes`