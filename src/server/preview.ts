import express from 'express';
import fs from 'fs';
import path from 'path';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { MOCK_EVENTS } from '../mock/events';
import { CarouselSlideLayout } from '../components/layouts/CarouselSlideLayout';
import { StoryLayout } from '../components/layouts/StoryLayout';
import { DanceTypePills } from '../components/DanceTypePill';
import { EventImage } from '../components/EventImage';
import { colors, typography, fontImportUrl } from '../tokens/noche';
import { formatDateFrench, formatTimeFrench, formatDateRange } from '../utils/dates';
import { parseEventStartDatetime } from '../utils/paris-time';
import {
  CLOSING_SLIDE_COPY,
  FeatureGraphic,
  STORE_SLIDES,
  StoreClosingShot,
  StoreShot,
  type StorePhoneFormat,
} from '../templates/store';
import {
  FacebookCover,
  FACEBOOK_COVER_VARIANTS,
  type FacebookCoverVariant,
} from '../templates/social';

const app = express();
const PORT = 3456;
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const OUTPUT_DIR = path.join(REPO_ROOT, 'output');
const FB_COVER_OUTPUT_DIR = path.join(OUTPUT_DIR, 'facebook-cover');

// Serve static assets
app.use('/assets', express.static(path.resolve(__dirname, '..', 'assets')));
app.use('/landing-images', express.static(path.join(REPO_ROOT, 'landing', 'public', 'images')));
app.use('/output', express.static(OUTPUT_DIR));

// Index page — list of available previews
app.get('/', (_req, res) => {
  res.send(`
    <html>
      <head><title>LatinGo Media Engine — Preview</title>
        <style>body{font-family:system-ui;padding:40px;background:#111;color:#eee}
        a{color:#FF4E3A;font-size:18px;display:block;margin:12px 0}</style>
      </head>
      <body>
        <h1>LatinGo Media Engine — Template Preview</h1>
        <h2>Carousel Slides (1080×1350)</h2>
        <a href="/preview/carousel/cover">Cover Slide</a>
        <a href="/preview/carousel/event/0">Event Slide (mock #1)</a>
        <a href="/preview/carousel/event/1">Event Slide (mock #2)</a>
        <a href="/preview/carousel/event/2">Event Slide (mock #3)</a>
        <a href="/preview/carousel/event/3">Event Slide (mock #4)</a>
        <a href="/preview/carousel/closing">Closing Slide</a>
        <h2>Stories (1080×1920)</h2>
        <a href="/preview/story/event/0">Ce soir Story (mock #1)</a>
        <a href="/preview/story/countdown">Weekend Countdown</a>
        <h2>Store Screenshots (App Store &amp; Google Play)</h2>
        <a href="/preview/store">Store Screenshot Set (15 frames)</a>
        <h2>Facebook Cover (1640×720)</h2>
        <a href="/preview/facebook-cover">Facebook cover proposals</a>
      </body>
    </html>
  `);
});

