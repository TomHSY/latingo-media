# Deployment — Drive + email delivery

Meta Content Publishing is **paused** (app restricted). Scheduled jobs render Party templates, upload JPEGs to Google Drive folder `GOOGLE_DRIVE_FOLDER_ID`, and email `NOTIFY_EMAIL` with the **caption as the plain-text body** plus JPEG attachments and the folder link.

**Schedule (Europe/Paris):** Monday 16:00 weekend podium story · Tuesday 16:00 week carousel (Tue–Sun) · Thursday 16:00 CE SOIR stories + Thursday feed · Friday 16:00 stories · Saturday 12:00 stories.

Orchestration: [Cloudflare Worker cron](../workers/instagram-cron/) → `repository_dispatch` → [GitHub Actions](../.github/workflows/).

See [PRD.md](PRD.md), [strategy/CONTEXT.md](strategy/CONTEXT.md), [strategy/THURSDAY-LENS.md](strategy/THURSDAY-LENS.md).

## What gets delivered

| Workflow job | When (automatic) | Output |
|--------------|------------------|--------|
| **weekend-podium** | Monday 16:00 Paris | Single story — top 3 soirées from previous Fri–Sun, Drive + email |
| **carousel** | Tuesday 16:00 Paris | Week carousel (4 events, Tue–Sun window), Drive + email |
| **stories** | Thu/Fri 16:00, Sat 12:00 Paris | ≤3 CE SOIR + closing story when >3 events; **Thursday** includes feed (rotation or soirée spicy) in the same email |
| **thursday** | Manual `workflow_dispatch` | Optional manual feed pack |
| **thursday-gallery** | Manual | Local render artifact only |

Important distinctions:

- **Weekend podium** = previous **Friday–Sunday** top 3 by engagement (`views + 4×RSVPs`). Skipped when pool &lt; 8 or ranks are too thin. No organizer CTA on the PNG.
- **Carousel** = “Où danser cette semaine?” — 4 events from **Tuesday–Sunday** (`fetchTueSunWeekEvents`). Officiel events pinned first.
- **Stories** = today only; officiel → qualifying cancelled → rank; **4+ active** nights add `ClosingStory`.
- **Thursday feed** = six-step cycle `dance → rest → area → rest → stats → rest` (ledger in Drive `thursday-state.json`). Upcoming Thu–Sun **officiel** replaces that week’s feed with soirée spicy.
- Cancelled **immediate** hook: only when `is_popular` (see `publish-cancelled-story`).

All date logic uses **Europe/Paris** in CI and locally ([`src/utils/paris-time.ts`](../src/utils/paris-time.ts), [`src/utils/dates.ts`](../src/utils/dates.ts)).

## Prerequisites

- Node.js 20+
- `npm install` and `npx playwright install chromium`
- Copy [`.env.example`](../.env.example) to `.env` at repo root
- Scripts run via [`scripts/run-tsx.mjs`](../scripts/run-tsx.mjs): `--use-system-ca` on Windows/macOS only; GitHub Actions (Linux) uses the default CA bundle

## Manual setup checklist

Complete these before setting `DRY_RUN=false` in GitHub Secrets.

### 1. Instagram / Meta

