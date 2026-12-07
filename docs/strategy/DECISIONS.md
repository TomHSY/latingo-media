# Decisions

Locked technical and product choices. Add new rows when making irreversible decisions — don't revisit without good reason.

| Date | Decision | Reasoning |
|------|----------|-----------|
| 2026-12-07 | SEO audit rollout: past events, no outbound SEO links, stages hybrid, cours enrichment | Keep historical event pages indexable (enriched, series anti-thin). SEO pages: **no** ticket/FB/official outbound links; CTA = app only. Stages: regional `/stages/` + city `…/stages/` only if ≥3 upcoming + inline on `/soirees/`. Cours pages: full timetable + schools section (dedicated school URLs when KG public). See [SEO-GEO.md](SEO-GEO.md). |
| 2026-12-07 | Landing GEO: Sud-Ouest title, stages as events, generated `llms.txt` | Homepage `<title>` is *LatinGo — Cours et soirées SBK du Sud-Ouest* (not Pays Basque). Stages also on `/soirees/` with chips; regional `/stages/` hub added per SEO-GEO. City pages use answer-first intros. `llms.txt` from `seo-manifest.json`. robots.txt allows GPTBot / ChatGPT-User / ClaudeBot / Applebot / Google-Extended. See [LANDING.md](../LANDING.md). |
| 2026-12-05 | Weekend podium does not boost officiel into the ranking | Top 3 score stays `views + 4×RSVPs` on last Fri–Sun. Officiel, carousel pin, and Thursday spicy are dancer teasers — they must not add ranking points. Pitch is reclaim/control of an already-listed night, not “join to buy the podium.” Conversion happens in WhatsApp + mention tags the morning the story goes up, not on the PNG. |
| 2026-12-05 | Mon podium + Tue carousel | **Monday 16:00** — one story *Le top 3 LatinGo / du week-end dernier* (prev Fri–Sun top 3). **Tuesday 16:00** — week carousel (`fetchTueSunWeekEvents`). Supersedes the Monday carousel. Cloudflare cron: `weekend-podium` + `instagram-carousel` (the workflow name; delivery is Drive + Gmail). |
| 2026-12-04 | Drive + Gmail replaces Meta publish | LatinGo Media Engine app restricted; founder posts from phone. Pack in Drive `1e6S2ipDo4luoYBwPe1h9PFoM66IjkDlW`, caption in email body. Captions: gpt-4o, `#LatinGo` `#sbk` + 3 contextual tags. Supersedes 2026-09-04 publish times → Thu/Fri stories 16:00, Sat 12:00. |
| 2026-12-04 | Thursday cycle six steps | `dance → rest → area → rest → stats → rest`; advance every Thursday. Spicy officiel replaces feed that week. |
| — | Playwright over Puppeteer | Better DX, reliable font loading |
| — | Base64 logo embedding | Relative URLs don't resolve in `about:blank` |
| — | `tsx --use-system-ca` in npm scripts | Node must trust api.latingo.fr TLS cert |
| — | Fixed 820px image container | Flex failed with extreme aspect ratios; object-fit cover is reliable |
| — | `object-position: center top` | Event posters usually put title at top |
| — | Server-side React only | No client hydration; renderToStaticMarkup + screenshot |
| 2026-06 | Carousels exclude cancelled events client-side | API includes but deprioritizes cancelled; digest must not promote dead events |
| 2026-06 | Stories show cancelled events with visual mark | Users need to know when a soirée is off; trust positioning |
| — | Instagram = teaser, app = product | Scarcity rules; no full event details on social |
| — | Separate repo from latingo-app | Media engine is read-only API consumer; independent deploy cadence |
| — | Landing in same repo, separate build | Shared brand; `landing/` has own Vite config and GitHub Pages deploy |
| 2026-08-21 | Own-channel Meta publishing is sanctioned | Superseded 2026-12-04 by Drive + Gmail. Was: publishing to our own IG/FB via Graph API, distinct from latingo-app's killed WhatsApp group automation. |
| 2026-08-21 | Lead with completeness, not user count | Marketing copy uses event-completeness ("500+ soirées") not install/user counts until scale justifies it. Aligns with neutral brand voice. |
| 2026-08-21 | Facebook Page publish — enable next | Superseded 2026-12-04. The Facebook publisher is not in the repo. Delivery is Drive + Gmail. |
| 2026-09-04 | IG publish times: stories 17:00 weekdays / 12:00 weekend; carousel Tue 18:00 | After-work / pre-soirée window for weekday stories; weekend noon for afternoon events. Tue 18:00 feed for likes. Thursday lens archived from cron. |
| 2026-08-25 | Thursday lens cycle | `dance → area → dance → stats → area → dance → area → stats` (repeat). Prefer dance/area; stats every 4th week in the cycle. Avoid same-week event overlap with Tue carousel. |
| 2026-08-25 | Thursday event window | Thu–Sun only (Europe/Paris), forward-looking. Not full ISO week. Exclude Tuesday carousel event IDs before selection. |
| 2026-08-25 | Thursday geography | **Area** not city: BAB, Landes, Béarn, Euskadi. City → area mapping in `src/config/areas.ts`. |
| 2026-08-25 | SBK tier selection | Dance spotlights prioritize pure / partial-SBK events over full SBK when picking 3 cards. Copy adapts when mix is mostly SBK. |
| 2026-08-25 | Rare dances bundle | Zouk, Semba, WCS, Tango grouped as **autres danses** single spotlight. Trigger ≥ 3 combined events in Thu–Sun window. |
| 2026-08-25 | Thursday slot variants | Stats: Salsa vs Bachata duel when both ≥ 5. Area: cross-border FR/ES when Euskadi ≥ 4 and French areas ≥ 4 combined. |
| 2026-08-25 | Thursday publish gate | **Founder must review rendered template before any Thursday publish.** Preview renders Wed (DRY_RUN); publish requires manual `workflow_dispatch` only — no auto cron with `DRY_RUN=false`. |
| 2026-09-08 | Landing store badges ≠ event teasers | Hero/Footer **Télécharger** stay Play/App Store URLs. Homepage event cards → **www** `/evenements/…/`; apex `https://latingo.fr/event/{id}?src=seo&camp=…` only from **Ouvrir dans LatinGo** on SEO pages. See [LANDING.md](../LANDING.md). |
| 2026-12-03 | SEO indexable host = www; teaser noindex | Google/Bing/AI cite `www.latingo.fr` style + event HTML (street public, no ticket link). Apex teaser stays share/App Links layer — **noindex**, canonical to www event URL (worker change in latingo-app). Instagram templates unchanged (no address on IG). |
| 2026-12-03 | Party is the public brand | Noche retired for landing, IG carousel/stories, and the app (`ACTIVE_THEME = 'party'`). There is no `render:brand-board` script in this repo. Noche remains on `thursday-concepts/`. Landing / teaser CTAs use pin salmon `#FC5F68`, not chart hot `#FF3E34`. No emoji in UI — Pack1 doodles/stickers. Teaser: Party pin on the address, no lockup above the flyer. See [CONVENTIONS.md](../CONVENTIONS.md). |
| 2026-12-03 | Thursday lens is Party | Production Thursday templates (`src/templates/thursday-lens/`) use Party (cream/ink, Funtastic, polaroids, Pack1 doodles) — not Noche. Dance/area posts: cover + 3 flyer slides + closing. Spicy is a **separate** official-event template. Noche remains on `thursday-concepts/` exploration. There is no brand-board script. See [THURSDAY-LENS.md](THURSDAY-LENS.md) and [CONVENTIONS.md](../CONVENTIONS.md). |
| 2026-12-03 | CE SOIR cap + closing story | Daily stories: **max 3** event stories. If today has more, last story is `ClosingStory` (*ENCORE !*, leftover polaroids, rest on the app). Skip the closer when remaining is 0. Same pin + paper language as `EventStory` — not a Thursday closer squeezed to 9:16. Cream: Funtastic *LatinGo*, not the gradient lockup. See [PRD.md](../PRD.md) and [CONVENTIONS.md](../CONVENTIONS.md). |
| 2026-09-07 | Distribution role: IG feeds WhatsApp, not follower chase | WhatsApp-group posting is the app's #1 proven channel (~150 installs from one post). IG = content reservoir whose flagship asset is the **complete weekend list** ("les soirées SBK ce weekend"), designed to be re-shared into WhatsApp/DMs with an attributed link. Measure re-shares/link clicks, not follower count. |
| 2026-09-07 | SEO sequencing gated on app knowledge graph | Build now (data exists): technical foundation, city×style, event, "ce weekend"/agenda, and **class** pages (`GET /classes` live), prioritizing demand cities **Anglet, Bayonne, Bidart, Hossegor, Pau** (+ Biarritz, Dax, Irun/Donostia). **Defer** school/venue/teacher pages until the app KG is populated (event↔actor + class↔school linking, latingo-app PRD **P1**) so pages are substantive, not thin. |