// --- CAROUSEL COVER ---
app.get('/preview/carousel/cover', (_req, res) => {
  const events = MOCK_EVENTS;
  const cities = new Set(events.map((e) => e.city).filter(Boolean));
  const startDate = new Date('2026-05-29');
  const endDate = new Date('2026-05-31');

  const element = React.createElement(
    CarouselSlideLayout,
    { showWatermark: true },
    React.createElement(
      'div',
      {
        style: {
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 48px',
          textAlign: 'center',
        },
      },
      React.createElement(
        'div',
        {
          style: {
            color: colors.gold,
            fontSize: '15px',
            fontWeight: 600,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            marginBottom: '20px',
          },
        },
        formatDateRange(startDate, endDate)
      ),
      React.createElement(
        'h1',
        {
          style: {
            ...typography.hero,
            fontSize: '42px',
            lineHeight: '50px',
            color: colors.text,
            marginBottom: '32px',
          },
        },
        'Où danser ce\nweek-end ?'
      ),
      React.createElement(
        'div',
        {
          style: {
            display: 'flex',
            gap: '24px',
            marginTop: '16px',
          },
        },
        React.createElement(
          'div',
          { style: { textAlign: 'center' } },
          React.createElement(
            'div',
            { style: { fontSize: '36px', fontWeight: 800, color: colors.coral } },
            String(events.length)
          ),
          React.createElement(
            'div',
            { style: { fontSize: '14px', color: colors.secondary } },
            'soirées'
          )
        ),
        React.createElement(
          'div',
          { style: { textAlign: 'center' } },
          React.createElement(
            'div',
            { style: { fontSize: '36px', fontWeight: 800, color: colors.coral } },
            String(cities.size)
          ),
          React.createElement(
            'div',
            { style: { fontSize: '14px', color: colors.secondary } },
            'villes'
          )
        )
      )
    )
  );

  const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// --- CAROUSEL EVENT SLIDE ---
app.get('/preview/carousel/event/:index', (req, res) => {
  const idx = parseInt(req.params.index, 10);
  // Sort by RSVP and pick top 4
  const sorted = [...MOCK_EVENTS].sort((a, b) => (b.rsvp_count || 0) - (a.rsvp_count || 0));
  const event = sorted[idx];
  if (!event) {
    res.status(404).send('Event not found');
    return;
  }

  const startDate = parseEventStartDatetime(event.start_datetime);

  const element = React.createElement(
    CarouselSlideLayout,
    { showWatermark: true },
    React.createElement(
      'div',
      {
        style: {
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: '48px',
        },
      },
      // Day + Time badge
      React.createElement(
        'div',
        {
          style: {
            color: colors.gold,
            fontSize: '14px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: '16px',
          },
        },
        `${formatDateFrench(startDate)} · ${formatTimeFrench(startDate)}`
      ),
      // Event image
      React.createElement(EventImage, {
        imageUrl: event.image_url,
        danceTypes: event.dance_types,
        height: '380px',
        mode: event.image_url ? 'thumbnail' : 'fallback',
      }),
      // Title
      React.createElement(
        'h2',
        {
          style: {
            ...typography.h1,
            color: colors.text,
            marginTop: '24px',
            marginBottom: '12px',
          },
        },
        event.title
      ),
      // City
      React.createElement(
        'div',
        {
          style: {
            fontSize: '16px',
            color: colors.secondary,
            marginBottom: '16px',
          },
        },
        `📍 ${event.city}`
      ),
      // Dance type pills
      React.createElement(DanceTypePills, {
        danceTypes: event.dance_types,
        size: 'lg',
      }),
      // RSVP badge (if significant)
      event.rsvp_count && event.rsvp_count >= 10
        ? React.createElement(
            'div',
            {
              style: {
                marginTop: '20px',
                color: colors.gold,
                fontSize: '14px',
                fontWeight: 600,
              },
            },
            `🔥 ${event.rsvp_count} personnes intéressées`
          )
        : null
    )
  );

  const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// --- CAROUSEL CLOSING SLIDE ---
app.get('/preview/carousel/closing', (_req, res) => {
  const totalEvents = MOCK_EVENTS.length;
  const shownEvents = 4;
  const remaining = totalEvents - shownEvents;

  const element = React.createElement(
    CarouselSlideLayout,
    { showWatermark: true },
    React.createElement(
      'div',
      {
        style: {
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 48px',
          textAlign: 'center',
        },
      },
      React.createElement(
        'div',
        {
          style: {
            fontSize: '20px',
            color: colors.secondary,
            marginBottom: '24px',
          },
        },
        `…et ${remaining} autres soirées ce week-end`
      ),
      React.createElement(
        'h2',
        {
          style: {
            ...typography.h1,
            color: colors.text,
            marginBottom: '16px',
          },
        },
        'Toutes les soirées,'
      ),
      React.createElement(
        'h2',
        {
          style: {
            ...typography.h1,
            color: colors.text,
            marginBottom: '32px',
          },
        },
        'filtrées par style et par ville'
      ),
      React.createElement(
        'div',
        {
          style: {
            backgroundColor: colors.coral,
            color: colors.white,
            fontWeight: 700,
            fontSize: '18px',
            padding: '14px 32px',
            borderRadius: '30px',
          },
        },
        '📲 LatinGo — lien en bio'
      )
    )
  );

  const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// --- STORY: CE SOIR ---
app.get('/preview/story/event/:index', (req, res) => {
  const idx = parseInt(req.params.index, 10);
  const event = MOCK_EVENTS[idx];
  if (!event) {
    res.status(404).send('Event not found');
    return;
  }

  const startDate = parseEventStartDatetime(event.start_datetime);

  const element = React.createElement(
    StoryLayout,
    { showWatermark: true },
    // Background image or fallback
    React.createElement(
      'div',
      { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } },
      React.createElement(EventImage, {
        imageUrl: event.image_url,
        danceTypes: event.dance_types,
        width: '100%',
        height: '100%',
        mode: event.image_url ? 'hero' : 'fallback',
      })
    ),
    // Content overlay
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '60px 48px 100px',
        },
      },
      // CE SOIR badge
      React.createElement(
        'div',
        {
          style: {
            display: 'inline-block',
            backgroundColor: colors.gold,
            color: colors.black,
            fontWeight: 800,
            fontSize: '14px',
            padding: '6px 16px',
            borderRadius: '6px',
            marginBottom: '24px',
            alignSelf: 'flex-start',
          },
        },
        'CE SOIR'
      ),
      // Title
      React.createElement(
        'h1',
        {
          style: {
            ...typography.hero,
            fontSize: '38px',
            lineHeight: '46px',
            color: colors.text,
            marginBottom: '16px',
          },
        },
        event.title
      ),
      // City + time
      React.createElement(
        'div',
        {
          style: {
            fontSize: '18px',
            color: colors.text,
            marginBottom: '20px',
            opacity: 0.9,
          },
        },
        `📍 ${event.city} · ${formatTimeFrench(startDate)}`
      ),
      // Pills
      React.createElement(DanceTypePills, {
        danceTypes: event.dance_types,
        size: 'lg',
        gap: '8px',
      })
    )
  );

  const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// --- STORY: WEEKEND COUNTDOWN ---
app.get('/preview/story/countdown', (_req, res) => {
  const events = MOCK_EVENTS;
  const cities = new Set(events.map((e) => e.city).filter(Boolean));
  const styles = new Set(events.flatMap((e) => e.dance_types.map((dt) => dt.slug)));

  const element = React.createElement(
    StoryLayout,
    { showWatermark: true },
    React.createElement(
      'div',
      {
        style: {
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 48px',
          textAlign: 'center',
        },
      },
      React.createElement(
        'div',
        {
          style: {
            color: colors.secondary,
            fontSize: '16px',
            fontWeight: 500,
            marginBottom: '32px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
          },
        },
        'Ce week-end'
      ),
      React.createElement(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            alignItems: 'center',
          },
        },
        React.createElement(
          'div',
          { style: { fontSize: '64px', fontWeight: 800, color: colors.coral } },
          String(events.length)
        ),
        React.createElement(
          'div',
          { style: { fontSize: '22px', color: colors.text, fontWeight: 500 } },
          'soirées'
        ),
        React.createElement(
          'div',
          {
            style: {
              marginTop: '24px',
              display: 'flex',
              gap: '32px',
            },
          },
          React.createElement(
            'div',
            { style: { textAlign: 'center' } },
            React.createElement(
              'div',
              { style: { fontSize: '32px', fontWeight: 700, color: colors.gold } },
              String(cities.size)
            ),
            React.createElement(
              'div',
              { style: { fontSize: '14px', color: colors.secondary, marginTop: '4px' } },
              'villes'
            )
          ),
          React.createElement(
            'div',
            { style: { textAlign: 'center' } },
            React.createElement(
              'div',
              { style: { fontSize: '32px', fontWeight: 700, color: colors.gold } },
              String(styles.size)
            ),
            React.createElement(
              'div',
              { style: { fontSize: '14px', color: colors.secondary, marginTop: '4px' } },
              'styles'
            )
          )
        )
      )
    )
  );

  const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// --- STORE SCREENSHOTS ---
app.get('/preview/store', (_req, res) => {
  const appleLinks = [
    ...STORE_SLIDES.map((s) => `<a href="/preview/store/apple/${s.id}">${s.id} — ${s.headline}</a>`),
    `<a href="/preview/store/apple/${CLOSING_SLIDE_COPY.id}">${CLOSING_SLIDE_COPY.id} — ${CLOSING_SLIDE_COPY.headline}</a>`,
  ].join('\n');
  const playLinks = [
    ...STORE_SLIDES.map((s) => `<a href="/preview/store/play/${s.id}">${s.id} — ${s.headline}</a>`),
    `<a href="/preview/store/play/${CLOSING_SLIDE_COPY.id}">${CLOSING_SLIDE_COPY.id} — ${CLOSING_SLIDE_COPY.headline}</a>`,
  ].join('\n');

  res.send(`
    <html>
      <head><title>Store Screenshots — LatinGo Media Engine</title>
        <style>body{font-family:system-ui;padding:40px;background:#111;color:#eee}
        a{color:#FC5F68;font-size:18px;display:block;margin:10px 0}
        h2{margin-top:28px}</style>
      </head>
      <body>
        <a href="/">← Index</a>
        <h1>Store Screenshot Set (15 frames)</h1>
        <h2>App Store — 1320×2868</h2>
        ${appleLinks}
        <h2>Google Play — 1080×1920</h2>
        ${playLinks}
        <h2>Google Play Feature Graphic — 1024×500</h2>
        <a href="/preview/store/feature">feature — Où sortir danser</a>
      </body>
    </html>
  `);
});

function renderStorePreview(format: StorePhoneFormat) {
  return (req: express.Request, res: express.Response) => {
    const id = req.params.id;
    if (id === CLOSING_SLIDE_COPY.id) {
      const element = React.createElement(StoreClosingShot, { format });
      const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
      return;
    }
    const slide = STORE_SLIDES.find((s) => s.id === id);
    if (!slide) {
      res.status(404).send(`Unknown store slide: ${id}`);
      return;
    }
    const element = React.createElement(StoreShot, {
      slide,
      format,
      screenshotSrc: `/landing-images/${slide.imageFile}`,
    });
    const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  };
}

app.get('/preview/store/apple/:id', renderStorePreview('store-apple'));
app.get('/preview/store/play/:id', renderStorePreview('store-play'));

app.get('/preview/store/feature', (_req, res) => {
  const element = React.createElement(FeatureGraphic);
  const html = '<!DOCTYPE html>' + renderToStaticMarkup(element);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// --- FACEBOOK COVER ---
const FB_VARIANT_BY_SLUG = new Map(FACEBOOK_COVER_VARIANTS.map((v) => [v.slug, v.id]));
const FB_SLUG_BY_ID = new Map(FACEBOOK_COVER_VARIANTS.map((v) => [v.id, v.slug]));

const FB_LETTER_ALIAS = new Map(
  FACEBOOK_COVER_VARIANTS.map((v) => [v.id.toLowerCase(), v.id] as const)
);

function resolveFacebookCoverSlug(slugParam: string): FacebookCoverVariant | 'redirect' | null {
  const slug = slugParam.toLowerCase();
  const direct = FB_VARIANT_BY_SLUG.get(slug);
  if (direct) return direct;
  if (FB_LETTER_ALIAS.has(slug)) return 'redirect';
  return null;
}

function renderFacebookCoverMarkup(variant: FacebookCoverVariant, showOverlay: boolean): string {
  const element = React.createElement(FacebookCover, {
    variant,
    showOverlay,
  });
  return '<!DOCTYPE html>' + renderToStaticMarkup(element);
}

function facebookCoverViewerHtml(slug: string, label: string, showOverlay: boolean): string {
  const overlayQ = showOverlay ? '1' : '0';
  const rawSrc = `/preview/raw/facebook-cover/${slug}?overlay=${overlayQ}`;
  const overlayLabel = showOverlay ? 'with overlay' : 'clean';
  const toggleHref = showOverlay
    ? `/preview/facebook-cover/${slug}`
    : `/preview/facebook-cover/${slug}?overlay=1`;
  const toggleLabel = showOverlay ? 'Hide overlay' : 'Show overlay';

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${label} — Facebook cover (${overlayLabel})</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: system-ui, sans-serif;
        background: #111;
        color: #eee;
        min-height: 100vh;
        padding: 16px 20px 32px;
      }
      a { color: #FC5F68; }
      .nav { margin-bottom: 16px; font-size: 15px; line-height: 1.6; }
      .nav a { margin-right: 14px; }
      h1 { font-size: 20px; font-weight: 600; margin: 0 0 12px; }
      .stage {
        width: 100%;
        overflow-x: auto;
        padding-bottom: 8px;
      }
      .frame {
        width: min(1640px, 100%);
        margin: 0 auto;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 12px 40px rgba(0,0,0,0.45);
      }
      .frame iframe {
        display: block;
        width: 100%;
        aspect-ratio: 1640 / 720;
        border: 0;
        background: #0B0B0B;
      }
      .hint { color: #9B97A3; font-size: 14px; margin-top: 12px; max-width: 52rem; }
    </style>
  </head>
  <body>
    <div class="nav">
      <a href="/">← Index</a>
      <a href="/preview/facebook-cover">All proposals</a>
      <a href="${toggleHref}">${toggleLabel}</a>
      <a href="/preview/raw/facebook-cover/${slug}?overlay=${overlayQ}" target="_blank" rel="noreferrer">Open raw 1640×720</a>
    </div>
    <h1>${label} (${overlayLabel})</h1>
    <div class="stage">
      <div class="frame">
        <iframe src="${rawSrc}" title="${label}"></iframe>
      </div>
    </div>
    <p class="hint">Scaled to fit your browser. Upload the clean PNG from <code>output/facebook-cover/${slug}.png</code> (run <code>npm run render:facebook-cover</code> if files are missing).</p>
  </body>
</html>`;
}

app.get('/preview/facebook-cover', (_req, res) => {
  const hasPngs = FACEBOOK_COVER_VARIANTS.some((v) =>
    fs.existsSync(path.join(FB_COVER_OUTPUT_DIR, `${v.slug}-with-overlay.png`))
  );

  const gallery = hasPngs
    ? FACEBOOK_COVER_VARIANTS.map((v) => {
        const overlaySrc = `/output/facebook-cover/${v.slug}-with-overlay.png`;
        const cleanSrc = `/output/facebook-cover/${v.slug}.png`;
        return `
        <section style="margin:28px 0 40px">
          <h2 style="margin:0 0 12px;font-size:18px">${v.label}</h2>
          <p style="margin:0 0 10px;color:#9B97A3;font-size:14px">With avatar mock — scales to width</p>
          <img src="${overlaySrc}" alt="${v.label}" style="max-width:100%;height:auto;border-radius:8px;display:block;margin-bottom:10px" />
          <a href="/preview/facebook-cover/${v.slug}?overlay=1">Live template (overlay)</a> ·
          <a href="/preview/facebook-cover/${v.slug}">Live template (clean)</a> ·
          <a href="${cleanSrc}" download>Download clean PNG</a>
        </section>`;
      }).join('')
    : `<p style="color:#FFB830">No PNGs in <code>output/facebook-cover/</code> yet. Run <code>npm run render:facebook-cover</code>, then refresh.</p>`;

  const links = FACEBOOK_COVER_VARIANTS.map((v) => {
    const clean = `<a href="/preview/facebook-cover/${v.slug}">${v.label} — live clean</a>`;
    const overlay = `<a href="/preview/facebook-cover/${v.slug}?overlay=1">${v.label} — live overlay</a>`;
    return `${clean}\n${overlay}`;
  }).join('\n');

  res.send(`<!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Facebook Cover — LatinGo Media Engine</title>
        <style>
          body{font-family:system-ui;padding:24px 28px 48px;background:#111;color:#eee;max-width:960px}
          a{color:#FC5F68;font-size:16px;display:inline-block;margin:6px 12px 6px 0}
          code{color:#FFF6AD;font-size:13px}
          h1{font-size:24px}
        </style>
      </head>
      <body>
        <a href="/">← Index</a>
        <h1>Facebook cover proposals (1640×720)</h1>
        <p><strong>Step 1 — avatar locked:</strong> salmon circle + black couple doodle (no pin). These are empty canvases so we can pick the field color that sits with that logo. Center of the cover is the avatar hole on mobile.</p>
        <h2 style="margin-top:28px">Rendered PNG gallery</h2>
        ${gallery}
        <h2 style="margin-top:28px">Live HTML templates</h2>
        ${links}
      </body>
    </html>`);
});

app.get('/preview/raw/facebook-cover/:slug', (req, res) => {
  const resolved = resolveFacebookCoverSlug(req.params.slug);
  if (resolved === null) {
    res.status(404).send(`Unknown variant: ${req.params.slug}`);
    return;
  }
  if (resolved === 'redirect') {
    const letter = FB_LETTER_ALIAS.get(req.params.slug.toLowerCase())!;
    res.redirect(302, `/preview/raw/facebook-cover/${FB_SLUG_BY_ID.get(letter)}`);
    return;
  }

  const showOverlay = req.query.overlay === '1' || req.query.overlay === 'true';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderFacebookCoverMarkup(resolved, showOverlay));
});

app.get('/preview/facebook-cover/:slug', (req, res) => {
  const resolved = resolveFacebookCoverSlug(req.params.slug);
  if (resolved === null) {
    res.status(404).send(`Unknown variant: ${req.params.slug}`);
    return;
  }
  if (resolved === 'redirect') {
    const letter = FB_LETTER_ALIAS.get(req.params.slug.toLowerCase())!;
    const overlayQ = req.query.overlay ? `?overlay=${String(req.query.overlay)}` : '';
    res.redirect(302, `/preview/facebook-cover/${FB_SLUG_BY_ID.get(letter)}${overlayQ}`);
    return;
  }

  const slug = req.params.slug.toLowerCase();
  const meta = FACEBOOK_COVER_VARIANTS.find((v) => v.slug === slug);
  const showOverlay = req.query.overlay === '1' || req.query.overlay === 'true';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(facebookCoverViewerHtml(slug, meta?.label ?? slug, showOverlay));
});

const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`\n🎨 LatinGo Media Engine — Preview Server`);
  console.log(`   http://127.0.0.1:${PORT}`);
  console.log(`   http://localhost:${PORT}\n`);
  console.log(`   Facebook covers: /preview/facebook-cover\n`);
  console.log(`   Templates rendered with mock data (10 events)\n`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\nPort ${PORT} is already in use. Stop the other preview server or run:`);
    console.error(`  npx kill-port ${PORT}\n`);
  } else {
    console.error('Preview server failed to start:', err);
  }
  process.exit(1);
});