1. Convert Instagram to **Professional** (Business or Creator)
2. Link Instagram to a **Facebook Page** in [Meta Business Suite](https://business.facebook.com)
3. [Meta Developers](https://developers.facebook.com) → Create App → **Business**
4. Add product: **Instagram API with Instagram Login**
5. Connect Instagram account in app dashboard
6. Generate **long-lived access token** with scopes:
   - `instagram_basic`
   - `instagram_content_publish`
7. **`INSTAGRAM_USER_ID`**: Graph API Explorer → `GET /me?fields=id,username`
8. **`META_ACCESS_TOKEN`**: long-lived token (refresh before expiry)
9. If publish fails with permission errors, submit **App Review** for `instagram_content_publish` ([ROADMAP.md](strategy/ROADMAP.md))

### 2. Cloudflare R2

Meta fetches images by public URL — R2 is required.

1. Create R2 bucket
2. Create API token (Object Read & Write)
3. Enable **public read** (custom domain recommended for `R2_PUBLIC_URL`)
4. Verify a test JPEG is reachable without auth
5. Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`

### 3. LatinGo API + OpenAI

- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — API read access
- `OPENAI_API_KEY` — carousel captions (required when `DRY_RUN=false` for carousel)

### 4. GitHub repository secrets

Settings → Secrets and variables → Actions:

| Secret | Required | Notes |
|--------|----------|-------|
| `ADMIN_EMAIL` | Yes | |
| `ADMIN_PASSWORD` | Yes | |
| `META_ACCESS_TOKEN` | Yes | Refresh before expiry |
| `INSTAGRAM_USER_ID` | Yes | |
| `R2_ACCOUNT_ID` | Yes | |
| `R2_ACCESS_KEY_ID` | Yes | |
| `R2_SECRET_ACCESS_KEY` | Yes | |
| `R2_BUCKET_NAME` | Yes | |
| `R2_PUBLIC_URL` | Yes | No trailing slash |
| `OPENAI_API_KEY` | Yes | Carousel captions only |
| `DRY_RUN` | Yes | Start with `true`, then `false` after validation |
| `DISPATCH_SECRET` | Yes | Shared secret for Cloudflare Worker → GitHub `repository_dispatch` (see below) |

Not needed for Instagram v1: `FB_PAGE_*`, Google Drive vars.

## Go live (manual activation)

Use this for a first real post **outside** the automatic schedule (e.g. Tuesday 15:00).

1. Confirm dry runs succeeded (R2 URLs in logs, visuals OK).
2. Set GitHub secret **`DRY_RUN`** to `false` (exact string).
3. **Actions → Publish Instagram → Run workflow**:
   - Choose **`carousel`** → posts weekend digest carousel to Instagram.
   - Choose **`stories`** → posts one story per event **today** (Paris). Run separately if needed.
4. Manual runs set `FORCE_PUBLISH` — **schedule guards are bypassed** (you do not need to wait for 18:00 or 17:00).
5. Check Instagram feed / stories after each run.
6. Re-running the same job the same day **posts again** (no deduplication).

### Typical Tuesday first launch

| Step | Workflow job | Result |
|------|--------------|--------|
| 1 | `carousel` | Weekend carousel on feed |
| 2 | `stories` (optional) | Stories for **today’s** events only |

## Local validation

```bash
# Dry run — render + R2; no Instagram (carousel skips caption when DRY_RUN=true)
DRY_RUN=true npm run publish:real

# Live carousel (local — includes preview stories unless CAROUSEL_ONLY=true)
DRY_RUN=false npm run publish:real

# Daily stories — all events today (Paris)
DRY_RUN=true npm run publish:stories-today
DRY_RUN=false npm run publish:stories-today

# API-only diagnostic — which events would be selected (no Playwright)
npm run test:stories-today
SEARCH="Soleil" npm run test:stories-today

# Same entry points as GitHub Actions (with force override)
FORCE_PUBLISH=podium DRY_RUN=true npm run publish:podium-if-scheduled
FORCE_PUBLISH=carousel DRY_RUN=true npm run publish:carousel-if-scheduled
FORCE_PUBLISH=stories DRY_RUN=true npm run publish:stories-if-scheduled
```

Open printed R2 URLs in a browser before going live.

## npm scripts

| Script | Purpose |
|--------|---------|
| `publish:real` | Full carousel pipeline (+ stories unless `CAROUSEL_ONLY=true`) |
| `publish:stories-today` | Today's CE SOIR stories (Europe/Paris). Spec: ≤3 + closing — cap not wired yet |
| `publish:weekend-podium` | Previous Fri–Sun top-3 story (manual) |
| `publish:podium-if-scheduled` | Mon 16:00 Paris → weekend podium |
| `publish:carousel-if-scheduled` | Tue 16:00 Paris → carousel only |
| `publish:stories-if-scheduled` | Thu/Fri 16:00 / Sat 12:00 Paris → stories |
| `render:thursday-preview` | Render Thursday lens PNGs (local / CI preview) |
| `render:thursday-gallery` | Render all 6 Thursday variants + manifest (inspection) |
| `render:thursday-preview-if-scheduled` | Wed ~20:00 Paris → preview render only |
| `publish:thursday-if-approved` | Publish Thursday lens after founder review |
| `test:stories-today` | API-only audit of today's story event selection (no render) |

## Schedule — Cloudflare Worker (primary)

GitHub's `schedule` cron is best-effort and often misses morning slots. A [Cloudflare Worker](../workers/instagram-cron/) runs **every hour** (UTC), checks **Europe/Paris**, and triggers GitHub via `repository_dispatch`.

| Paris time | Event type | Workflow |
|------------|------------|----------|
| Monday **16:00** | `weekend-podium` | [Publish Weekend Podium](../.github/workflows/publish-weekend-podium.yml) |
| Tuesday **16:00** | `instagram-carousel` | [Publish Instagram](../.github/workflows/publish-instagram.yml) (carousel) |
| Thu/Fri **16:00**, Sat **12:00** | `stories-daily` | [Publish Stories Daily](../.github/workflows/publish-stories-daily.yml) |

**Not scheduled:** Thursday lens (preview + publish) is archived from cron — still available manually via Actions if you resume it.

### Worker setup (one-time)

See [workers/instagram-cron/README.md](../workers/instagram-cron/README.md). Summary:

1. Create GitHub fine-grained PAT (`Actions: Read and write` on `latingo-media`)
2. Add GitHub secret `DISPATCH_SECRET` (random string)
3. Deploy worker:
   ```bash
   cd workers/instagram-cron && npm install
   npx wrangler login
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler secret put DISPATCH_SECRET   # same value as GitHub secret
   npm run deploy
   ```
4. Verify: `curl https://latingo-instagram-cron.<subdomain>.workers.dev/` shows Paris clock

Manual test trigger:
```bash
curl -X POST https://latingo-instagram-cron.<subdomain>.workers.dev/trigger \
  -H "Authorization: Bearer YOUR_DISPATCH_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"event_type":"stories-daily"}'
```

Until the worker is deployed, **nothing runs automatically** — use **Actions → Run workflow** manually.

### GitHub Actions workflows (execution only)

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| **Publish Stories Daily** | `repository_dispatch` / manual | Ce Soir stories |
| **Publish Instagram** | `repository_dispatch` / manual | Carousel, Thu preview, manual Thu publish |
| **Publish Cancelled Story** | `repository_dispatch` from app | One-off cancelled event |

Manual: **Actions → Publish Stories Daily** or **Publish Instagram** → Run workflow.

Stories resume after partial failure: re-run without `force` — reads `manifest.json` in R2, skips already-posted events, reuses cached JPEGs.

## Thursday lens (preview + manual publish)

Thursday feed posts are **never auto-published**. The founder must review rendered templates before any publish.

| Step | When | Command / workflow | Instagram |
|------|------|-------------------|-----------|
| 1. Preview render | Wed ~20:00 Paris (scheduled) | `render:thursday-preview-if-scheduled` with `DRY_RUN=true` | None — PNGs uploaded to R2 |
| 2. Founder review | Wed evening / Thu morning | Open R2 URLs printed in GitHub Actions summary | — |
| 3. Publish | Thu (manual) | Actions → Publish Instagram → `job=thursday` | 1 feed post |

**Rules:**

- Scheduled cron for Thursday **only renders preview** — always `DRY_RUN=true`, no Instagram API call.
- **Publish requires manual `workflow_dispatch`** with `job=thursday`. No secret flip, no silent auto-publish.
- Re-validate locally when template code changes: `npm run render:thursday-preview`
- Full editorial spec: [strategy/THURSDAY-LENS.md](strategy/THURSDAY-LENS.md)

```bash
# Local preview (no Instagram)
DRY_RUN=true npm run render:thursday-preview

# Publish after founder review (local)
DRY_RUN=false npm run publish:thursday-if-approved

# Same entry points as GitHub Actions
FORCE_PUBLISH=thursday-preview DRY_RUN=true npm run render:thursday-preview-if-scheduled
FORCE_PUBLISH=thursday DRY_RUN=false npm run publish:thursday-if-approved
```

**Contrast:** Monday podium, Tuesday carousel, and CE SOIR stories may run fully autonomous once validated. Thursday always keeps human approval until explicitly changed in [DECISIONS.md](strategy/DECISIONS.md).

## Thursday gallery (all variants — dry-run artifact)

Renders **all 6 template variants** from live API data for founder inspection. No Instagram, no R2.

| Step | Action |
|------|--------|
| 1. Trigger | **Actions → Publish Instagram → Run workflow** → job **`thursday-gallery`** |
| 2. Wait | Workflow renders PNGs for dance-spotlight, autres-danses, area-focus, cross-border, weekly-stats, dance-duel |
| 3. Download | Run page → **Artifacts** → `thursday-gallery-{run_id}` (ZIP, 14-day retention) |
| 4. Inspect | Open variant folders + `manifest.json` / `SUMMARY.md` for captions and thin-data warnings |

```bash
# Local equivalent (live API, no upload)
$env:DRY_RUN="true"; $env:THURSDAY_LOCAL_ONLY="true"
npm run render:thursday-gallery
# → output/thursday-gallery/
```

Gallery is **manual-only** — never scheduled.

## CI / Linux notes

GitHub Actions runs on `ubuntu-latest` (UTC). Known fixes applied:

| Issue | Fix |
|-------|-----|
| `node: bad option: --use-system-ca` | [`scripts/run-tsx.mjs`](../scripts/run-tsx.mjs) — flag only on Windows/macOS |
| `Could not resolve Paris local time` (midnight hour `24`) | [`paris-time.ts`](../src/utils/paris-time.ts) — ICU hour normalization |
| Weekend / cover / caption dates used UTC | `getParisWeekendBounds()`, `dates.ts`, captions use `Europe/Paris` |

If `api.latingo.fr` TLS fails on Ubuntu (unlikely), add a `NODE_EXTRA_CA_CERTS` secret pointing to a PEM file.

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Workflow exits 0 but nothing posted | `DRY_RUN=true` in secrets, or scheduled run skipped (see next row) |
| Green scheduled run, no stories on Instagram | Cloudflare Worker not deployed or `DISPATCH_SECRET` mismatch — check Worker logs (`wrangler tail`) |
| Stories posted ~5h late (manual needed) | Same cron reliability issue — only 1 `publish-instagram` run/day instead of ~5; dedicated `publish-stories-daily.yml` mitigates |
| Partial publish (e.g. 2/9) then workflow red | Meta 9004 on one story — remaining events skipped because old code aborted; **re-run resumes** via `manifest.json` in R2 |
| Re-run skips all stories despite missing some on IG | Old R2 JPEG idempotency (fixed) — seed manifest for already-live stories, then re-run without `force` |
| Carousel step skipped on manual run | Wrong workflow input — pick `carousel`, not `stories` |
| OpenAI 403 in local dev | Corporate proxy — captions still work on GitHub Actions |
| Duplicate posts | Used `force=true` on workflow or `FORCE_PUBLISH=stories` when manifest already had entries |
| Stories for wrong day | Stories always use **today Paris** — not weekend events |
| `9007` / "media is not ready for publishing" | Instagram still processing container — polling + retries in `instagram.ts` |
| Story fails with "Media download has failed" / code 9004 | Meta couldn't fetch R2 JPEG — pre-flight HEAD check + 9004 retries; verify JPEG in R2 manually |
| Missing story for an event shown in app | Run `npm run test:stories-today`; check `isoDateMismatch` flag — wrong `start_datetime` UTC vs Paris; ISO fallback may include it on next publish |

## Facebook

Instagram Graph API publish does **not** cross-post to a linked Facebook Page. Facebook integration (`FB_PAGE_*` env vars) is deferred for v1.

## Token refresh

Document Meta token expiry when generated. Refresh `META_ACCESS_TOKEN` in `.env` and GitHub Secrets before expiry.
