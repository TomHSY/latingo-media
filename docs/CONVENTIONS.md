# Conventions

## Design system — Party (active)

**Party** is the live graphic charter: Instagram (Monday weekend podium story, Tuesday carousel, daily stories, **Thursday lens**), the marketing site (`landing/`), and the mobile app (`ACTIVE_THEME = 'party'` in latingo-app).

Media tokens: `src/tokens/party.ts` (aligned with `latingo-app/frontend/src/theme/colors.ts` `Party`). Scrapbook components: `src/components/party/`. Layouts pass `theme="party"` on `StoryLayout` / `CarouselSlideLayout`.

**Noche** (`src/tokens/noche.ts`, DM Sans) is leftover. Production Thursday lens, the Tuesday carousel, and stories use Party. Noche remains on `src/templates/thursday-concepts/` and on the default layout theme plus a few non-production scripts (`test-render`, `compare-layouts`, `render-story-d`). There is no `render:brand-board` script in this repo. Do not use Noche for new landing, teaser, or social work.

Dance-type chip colors stay off-brand (`src/tokens/dance-types.ts`) — same as the app. App UI tokens live in latingo-app, not in this repo.

### Colors (Party)

| Token | Hex | Use |
|-------|-----|-----|
| Ink | `#0B0B0B` | Instagram canvas / app background |
| Surface | `#161616` | Cards |
| Hot | `#FF3E34` | Instagram Funtastic fills, app `accentCoral` |
| Punch | `#FC5F68` | Logo salmon — landing CTAs, teaser **Ouvrir dans LatinGo**, pin G |
| Butter | `#FFF6AD` | Highlights, SBK lockup accent |
| White | `#FFFFFF` | Primary text |
| Secondary | `#B8B8B8` | Subtitles |
| Thursday cream | `#FFF6E8` | Light Thursday canvases (`THURSDAY_CREAM` in `thursday-lens/stage.ts`) |

Landing remaps the canvas warmer (`background` `#171214`, `surface` `#241C1E`) and sets Tailwind `hot` **and** `punch` to `#FC5F68` so buttons match the pin, not fire-engine red.

### Dance type colors

| Slug | Accent |
|------|--------|
| salsa | `#FF6B5A` |
| bachata | `#FFBF47` |
| kizomba | `#B98EFF` |
| zouk | `#5CC8F5` |
| west-coast-swing | `#5EE8B7` |
| semba | `#FF7070` |
| tango-argentin | `#F5A855` |

### Typography

- Instagram display: **Funtastic** (`src/assets/fonts/`; Fredoka fallback)
- Instagram body, landing, event teaser: **Questrial**
- Mobile app: **Outfit**
- Noche leftover: **DM Sans**

### Logo and pictos

- Pin: Party couple + heart + halo — not the old Noche solid-orange couple pin
- Wordmark lockup: Pack1 (`landing/public/images/brand/`; latingo-app `frontend/assets/icon-text.png`)
- Event teaser (`latingo-app` `event_teaser.py`): Party pin next to the address only — **no** LatinGo lockup above the flyer
- UI icons: Pack1 doodles / stickers (`DoodleIcon`) — never emoji
- Thursday lens doodles (`src/assets/party/`): couple doodle (dance cover + stages cover), sun-yellow (area cover), stars (autres danses cover), pepper, drum, notes (flyer + stage cards), salsa/bachata hearts; CSS France/Spain flag stickers on cross-border
- Watermark on media templates: bottom center, ~200px, 0.9 opacity (`BaseLayout.tsx`); logos as base64 (relative URLs fail in Playwright `about:blank`)
- Cream canvases (CE SOIR closing, light Thursday slides): set **LatinGo** in Funtastic hot — do not use `wordmark.png` there (gradient « o » is butter `#FFF6AD` and disappears on cream)

### Ce soir stories (1080×1920)

Production: `src/templates/ce-soir/`. Same pin + cream paper + paperclip as the event stories.

| Canvas | Notes |
|--------|--------|
| Event (`EventStory`) | *CE SOIR !* (or *ANNULÉE*), time/city, flyer, title, pills. |
| Closing (`ClosingStory`) | After at most 3 event stories, only if remaining > 0. *ENCORE !*, leftover polaroids with reverse cards on top, large *N autres soirées ce soir* + *t'attendent sur l'app*, Funtastic *LatinGo*, *Lien en bio*. |

Local preview: `npm run preview` → http://localhost:3456/preview/story/closing

### Weekend podium story (1080×1920)

Production: `src/templates/weekend-podium/`. Cream shine + Pack1 stars, Vecteezy-style gold/silver/bronze podium, medal stickers, no washi tape on flyers. Headline *Le top 3 LatinGo* / *du week-end dernier*. Preview: `/preview/story/weekend-podium`.

### Thursday lens canvases

Production templates live in `src/templates/thursday-lens/` (Party, not Noche). Shared stage: polaroids, cream/ink `ThursdayNight`, ember wash for spicy.

