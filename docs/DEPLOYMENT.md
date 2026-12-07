# Deployment — Drive + Gmail

Scheduled jobs render Party templates, upload JPEGs to the Google Drive folder `GOOGLE_DRIVE_FOLDER_ID`, and email `NOTIFY_EMAIL`. The caption is the plain-text body. The message also attaches the JPEGs and includes the folder link. The founder posts from the phone. There is no Meta publish step.

**Schedule (Europe/Paris):** Monday 16:00 weekend podium story · Tuesday 16:00 week carousel · Thursday 16:00 CE SOIR stories plus the Thursday feed · Friday 16:00 stories · Saturday 12:00 stories.

Orchestration: [Cloudflare Worker cron](../workers/instagram-cron/) → `repository_dispatch` → [GitHub Actions](../.github/workflows/). The worker and the carousel workflow file are still named `instagram-*`. They deliver Drive packs.

See [PRD.md](PRD.md), [strategy/CONTEXT.md](strategy/CONTEXT.md), [strategy/THURSDAY-LENS.md](strategy/THURSDAY-LENS.md).

## What gets delivered

| Workflow job | When (automatic) | Output |
|--------------|------------------|--------|
| **weekend-podium** | Monday 16:00 Paris | Single story — top 3 soirées from the previous Friday–Sunday, Drive + email |
| **carousel** | Tuesday 16:00 Paris | Week carousel (4 events, officiels first), Drive + email |
| **stories** | Thu/Fri 16:00, Sat 12:00 Paris | At most 3 CE SOIR stories, plus a closing story when more than 3 active events remain. **Thursday** adds the feed pack to the same email |
| **thursday** | Manual `workflow_dispatch` | Optional extra feed pack after founder review |
| **thursday-gallery** | Manual | Local render artifact only |
| **cancelled story** | `repository_dispatch` from the app | Immediate ANNULÉE pack when `is_popular` |

- **Weekend podium** ranks previous Friday–Sunday by `view_count + 4 × rsvp_count`. It skips when the pool is under 8 or the ranks are too thin. The PNG has no organizer CTA.
- **Carousel** is “Où danser cette semaine?”. `fetchTueSunWeekEvents` loads events from Tuesday through Sunday. Cancelled events are excluded before selection. Officiel events are pinned first.
- **Stories** are today in Europe/Paris: officiel, then a qualifying cancelled event, then rank. More than 3 active events adds `ClosingStory`. A cancelled story is marked ANNULÉE.
- **Thursday feed** follows `dance → rest → area → rest → stats → rest` (ledger in Drive `thursday-state.json`). An upcoming Thursday–Sunday officiel replaces that week’s feed with soirée spicy.
- **Immediate cancellation** runs only when `is_popular` (`publish:cancelled-story`). Other cancellations wait for the day batch.

Date logic uses **Europe/Paris** ([`src/utils/paris-time.ts`](../src/utils/paris-time.ts), [`src/utils/dates.ts`](../src/utils/dates.ts)).

## Prerequisites

- Node.js 20+
- `npm install` and `npx playwright install chromium`
- Copy [`.env.example`](../.env.example) to `.env` at the repo root
- Scripts run via [`scripts/run-tsx.mjs`](../scripts/run-tsx.mjs): `--use-system-ca` on Windows/macOS only. GitHub Actions (Linux) uses the default CA bundle

## Setup

### 1. LatinGo API and OpenAI

- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — read-only API login
- `OPENAI_API_KEY` — feed captions when `DRY_RUN` is not `true`

### 2. Google Drive and Gmail

1. Create an OAuth client (Desktop or Web) and set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
2. Add redirect URI `http://localhost:3333/callback`.
3. Run `npx tsx src/scripts/gdrive-auth.ts` and paste the printed refresh token into `GOOGLE_REFRESH_TOKEN`.
4. Scopes used by that script: `drive.file` and `gmail.send`.
5. Set `GOOGLE_DRIVE_FOLDER_ID` and `NOTIFY_EMAIL`.

`DRY_RUN=true` renders and skips Drive and email.

R2 (`R2_*`) is optional. The Thursday pipeline uploads public URLs only when `R2_PUBLIC_URL` is set. The Drive delivery path does not use it.

### 3. GitHub repository secrets

