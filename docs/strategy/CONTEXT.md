# Strategic Context

**GTM source of truth:** latingo-app `docs/strategy/` (CONTEXT, ROADMAP, IDEAS, DECISIONS). This file covers content-production positioning only.

## Core insight

LatinGo's event database **is** the content. The bottleneck isn't copywriting — it's **visual production at scale** and **smart communication** on social platforms where other dance event aggregators already exist.

## Competitive positioning

- **LatinGo strengths:** neutral aggregator (not a promoter), exhaustive local coverage, structured data, trustworthy/useful
- **Differentiator:** We don't promote our own events. We're the "TV guide" of local SBK — curated, reliable, easy
- **Cross-border edge:** ~55% of wedge events are in Spanish Basque Country — content can highlight *"l'autre côté de la frontière"* (FR vs ES weekend counts). No local WhatsApp gatherer aggregates both sides.
- **Avoid:** competing with individual event organizers on hype/engagement

## Brand voice

- Useful, neutral, modern, local, concise, community-oriented
- NOT: startup jargon, influencer-style, hype marketing, aggressive growth

## Copy rules (Aug 2026)

- **Lead with completeness** — "500+ soirées listées", "toute la scène SBK du Pays Basque" — not user/install counts until scale justifies it (latingo-app DECISIONS 2026-08-21).
- **One idea per post** — each asset has one job (see 5-pillar framework below).

## 5-pillar editorial framework

From latingo-app strategy session 2026-08-21. Rotate ~3 feed posts/week + stories.

