# Product Requirements — Media Templates

## Format dimensions

| Format | Size | Use |
|--------|------|-----|
| Carousel | 1080×1350 (4:5) | Weekly digest |
| Story | 1080×1920 (9:16) | Ce soir, cancellation alerts |
| Square | 1080×1080 (1:1) | Facebook |

## Instagram rules

Instagram is a **teaser**, not the product. See [strategy/CONTEXT.md](strategy/CONTEXT.md) for full scarcity rules.

1. Carousel shows 4 of N events; closing slide says "+X autres sur l'app"
2. Daily CE SOIR stories: **max 3 event stories**; if today has more, a closing story points to the rest on the app. Skip the closer when remaining is 0.
3. Show image + title + city + dance type only — no address, ticket link, or full description
4. **Carousels:** never include cancelled events
5. **Stories:** cancelled events appear with "ANNULÉE" mark so users are informed
6. **Stories links:** the current Graph API flow is image-only; clickable link stickers are deferred until official API support

## Content calendar

All times **Europe/Paris**. Full editorial rules: [strategy/CONTEXT.md](strategy/CONTEXT.md). Locked decision: [strategy/DECISIONS.md](strategy/DECISIONS.md).

| Schedule | Format | Content |
|----------|--------|---------|
| Mon 16:00 | Story (9:16) | *Le top 3 LatinGo* / *du week-end dernier* — prev Fri–Sun (engagement rank) |
| Tue 16:00 | Carousel (4:5) | "Où danser cette semaine?" — 4 events Tue–Sun (officiels pinned) |
| Thu 16:00 | Stories + feed | CE SOIR ≤3 + closing; Thursday lens or soirée spicy |
| Fri 16:00 | Story (≤3 + closer) | CE SOIR |
| Sat 12:00 | Story (≤3 + closer) | CE SOIR |

Delivery is **Drive + email** (Meta paused) — see [DEPLOYMENT.md](DEPLOYMENT.md). Thursday rotation: [strategy/THURSDAY-LENS.md](strategy/THURSDAY-LENS.md).

## Templates

### Template 1: Weekly digest carousel — SHIPPED

- **Slide 1 — Cover:** "Où danser ce week-end?" + date range + count
- **Slides 2–5 — Events:** Event image + date/time badge + title + city + dance type pills
- **Slide 6 — Closing:** "+X autres soirées sur l'app" + CTA + app store badges

Implementation: `src/templates/weekly-digest/`

### Template 2: Ce Soir stories — SHIPPED

**Event story** (`EventStory`): pin + cream paper sheet, *CE SOIR !*, time/city, flyer, title, dance pills. When `status === 'cancelled'`: *ANNULÉE*, dimmed flyer, optional `cancellation_reason`.

**Closing story** (`ClosingStory`): same pin + paper language — not a squeezed Thursday closer. *ENCORE !*, leftover-event polaroids (face-up + reverse cards covering them), then *N autres soirées ce soir* / *t'attendent sur l'app* / Funtastic *LatinGo* (not the Pack1 gradient lockup — yellow « o » vanishes on cream) / *Lien en bio*.

**Cap:** max **3** event stories. If today has more, story 4 is the closer (`remaining = N − 3`, leftover flyers). If N ≤ 3, skip the closer.

Implementation: `src/templates/ce-soir/`. Preview: `/preview/story/closing`. Publish scripts still post one story per event until the cap is wired in `publish-stories-today`.

### Template 2b: Weekend podium story — SHIPPED

**Single story** (`WeekendPodiumStory`): cream Party canvas, gold/silver/bronze podium, headline *Le top 3 LatinGo* / *du week-end dernier*, three flyers with medals (no washi tape, no day/city caption on the PNG). Rank = `view_count + 4 × rsvp_count` on **previous Fri–Sun**; one seat per distinct non-generic `source_url`; recurring socials only as backfill. Skip if pool &lt; 8. No view counts, no organizer CTA on the PNG. Email body lists ranks for manual `@` tags. Officiel does **not** add ranking points — see [CONTEXT.md](strategy/CONTEXT.md#weekend-podium--organizer-fomo).

Implementation: `src/templates/weekend-podium/`. Scripts: `publish:weekend-podium`, `publish:podium-if-scheduled`. Preview: `/preview/story/weekend-podium`.

### Templates 3–9 — Phase 4 (Thursday lens)

Party scrapbook (cream / ink / polaroids) — **not** a Tuesday carousel clone. Implementation: `src/templates/thursday-lens/` (thin re-exports under `dance-spotlight/`, `area-focus/`, `weekly-stats/`, `cross-border/`).

| # | Name | Description |
|---|------|-------------|
| 3 | Dance type spotlight | Cover + **3 flyer slides** + closing. Headline e.g. *"3 soirées bachata ce week-end"*. Couple doodle, triangle apex up. **Autres danses** fallback (`CoverAutresDanses`): same 3-polaroid triangle **flipped** (two on top, hero at the bottom), stars, tape on all three, headline *Et si tu sortais des sentiers battus ?* |
| 4 | Area focus | Same carousel shape. Headline e.g. *"Où danser au Pays Basque ce week-end ?"*. Four areas: BAB, Landes, Béarn, Euskadi. Cover is headline-only (no style-count subhead on the PNG). |
| 5 | Map digest | Pins on map — future |
| 6 | Soirée spicy | Standalone feed template *"Alerte : soirée spicy !"*: dark ember wash (no flames), pepper doodle, one polaroid. For an official/special event — **not** weekly carousel slides 2–4. |
| 7 | Weekly stats | **Radar danse** (dark, drum + corner notes) or **Salsa vs Bachata duel** when both ≥ 5 |
| 8 | Seasonal/thematic | Manual trigger (été, festivals, **rentrée** September restart) |
| 9 | Cross-border | Area-slot variant. Headline *"De quel côté préfères-tu danser ?"*; FR/ES flag stickers + counts. |

**Thursday window:** Thu–Sun events only. Exclude Tue carousel IDs. Dance / area / autres danses carousels: cover + 3 flyers + closing "+X autres". Full spec: [strategy/THURSDAY-LENS.md](strategy/THURSDAY-LENS.md).

### Pending / gaps (not templates)

| Item | Status | Notes |
|------|--------|-------|
| **Organizer `@`-tagging** | Planned | Caption append from latingo-app playbook `ig_handle` or future API; not in `caption.ts` yet |
| **Landing SEO pages** | Shipped | www style + event HTML, sitemap, robots; cards → `/evenements/…/`; teaser on event page only. See [LANDING.md](LANDING.md). |
| **Reels / video** | Gap | No video pipeline; IRL footage published manually |
| **Facebook Page** | Code shipped | Enable when `FB_PAGE_ACCESS_TOKEN` + `FB_PAGE_ID` set — see DEPLOYMENT.md |

### Future: Soirée annulée story

Dedicated story when a previously featured event gets cancelled. Aligns with LatinGo trust positioning. See [strategy/ROADMAP.md](strategy/ROADMAP.md).