Settings → Secrets and variables → Actions. These match the publish workflows:

| Secret | Required | Notes |
|--------|----------|-------|
| `ADMIN_EMAIL` | Yes | |
| `ADMIN_PASSWORD` | Yes | |
| `OPENAI_API_KEY` | Yes | Feed captions |
| `DRY_RUN` | Yes | `true` until a pack looks right, then `false` |
| `GOOGLE_CLIENT_ID` | Yes | |
| `GOOGLE_CLIENT_SECRET` | Yes | |
| `GOOGLE_REFRESH_TOKEN` | Yes | From `gdrive-auth.ts` |
| `GOOGLE_DRIVE_FOLDER_ID` | Yes | |
| `NOTIFY_EMAIL` | Yes | |
| `DISPATCH_SECRET` | Yes | Shared with the Cloudflare Worker |

## Go live

1. Confirm a dry run (JPEGs and caption in the log, nothing in Drive).
2. Set GitHub secret **`DRY_RUN`** to `false`.
3. **Actions → Publish Instagram → Run workflow** and choose **`carousel`**, or run **Publish Weekend Podium** / **Publish Stories Daily**. The workflow file name is historical. The job uploads to Drive and sends email.
4. A manual run sets `FORCE_PUBLISH`, so the Paris hour guard is skipped.
5. A folder that already has `SENT.txt` is not sent again unless the workflow input `republish` is set (`REPUBLISH=true` locally).

## Local validation

```bash
# Dry run — render only, no Drive or email
DRY_RUN=true npm run publish:real

# Live Tuesday carousel (local)
DRY_RUN=false npm run publish:real

# CE SOIR stories (max 3 + closing story; Thursday also builds the feed pack)
DRY_RUN=true npm run publish:stories-today
DRY_RUN=false npm run publish:stories-today

# Which events would be selected (no Playwright)
npm run test:stories-today

# Same entry points as GitHub Actions
FORCE_PUBLISH=podium DRY_RUN=true npm run publish:podium-if-scheduled
FORCE_PUBLISH=carousel DRY_RUN=true npm run publish:carousel-if-scheduled
FORCE_PUBLISH=stories DRY_RUN=true npm run publish:stories-if-scheduled
```

## npm scripts

| Script | Purpose |
|--------|---------|
| `publish:real` | Tuesday week carousel → Drive + Gmail |
| `publish:stories-today` | Today's CE SOIR stories (max 3 + closing story). Thursday adds the feed pack |
| `publish:weekend-podium` | Previous Friday–Sunday top-3 story |
| `publish:podium-if-scheduled` | Monday 16:00 Paris → weekend podium |
| `publish:carousel-if-scheduled` | Tuesday 16:00 Paris → week carousel |
| `publish:stories-if-scheduled` | Thu/Fri 16:00, Sat 12:00 Paris → stories (Thursday includes the feed) |
| `publish:cancelled-story` | Immediate ANNULÉE pack for one popular cancelled event (`STORY_EVENT_ID`) |
| `render:thursday-preview` | Render the Thursday lens locally |
| `render:thursday-gallery` | Render all 6 Thursday variants |
| `render:thursday-preview-if-scheduled` | Local guard for Wednesday 18:00–22:00 Paris. The Cloudflare cron does not call it |
| `publish:thursday-if-approved` | Deliver a Thursday lens pack after `FORCE_PUBLISH=thursday` and `DRY_RUN=false` |
| `render:thursday-stages` | Preview the standalone stages carousel (skip if < 3 pure stages) |
| `publish:thursday-stages-if-approved` | Deliver the stages pack after founder review (`DRY_RUN=false`) |
| `test:stories-today` | API-only audit of today's story selection |

## Schedule — Cloudflare Worker

GitHub's `schedule` cron is best-effort. The [Cloudflare Worker](../workers/instagram-cron/) runs every hour (UTC), checks Europe/Paris, and triggers GitHub via `repository_dispatch`.

| Paris time | Event type | Workflow |
|------------|------------|----------|
| Monday **16:00** | `weekend-podium` | [Publish Weekend Podium](../.github/workflows/publish-weekend-podium.yml) |
| Tuesday **16:00** | `instagram-carousel` | [Publish Instagram](../.github/workflows/publish-instagram.yml) (carousel → Drive) |
| Thu/Fri **16:00**, Sat **12:00** | `stories-daily` | [Publish Stories Daily](../.github/workflows/publish-stories-daily.yml) |