| Pillar | Job | This engine |
|--------|-----|-------------|
| **1. Ce week-end** | Prove completeness | **Automated** — Mon weekend podium story, Tue carousel, daily CE SOIR stories |
| **2. Ancrage local / FOMO** | Locality + hero event | Partial — spicy selection, CE SOIR; organizer/venue tags pending |
| **3. Produit** | Teach app features | Manual reels — not this repo |
| **4. Fondateur** | Trust, community | Manual — founder |
| **5. Organisateurs** | Co-marketing, Phase 2 seed | Monday top-3 story (peer FOMO) + manual `@` tags / WhatsApp — see [Weekend podium](#weekend-podium--organizer-fomo) |

## Instagram = billboard / teaser

Instagram is NOT the product. The app is. Instagram serves as:

- A **billboard** to signal LatinGo exists
- A **teaser** that shows SOME events, never ALL
- A **trust builder** proving the app has real, curated content
- A **funnel** → "See all events in the app"

## Scarcity rules (critical)

1. **Never show all events** — carousel shows 4 out of N, closing slide says "+X autres on the app"
2. **Never show full details** — image + title + city + dance type. NO address, NO ticket link, NO full description
3. **Always create curiosity gap** — "Découvre toutes les soirées sur l'app"
4. **Rotate events** — don't always show the same top 4 (vary selection)
5. **Carousels exclude cancelled events** — filter before selection (see [API.md](../API.md))
6. **Stories inform about cancellations** — cancelled events appear with "ANNULÉE" mark

## Content calendar (Instagram)

All times **Europe/Paris**. Locked Aug 2026 — see [DECISIONS.md](DECISIONS.md).

**Principle:** Instagram is a teaser/billboard (~3 feed posts/week + daily stories). The app is where dancers find the full agenda. Empty feed days are intentional. Do not run a daily “new event added” stream on IG (that belongs in-app).

### Always-on (automated)

| Schedule | Format | Content | Status |
|----------|--------|---------|--------|
| Mon 16:00 | Story (1) | *Le top 3 LatinGo* / *du week-end dernier* — prev Fri–Sun | Drive + email — [DEPLOYMENT.md](../DEPLOYMENT.md) |
| Thu/Fri 16:00, Sat 12:00 | Story (≤3 + closer) | CE SOIR; Thursday email also includes feed pack | Drive + email — [DEPLOYMENT.md](../DEPLOYMENT.md) |
| As needed | Story | ANNULÉE on qualifying cancelled events, plus an immediate pack when a popular event is cancelled | Drive + email |

### Feed (~3 posts/week)

| Day | Format | Content | Who |
|-----|--------|---------|-----|
| **Tue 16:00** | Carousel (4:5) | "Où danser cette semaine?" — Tuesday week carousel, 4 of N | Automated (email) |
| **Wed** | Feed / Reel | App functionality, guide, or demo **or** founder thoughts (rotate; skip if thin) | Manual |
| **Thu 16:00** | Stories + Feed (lens) | Rotation or soirée spicy — see below | Email pack |
| **Fri–Sun** | — | No fixed feed post; stories carry the weekend | Optional one-off Reel only if strong IRL/product clip |

### Thursday lens rotation

Repeat this 8-week cycle (one lens per Thursday):

1. Dance type spotlight  
2. Area focus  
3. Dance type spotlight  
4. Weekly stats  
5. Area focus  
6. Dance type spotlight  
7. Area focus  
8. Weekly stats  
→ then back to dance…

`dance → area → dance → stats → area → dance → area → stats → …`

**Event window:** Thu–Sun only (Europe/Paris), not the full ISO week. Hard-exclude Tuesday carousel event IDs.

**Areas (not cities):** BAB · Landes · Béarn · Euskadi — see [THURSDAY-LENS.md](THURSDAY-LENS.md).

Visuals (Party): dance / area / autres danses = cover + 3 flyer slides + closing (autres cover = same 3-polaroid triangle flipped, stars). Stats = radar or salsa/bachata duel; spicy = separate official-event post. See [THURSDAY-LENS.md](THURSDAY-LENS.md).

**Slot variants** (when data supports them):

| Slot type | Default | Variant |
|-----------|---------|---------|
| Dance | Salsa / Bachata / Kizomba spotlight | **Autres danses** (Zouk, Semba, WCS, Tango bundled) |
| Area | Area focus post | **Cross-border** FR vs ES |
| Stats | Weekly numbers | **Salsa vs Bachata duel** |

**Pre-publish review (required):** Wednesday ~20:00 Paris — engine renders preview PNGs to R2 (`DRY_RUN=true`). Founder reviews URLs in GitHub Actions summary. Thursday — founder triggers manual publish via Actions (`job=thursday`). **No autonomous Thursday publish.**

**Scarcity:** do not reuse the same events on Tuesday’s carousel and Thursday’s lens the same week. Seasonal / thematic posts replace a feed slot when the calendar warrants (rentrée, festivals) — they are not a fixed Monday.

## Weekend podium — organizer FOMO

Monday 16:00 story. One 9:16 Party frame: gold/silver/bronze podium, three flyers, medals, headline **Le top 3 LatinGo** / **du week-end dernier**. Preview: `/preview/story/weekend-podium`.

**Job for dancers:** proof the agenda is alive (same headspace as in-app *Ça a dansé ce weekend*).  
**Job for organizers:** peer comparison — the race already ran without them. No “ajoute ta soirée” on the PNG. Verdict, not a poll (no `?` on the image).

**Score (must stay dancer-driven):** `heat = view_count + 4 × rsvp_count` on the **previous Friday–Sunday**. Same ingredients as the in-app Populaire badge; `is_popular` is not an input (those nights have already ended). Cancelled out. Recurring socials only as backfill. One seat per distinct non-generic `source_url`. Skip the email if the weekend pool is under 8 or three seats cannot be filled. Do not print raw view counts.

**Officiel is not a ranking cheat.** Carousel pin and Thursday spicy are dancer teasers. They may *indirectly* add app opens later; they must not add points to this score. If officiel events start occupying the podium because of extra IG surface, the scoreboard becomes a closed club and FOMO dies.

**Conversion at 0 organizers publishing:** the PNG is seen by dancers who follow @latingo, not by organizers. The action is reclaim/control of an already-listed night:

1. Founder tags the three handles when posting from the phone (email pack lists ranks + titles).
2. Same morning, WhatsApp the three (usually scraped) and 1–2 who missed: *Tes soirées sont déjà sur LatinGo. Celle-là a fini 2e ce week-end. Tu veux la corriger toi-même ? C’est gratuit.*
3. Pitch = listing control + Officiel badge + truthful unique-viewer screenshot if you have one. Not “join to win next week’s top 3.”

Create/claim in the app must stay two-taps; the story can create intent, the app has to catch it.

## Instagram account setup

- **Handle:** @latingo.app (or @latingo_fr)
- **Bio:** "Toutes les soirées SBK près de chez toi 💃🕺\n📍 Pays Basque · Landes · Béarn\n👇 Télécharge l'app"
- **Link in bio:** App store link (or Linktree with app + website)
- **Highlights:** "Salsa", "Bachata", "Kizomba", "App", "À propos"
- **Profile type:** Business/Creator. The founder posts the Drive JPEGs from the phone.

## Landing page

Marketing funnel at [www.latingo.fr](https://www.latingo.fr) — see [LANDING.md](../LANDING.md) and [site_context.md](../../site_context.md). Same brand voice; converts dancers to **Play Store + App Store downloads** with live event previews and a secondary organizer recruitment block. iOS waitlist (Formspree) removed Aug 2026 — both mobile platforms are live.