| Canvas | Tone | Notes |
|--------|------|--------|
| Cover (dance) | Cream, darker top gradient | Headline only. Couple doodle top-right. Three polaroids, tape on all, fully in-frame. |
| Cover (zone) | Cream, darker top gradient | Same triangle as dance. Sun doodle top-right. |
| Cover (autres danses) | Cream, darker top gradient | `CoverAutresDanses`. Same 3-polaroid triangle as dance/area, **flipped** (two on top, hero at the bottom). Stars top-right (no sun). Yellow tape on all three. No reverse cards. Headline *Et si tu sortais des sentiers battus ?* — PNG is headline-only. Preview: `/preview/thursday/cover-autres` |
| Cover (stages) | Cream, darker top gradient | `CoverStages`. Same triangle as dance. Couple doodle. Headline *Envie d'apprendre à danser ?* — PNG is headline-only. Preview: `/preview/thursday/stages-cover` |
| Flyer slides | Plain cream, no gradient | Date (black Funtastic) + large polaroid + title/city/chips. Notes doodle. Carousel slides 2–4. |
| Stage cards | Plain cream, no gradient | Numbered 1–3 badge, *Stage* kicker, polaroid, title/city/chips. Notes doodle. No niveau. Preview: `/preview/thursday/stage-card` |
| Soirée spicy | Dark + red ember wash (no flames) | Special official-event post — **not** the weekly carousel middle slides. Pepper doodle. |
| Closing | Cream, darker bottom | Messy polaroid pile (face + reverse cards) + « LE RESTE EST SUR L'APP » / *Plein d'autres soirées t'attendent.* |
| Radar danse | Dark ink | Drum + notes in the four corners. |
| Salsa vs Bachata | Cream | Heart doodles inset from corners; two polaroid piles + counts. |
| Cross-border | Cream | FR/ES flag stickers; headline *De quel côté préfères-tu danser ?* |

Local preview: `npm run preview` → http://localhost:3456 Thursday lens links (raw routes under `/preview/raw/thursday/…`).

### Store screenshots

Production templates live in `src/templates/store/` (Party, no watermark, opaque 24-bit PNGs). Sources are the six captures in `landing/public/images/screenshot-*.jpg`. Render with `npm run render:store` → `output/store/`.

| Format | Canvas | Output | Notes |
|--------|--------|--------|-------|
| `store-apple` | 1320×2868 | `output/store/apple/01-discover.png` … `07-closing.png` | Cream `#FFF6E8` fading to punch salmon `#FC5F68`, Funtastic hot headline, dark Questrial subline, frameless rounded screenshot, alternating Pack1 corner doodle (`07-closing` is a trust/origin closing card). |
| `store-play` | 1080×1920 | `output/store/play/01-discover.png` … `07-closing.png` | Same layout scaled to 9:16 for Play recommendation modules. |
| `store-feature` | 1024×500 | `output/store/feature.png` | Cream `#FFF6E8`, centered 80px safe zone: couple doodle + Funtastic *Où sortir danser* + Questrial *Salsa · Bachata · Kizomba*. Low-opacity corner stars. |

| # | Frame | Headline | Subline | Doodle |
|---|-------|----------|---------|--------|
| 01 | `discover` | Où sortir danser | Toutes les soirées SBK, au même endroit. | `coupleDoodle` (right) |
| 02 | `map` | Des soirées partout autour de toi | Pays-Basque, Landes, Béarn et plus! | `pin` (left) |
| 03 | `classes` | Choisis tes cours | Par ville, par style, par niveau. | `notes` (right) |
| 04 | `agenda` | Crée ton agenda de danse | Tes soirées favorites, enregistrées | `heartSalsa` (left) |
| 05 | `radar` | On te prévient des nouvelles soirées | Ne rate plus rien ! | `drum` (right) |
| 06 | `event` | Toutes les infos au même endroit | Date, lieu, style.. | `stars` (left) |
| 07 | `closing` | Créée par un danseur, pour les danseurs | Fini de chercher dans 10 groupes WhatsApp et Facebook ! | `coupleDoodle` + 3 trust cards + `lockup-full.png` |

Local preview: `npm run preview` → http://localhost:3456/preview/store

## Types

`MediaEvent` in `src/types.ts` mirrors the API `EventOut` shape. Fields used in templates:

- Always: `id`, `title`, `start_datetime`, `city`, `dance_types`
- Often: `image_url`, `rsvp_count`
- Cancellation: `status`, `cancelled_at`, `cancellation_reason`

## Copy

- User-facing text: **French**
- Developer docs and code comments: **English**
- Instagram captions generated in `src/publisher/caption.ts`

## Naming

- Templates: `src/templates/{name}/` with one component per slide/format
- Scripts: `src/scripts/render-{purpose}.ts`, `test-{purpose}.ts`
- Output: `output/{real|test|week-YYYY-MM-DD}/carousel/` and `stories/`