The worker does not dispatch a separate Thursday preview. Thursday's feed is part of the stories email that day.

### Worker setup (one-time)

See [workers/instagram-cron/README.md](../workers/instagram-cron/README.md).

1. Create a GitHub fine-grained PAT (`Actions: Read and write` on this repo).
2. Add GitHub secret `DISPATCH_SECRET`.
3. Deploy the worker:
   ```bash
   cd workers/instagram-cron && npm install
   npx wrangler login
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler secret put DISPATCH_SECRET
   npm run deploy
   ```
4. `GET` the worker URL and confirm it prints the Paris clock.

Until the worker is deployed, nothing runs on the hour. Use **Actions → Run workflow**.

### GitHub Actions workflows

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| **Publish Stories Daily** | `repository_dispatch` / manual | CE SOIR stories (+ Thursday feed) → Drive + email |
| **Publish Instagram** | `repository_dispatch` / manual | Week carousel, or a manual Thursday preview / deliver / gallery |
| **Publish Weekend Podium** | `repository_dispatch` / manual | Monday top-3 story |
| **Publish Cancelled Story** | `repository_dispatch` from the app | One popular cancellation |

A pack already marked `SENT.txt` in Drive is skipped. Set republish to send it again.

## Thursday lens

The Thursday **stories** job includes the feed pack automatically. These extra commands are for a local preview or a separate manual deliver:

| Step | Command | Delivery |
|------|---------|----------|
| Preview | `DRY_RUN=true npm run render:thursday-preview` | Files on disk. Drive and email are skipped |
| Manual deliver | Actions → Publish Instagram → `job=thursday`, or `FORCE_PUBLISH=thursday` with `DRY_RUN=false` | Drive + email. Refuses to run when `DRY_RUN=true` |

`render:thursday-preview-if-scheduled` only runs inside Wednesday 18:00–22:00 Paris unless `FORCE_PUBLISH=thursday-preview`. The worker does not call it.

**Stages** is a separate opportunistic pack (not in the 6-step cycle). Preview with `npm run render:thursday-stages`. Deliver via Actions → Publish Instagram → `job=thursday-stages`, or `DRY_RUN=false npm run publish:thursday-stages-if-approved`.

Full editorial spec: [strategy/THURSDAY-LENS.md](strategy/THURSDAY-LENS.md).

## Thursday gallery

Renders all 6 template variants from the live API for inspection. No Drive upload when `THURSDAY_LOCAL_ONLY=true`.

| Step | Action |
|------|--------|
| 1 | **Actions → Publish Instagram → Run workflow** → job **`thursday-gallery`** |
| 2 | Download the `thursday-gallery-{run_id}` artifact (14-day retention) |

```bash
# Local equivalent
$env:DRY_RUN="true"; $env:THURSDAY_LOCAL_ONLY="true"
npm run render:thursday-gallery
# → output/thursday-gallery/
```

The gallery is manual only.

## CI / Linux notes

GitHub Actions runs on `ubuntu-latest`.

| Issue | Fix |
|-------|-----|
| `node: bad option: --use-system-ca` | [`scripts/run-tsx.mjs`](../scripts/run-tsx.mjs) — flag only on Windows/macOS |
| `Could not resolve Paris local time` (midnight hour `24`) | [`paris-time.ts`](../src/utils/paris-time.ts) |
| Cover and caption dates used UTC | Paris helpers in `paris-time.ts` and `dates.ts` |

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Workflow exits 0 but no email | `DRY_RUN=true`, or the Paris hour guard skipped the job |
| Green run, no pack | Worker not deployed or `DISPATCH_SECRET` mismatch (`wrangler tail`) |
| Second run the same day sends nothing | `SENT.txt` is already in the Drive folder. Set republish to send again |
| Stories for the wrong day | Stories use **today** in Europe/Paris |
| OpenAI 403 locally | Proxy. Captions still run on GitHub Actions |
| Missing story for an event in the app | `npm run test:stories-today`. Day stories cap at 3, and a cancelled event is included only when it qualifies |
