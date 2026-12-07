# LatinGo API — Media Engine Consumer Contract

**Source of truth in main repo:** [latingo-app](https://github.com/goepa/latingo-app) — `backend/app/schemas.py` (`EventOut`), `backend/app/routers/events.py` (`list_events`).

When the main repo changes the events API, update this file and `src/types.ts`.

## Base URL

- Production: `https://api.latingo.fr`
- Local dev: `http://localhost:19005`

## Auth

Media engine uses a dedicated service account (`ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`).

```
POST /auth/login
Content-Type: application/json

{ "email": "...", "password": "..." }

→ 200 { "access_token": "...", "refresh_token": "..." }
```

- Use `Authorization: Bearer {access_token}` on subsequent requests.
- Access token: 60 min. Refresh: 30 days via `POST /auth/refresh` with `{ "refresh_token" }`.
- For batch renders, login once per run; refresh if a request returns 401.

**Node.js TLS:** npm scripts use `tsx --use-system-ca` so Node trusts the production cert.

## Events (read-only)

```
GET /events?date_from={ISO8601}&date_to={ISO8601}&sort_by=date_asc
Authorization: Bearer {token}
```

| Param | Type | Notes |
|-------|------|-------|
| `date_from` | datetime | Filter `start_datetime >= date_from` |
| `date_to` | datetime | Filter `start_datetime <= date_to` |
| `city` | string | Partial match on city name |
| `dance_types` | string | Comma-separated slugs, e.g. `salsa,bachata` |
| `sort_by` | string | `date_asc` (default), `date_desc`, `newest`, `popularity` |
| `include_past` | bool | Default false — past events hidden unless set |

**Not needed for media engine:** geo filters, RSVP, cancel/reinstate, alerts, admin routes.

**`event_type`:** optional list from the main app (`stage`, `soirée`, `festival`, or combo `["stage","soirée"]`).

- **Media engine Thursday stages pack:** a **pure stage** contains `stage` and does **not** contain `soirée` (combos excluded).
- **Landing:** all types are kept. Homepage and `/soirees/` cards show Stage / Festival / Soirée + stage chips. Stages are **not** a third SEO path and are **not** mixed into `/cours/`.

## EventOut response shape

**Datetime format (important):** Production returns `start_datetime` and `end_datetime` as **naive ISO strings without timezone** — local wall-clock time in Europe/Paris. Example: `"2026-08-15T23:00:00"` means 23:00 Paris, not UTC. The main-repo schema may document `Z`-suffixed UTC; the live API currently serializes without offset.

**Media engine rule:** Always parse event datetimes with `parseEventStartDatetime()` in [`src/utils/paris-time.ts`](../src/utils/paris-time.ts). Never use raw `new Date(naiveString)` — on CI (UTC) that shifts times by ±2h and can roll the calendar day.

```json
{
  "id": "uuid-string",
  "title": "Soirée Salsa",
  "description": "...",
  "start_datetime": "2026-06-27T20:00:00",
  "end_datetime": "2026-06-28T02:00:00",
  "latitude": 43.493,
  "longitude": -1.474,
  "address": "12 rue ...",
  "city": "Bayonne",
  "dance_types": [
    { "id": "uuid", "slug": "salsa", "label_fr": "Salsa", "is_active": true }
  ],
  "website_url": "https://...",
  "ticket_url": "https://...",
  "image_url": "https://pub-....r2.dev/events/{uuid}.jpg",
  "source_url": "https://facebook.com/events/...",
  "rsvp_count": 12,
  "view_count": 340,
  "is_popular": false,
  "is_official": false,
  "event_type": ["soirée"],
  "created_at": "2026-06-01T10:00:00Z",
  "status": "active",
  "cancelled_at": null,
  "cancellation_reason": null
}
```

When cancelled:

```json
{
  "status": "cancelled",
  "cancelled_at": "2026-06-25T14:30:00Z",
  "cancellation_reason": "Reporté"
}
```

## Event cancellation

Shipped in main app (June 2026). Organizers/admins soft-cancel events; they stay in the DB but are marked cancelled.

**API behavior:**

- `GET /events` **includes** cancelled events — there is **no** `status=` filter.
- Cancelled events are **deprioritized**: active events first, cancelled at the **end** of the list.
- `GET /events/{id}` returns cancelled events normally (with status fields).

**Media engine rules:**

1. **Carousels / weekly digest:** exclude cancelled events before RSVP sort and city-diversity selection. Closing slide count uses active events only.
2. **Stories:** include cancelled events with an "ANNULÉE" visual mark (and `cancellation_reason` when present). Users need to know when a soirée is off.
3. **ANNULÉE packs:** day stories may include a cancelled event (`selectStoryEventsForDay`). A popular cancellation also has `publish:cancelled-story` (`src/templates/annulee/`).

Recurring events:

- API currently does not expose recurring flags/series metadata.
- Weekly carousel therefore uses a best-effort recurring down-rank heuristic (title/source/time patterns) instead of strict exclusion.
- Strict recurring exclusion requires upstream API model changes in `latingo-app`.

**Endpoints you do NOT call:** `POST /events/{id}/cancel`, `POST /events/{id}/reinstate`, `DELETE /events/{id}`.

## Classes (read-only, landing SEO)

```
GET /classes
Authorization: Bearer {token}
```

Used by `landing/scripts/fetch-events.ts` for public `/cours/` pages and the homepage class preview (`?limit=500`, no date window). Response shape may be a JSON array or `{ classes: [...] }` / `{ items: [...] }`. Flyer “cours d’initiation” is **not** this catalog — it is `event_type` stage on `GET /events`.

**Landing mapping (production):** `session_name`, comma-separated `dance_type_slug` (one catalog row per SBK slug: salsa, bachata, kizomba), `city`, `address`, coords, `school_name` / `venue_name` / `actor_name`, weekday labels (`weekday_label`, `schedule_label`, `weekday`, `day_of_week`, `day_label`).

If the endpoint is empty or unavailable, soirée SEO pages still build; class sections are omitted.

**Source of truth in main repo:** document `ClassOut` in latingo-app when the schema stabilises.

## TypeScript types

In `src/types.ts`:

```typescript
export interface MediaEvent {
  // ...existing fields...
  is_official?: boolean;  // organizer-created (non-admin owner)
  event_type?: string[] | null;  // stage, soirée, festival
  status?: 'active' | 'cancelled';  // defaults to active when absent
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
}
```

Helpers in `src/api/client.ts`:

```typescript
fetchWeekendEvents()        // Fri–Sun window in Europe/Paris → date_from / date_to
activeEventsOnly(events)    // for carousel selection
cancelledEventsOnly(events) // for cancelled story renders
```

Datetime parsing in `src/utils/paris-time.ts`:

```typescript
parseEventStartDatetime(iso)  // naive → Paris local; Z/offset → absolute UTC
parseAsParisLocal(iso)        // force Paris-local interpretation
```

Regression test: `TZ=UTC npm run test:paris-time` (also runs in CI).

Apply `activeEventsOnly()` in carousel scripts **before** sorting by RSVP / city diversity. Do **not** filter inside `fetchEvents` — story scripts need all events.

## Deep-link + attribution contract (2026-09-07)

Cross-repo contract with `latingo-app`. App-side finding: **0 `deep_link_opens` all-time** — media links are currently untracked. App is fixing deep-link cold start + origin attribution (latingo-app PRD **P0**); media must emit the params the app will read.

**Rules:**

1. Event / SEO / IG links that should open a soirée in the app use a canonical **apex** `latingo.fr` URL: `https://latingo.fr/event/{id}` (not `www`). That hits the teaser worker + App Links.
2. Append attribution params: `?src=<channel>&camp=<campaign>`.
   - `src` channels: `ig_story`, `ig_carousel`, `ig_bio`, `seo`, `wa` (WhatsApp share), `teaser` (fallback when the teaser CTA had no src).
   - `camp` = short campaign/theme id (e.g. `weekend`, `rentree`, `landing`, `groupe-anglet`).
3. Keep the convention **identical** across repos so app analytics can group opens by channel.
4. **Landing exception:** Play/App Store badges stay store URLs (no `src`/`camp`). Homepage and SEO **www** pages link to `/evenements/…/`; **Ouvrir dans LatinGo** on those pages uses apex `https://latingo.fr/event/{id}?src=seo&camp={style}-{city}`. See [LANDING.md](LANDING.md).
5. Add params **now** on event URLs you control, before app deep links fully resolve (links fall back to teaser/store) — data starts flowing the moment the P0 fix ships.

Mirror of this contract lives in `latingo-app/docs/ARCHITECTURE.md` (Related repo) + `docs/strategy/DECISIONS.md` 2026-09-07.

## Images

- Prefer `image_url` from API (Cloudflare R2).
- Fallback R2 pattern: `https://pub-0a74468ba5af4a029f562126cdb5944f.r2.dev/events/{eventId}.jpg`
- Mobile app uses a Cloudflare Worker proxy for Facebook CDN; media engine can use R2 URLs directly.
