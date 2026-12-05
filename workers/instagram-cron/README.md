# LatinGo Instagram cron worker

Reliable schedule trigger for the Drive + Gmail GitHub Actions workflows. Replaces GitHub's best-effort `schedule` cron. Workflow files are still named `publish-instagram`.

## What it triggers (Europe/Paris)

| Event type | When | GitHub workflow |
|------------|------|-----------------|
| `weekend-podium` | Monday **16:00** | Publish Weekend Podium |
| `instagram-carousel` | Tuesday **16:00** | Publish Instagram (carousel step) |
| `stories-daily` | Thu/Fri **16:00**, Sat **12:00** | Publish Stories Daily |

A separate Thursday preview is **not** on this cron. Thursday's stories run includes the feed pack. A manual Actions job can still deliver an extra lens pack.

## One-time setup

### 1. GitHub fine-grained PAT

GitHub → Settings → Developer settings → Fine-grained tokens:

- Repository: `latingo-media`
- Permissions: **Actions** → Read and write, **Metadata** → Read

### 2. GitHub repository secret

Repo → Settings → Secrets → Actions → add:

| Secret | Value |
|--------|-------|
| `DISPATCH_SECRET` | Random string (e.g. `openssl rand -hex 32`) — same value goes in Worker |

### 3. Deploy worker

```bash
cd workers/instagram-cron
npm install
npx wrangler login
npx wrangler secret put GITHUB_TOKEN    # paste PAT
npx wrangler secret put DISPATCH_SECRET # same as GitHub secret
npm run deploy
```

`GITHUB_REPO` is set in `wrangler.toml` (default `tom-h/latingo-media`).

### Manual test

```bash
curl -X POST "https://<worker>.workers.dev/trigger" \
  -H "Authorization: Bearer $DISPATCH_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"event_type":"weekend-podium"}'
```

Valid `event_type` values: `weekend-podium`, `instagram-carousel`, `stories-daily`.

GET `/` returns current Paris clock and which jobs would fire now.
