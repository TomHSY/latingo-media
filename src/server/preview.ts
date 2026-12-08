import express from 'express';
import fs from 'fs';
import path from 'path';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { MOCK_EVENTS } from '../mock/events';
import { ClosingStory, EventStory } from '../templates/ce-soir';
import { WeekendPodiumStory } from '../templates/weekend-podium';
import { heatScore } from '../utils/podium-selection';
import { CoverSlide, EventSlide, ClosingSlide } from '../templates/weekly-digest';
import {
  CoverA2Magazine,
  CoverA2RegionFocus,
  CoverAutresDanses,
  ThursdayEventCard,
  ThursdayFlyerCard,
  ThursdayManifestoClosing,
  DuelD5Radar,
  DuelD1FloorSplit,
  CrossBorderC3PollSplit,
  CoverStages,
  ThursdayStageCard,
} from '../templates/thursday-lens';
import { getMockPureStageEvents } from '../mock/stage-events';
import { getParisCalendarWeekCover } from '../utils/paris-time';
import { DANCE_TYPES } from '../tokens/dance-types';
import { DIMENSIONS } from '../types';
import type { EventDanceType, MediaEvent } from '../types';
import { WAX_PNG_LOOKS, type OfficialSealLook } from '../components/party/official-seal';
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
const MOCK_FLYER = '/assets/mock-flyer.jpg';

const logoPath = path.resolve(__dirname, '..', 'assets', 'party', 'wordmark.png');
const logoBase64 = fs.existsSync(logoPath) ? fs.readFileSync(logoPath).toString('base64') : '';

function styleToDanceType(label: string, index: number): EventDanceType {
  const found = Object.values(DANCE_TYPES).find(
    (type) => type.label_fr.toLowerCase() === label.toLowerCase()
  );
  return {
    id: String(index),
    slug: found?.slug ?? label.toLowerCase().replace(/\s+/g, '-'),
    label_fr: found?.label_fr ?? label,
  };
}

function landingSnapshotEvents(): MediaEvent[] {
  const snapshotPath = path.resolve(__dirname, '..', '..', 'landing', 'src', 'data', 'events.json');
  if (!fs.existsSync(snapshotPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(snapshotPath, 'utf8')) as {
      upcoming?: Array<{
        id: string;
        title: string;
        startDatetime: string;
        city: string;
        styles: string[];
        imageUrl: string | null;
      }>;
    };
    return (raw.upcoming ?? []).map((event) => ({
      id: event.id,
      title: event.title.trim(),
      start_datetime: event.startDatetime,
      end_datetime: event.startDatetime,
      city: event.city,
      image_url: event.imageUrl,
      dance_types: event.styles.map(styleToDanceType),
    }));
  } catch {
    return [];
  }
}

function previewEvents(): MediaEvent[] {
  const snapshot = landingSnapshotEvents().filter((event) => event.image_url);
  if (snapshot.length > 0) return snapshot;
  return MOCK_EVENTS.filter((event) => event.image_url);
}

function thursdayImages(): string[] {
  const urls = previewEvents()
    .map((event) => event.image_url)
    .filter((url): url is string => Boolean(url));
  if (urls.length >= 3) return urls;
  return [...urls, MOCK_FLYER, MOCK_FLYER, MOCK_FLYER];
}

function thursdayEvent(index = 0): MediaEvent {
  const events = previewEvents();
  const event = events[index] ?? events[0] ?? MOCK_EVENTS[0];
  return event.image_url ? event : { ...event, image_url: MOCK_FLYER };
}

function officialGalleryEvent(index = 0): MediaEvent {
  return { ...thursdayEvent(index), is_official: true };
}

type OfficielSurface = 'story' | 'carousel' | 'thursday-flyer' | 'spicy';

const OFFICIEL_SURFACE_LABELS: Record<OfficielSurface, string> = {
  story: 'CE SOIR story',
  carousel: 'Carousel event slide',
  'thursday-flyer': 'Thursday flyer',
  spicy: 'Soirée spicy',
};

function officielElement(surface: OfficielSurface, look: OfficialSealLook, eventIndex = 0) {
  const event = officialGalleryEvent(eventIndex);
  switch (surface) {
    case 'story':
      return React.createElement(EventStory, { event, officialSeal: look });
    case 'carousel':
      return React.createElement(EventSlide, { event, officialSeal: look });
    case 'thursday-flyer':
      return React.createElement(ThursdayFlyerCard, { event, index: 0, total: 3, officialSeal: look });
    case 'spicy':
      return React.createElement(ThursdayEventCard, {
        event,
        index: 0,
        total: 1,
        regionSpotlight: true,
        officialSeal: look,
      });
  }
}

function sendSlide(res: express.Response, element: React.ReactElement) {
  res.setHeader('Content-Type', 'text/html');
  res.send('<!DOCTYPE html>' + renderToStaticMarkup(element));
}

function sendViewer(
  res: express.Response,
  opts: { title: string; rawPath: string; format: 'carousel' | 'story' }
) {
  const { width, height } = DIMENSIONS[opts.format];
  const scale = opts.format === 'story' ? 0.42 : 0.52;
  const frameW = Math.round(width * scale);
  const frameH = Math.round(height * scale);
  res.setHeader('Content-Type', 'text/html');
  res.send(`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${opts.title}</title>
    <style>
      body { margin: 0; font-family: system-ui; background: #0B0B0B; color: #eee; }
      header { padding: 16px 24px; }
      a { color: #FF3E34; }
      .stage { padding: 0 24px 32px; }
      .frame { width: ${frameW}px; height: ${frameH}px; overflow: hidden; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.45); }
      iframe { width: ${width}px; height: ${height}px; border: 0; transform: scale(${scale}); transform-origin: top left; }
    </style>
  </head>
  <body>
    <header>
      <a href="/">← Preview index</a>
      <p>${opts.title} · ${width}×${height}</p>
    </header>
    <div class="stage">
      <div class="frame">
        <iframe src="${opts.rawPath}" title="${opts.title}"></iframe>
      </div>
    </div>
  </body>
</html>`);
}

app.use('/assets', express.static(path.resolve(__dirname, '..', 'assets')));
app.use('/landing-images', express.static(path.join(REPO_ROOT, 'landing', 'public', 'images')));
app.use('/output', express.static(OUTPUT_DIR));

app.get('/', (_req, res) => {
  res.send(`
    <html>
      <head><title>LatinGo Media Engine — Preview</title>
        <style>body{font-family:system-ui;padding:40px;background:#111;color:#eee}
        a{color:#FF4E3A;font-size:18px;display:block;margin:12px 0}</style>
      </head>
      <body>
        <h1>LatinGo Media Engine — Template Preview</h1>
        <h2>Carousel (1080×1350)</h2>
        <a href="/preview/carousel/cover">Cover</a>
        <a href="/preview/carousel/event/0">Event 1</a>
        <a href="/preview/carousel/event/1">Event 2</a>
        <a href="/preview/carousel/event/2">Event 3</a>
        <a href="/preview/carousel/event/3">Event 4</a>
        <a href="/preview/carousel/closing">Closing</a>
        <h2>Stories (1080×1920)</h2>
        <a href="/preview/story/event/0">CE SOIR</a>
        <a href="/preview/story/closing">Closing story</a>
        <a href="/preview/story/weekend-podium">Week-end podium</a>
        <h2>Thursday lens (1080×1350)</h2>
        <a href="/preview/thursday/cover-dance">Cover — dance spotlight</a>
        <a href="/preview/thursday/cover-area">Cover — zone</a>
        <a href="/preview/thursday/cover-autres">Cover — autres danses</a>
        <a href="/preview/thursday/stages-cover">Cover — stages</a>
        <a href="/preview/thursday/stage-card">Stage card</a>
        <a href="/preview/thursday/spicy">Soirée spicy</a>
        <a href="/preview/thursday/flyer">Flyer slide</a>
        <a href="/preview/thursday/closing">Closing</a>
        <a href="/preview/thursday/radar">Radar danse</a>
        <a href="/preview/thursday/duel">Salsa vs Bachata</a>
        <a href="/preview/thursday/cross-border">Cross-border</a>
        <h2>Officiel seal</h2>
        <a href="/preview/officiel">Wax PNG stamps on four flyers</a>
        <h2>Store Screenshots (App Store &amp; Google Play)</h2>
        <a href="/preview/store">Store Screenshot Set (15 frames)</a>
        <h2>Facebook Cover (${DIMENSIONS['facebook-cover'].width}×${DIMENSIONS['facebook-cover'].height})</h2>
        <a href="/preview/facebook-cover">Facebook cover proposals</a>
      </body>
    </html>
  `);
});

app.get('/preview/carousel/cover', (_req, res) => {
  sendViewer(res, {
    title: 'Carousel — cover',
    rawPath: '/preview/raw/carousel/cover',
    format: 'carousel',
  });
});

app.get('/preview/raw/carousel/cover', (_req, res) => {
  const weekCover = getParisCalendarWeekCover();
  sendSlide(
    res,
    React.createElement(CoverSlide, {
      startDay: weekCover.startDay,
      endDay: weekCover.endDay,
      monthName: weekCover.monthNameUpper,
      backdropUrl: thursdayImages()[0] ?? null,
    })
  );
});

app.get('/preview/carousel/event/:index', (req, res) => {
  sendViewer(res, {
    title: `Carousel — event ${req.params.index}`,
    rawPath: `/preview/raw/carousel/event/${req.params.index}`,
    format: 'carousel',
  });
});

app.get('/preview/raw/carousel/event/:index', (req, res) => {
  const idx = parseInt(req.params.index, 10);
  const event = thursdayEvent(idx);
  if (!event) {
    res.status(404).send('Event not found');
    return;
  }
  sendSlide(res, React.createElement(EventSlide, { event }));
});

app.get('/preview/carousel/closing', (_req, res) => {
  sendViewer(res, {
    title: 'Carousel — closing',
    rawPath: '/preview/raw/carousel/closing',
    format: 'carousel',
  });
});

app.get('/preview/raw/carousel/closing', (_req, res) => {
  const images = thursdayImages();
  sendSlide(
    res,
    React.createElement(ClosingSlide, {
      remaining: 6,
      logoBase64,
      backdropUrl: images[images.length - 1] ?? images[0] ?? null,
    })
  );
});

app.get('/preview/story/event/:index', (req, res) => {
  sendViewer(res, {
    title: `CE SOIR — event ${req.params.index}`,
    rawPath: `/preview/raw/story/event/${req.params.index}`,
    format: 'story',
  });
});

function officielFrame(surface: OfficielSurface, look: OfficialSealLook, eventIndex: number): string {
  const format = surface === 'story' ? 'story' : 'carousel';
  const { width, height } = DIMENSIONS[format];
  const scale = surface === 'story' ? 0.28 : 0.36;
  const frameW = Math.round(width * scale);
  const frameH = Math.round(height * scale);
  const rawPath = `/preview/raw/officiel/${surface}/${look}?event=${eventIndex}`;
  const event = officialGalleryEvent(eventIndex);
  return `<figure class="cell">
    <figcaption>${look} · ${event.title}</figcaption>
    <div class="frame" style="width:${frameW}px;height:${frameH}px">
      <iframe src="${rawPath}" title="${surface} ${look}"
        style="width:${width}px;height:${height}px;border:0;transform:scale(${scale});transform-origin:top left"></iframe>
    </div>
  </figure>`;
}

app.get('/preview/officiel', (_req, res) => {
  const cells = WAX_PNG_LOOKS.map((look, i) => officielFrame('story', look, i)).join('');
  res.send(`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Officiel seal — wax PNGs</title>
    <style>
      body { font-family: system-ui; margin: 0; padding: 20px 24px 40px; background: #0B0B0B; color: #eee; }
      a { color: #FF3E34; }
      h2 { margin: 12px 0 8px; font-size: 1.35rem; }
      .sub { color: #B8B8B8; font-size: 0.9rem; margin-bottom: 20px; max-width: 48rem; }
      .row { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
      figure { margin: 0; }
      figcaption { font-size: 0.85rem; font-weight: 600; color: #FC5F68; margin-bottom: 8px; }
      .frame { overflow: hidden; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.45); background: #161616; }
      .frame iframe { display: block; }
    </style>
  </head>
  <body>
    <a href="/">← Preview index</a>
    <h2>Officiel seal — four generated wax stamps</h2>
    <p class="sub">Each crop on a different CE SOIR flyer. Blue #2563EB with transparent grain — check if the stamp still reads on the photo.</p>
    <div class="row">${cells}</div>
  </body>
</html>`);
});

app.get('/preview/raw/officiel/:surface/:look', (req, res) => {
  const surface = req.params.surface as OfficielSurface;
  const look = req.params.look as OfficialSealLook;
  const eventIndex = Math.max(0, parseInt(String(req.query.event ?? '0'), 10) || 0);
  if (!OFFICIEL_SURFACE_LABELS[surface] || !WAX_PNG_LOOKS.includes(look)) {
    res.status(404).send('Unknown surface or look');
    return;
  }
  sendSlide(res, officielElement(surface, look, eventIndex));
});

app.get('/preview/raw/story/event/:index', (req, res) => {
  const idx = parseInt(req.params.index, 10);
  const event = thursdayEvent(idx);
  if (!event) {
    res.status(404).send('Event not found');
    return;
  }
  sendSlide(res, React.createElement(EventStory, { event }));
});

app.get('/preview/story/closing', (_req, res) => {
  sendViewer(res, {
    title: 'CE SOIR — closing',
    rawPath: '/preview/raw/story/closing',
    format: 'story',
  });
});

app.get('/preview/raw/story/closing', (_req, res) => {
  const events = previewEvents();
  const leftovers = events.slice(3);
  const imageUrls = (leftovers.length > 0 ? leftovers : events)
    .map((event) => event.image_url)
    .filter((url): url is string => Boolean(url));
  sendSlide(
    res,
    React.createElement(ClosingStory, {
      remaining: Math.max(leftovers.length, events.length, 6),
      imageUrls,
    })
  );
});

function podiumPreviewTriple(): [MediaEvent, MediaEvent, MediaEvent] {
  const pool = previewEvents()
    .map((e) => ({ e, heat: heatScore(e) }))
    .sort((a, b) => b.heat - a.heat);
  const top = pool.slice(0, 3).map((row) => row.e);
  while (top.length < 3) {
    top.push({ ...MOCK_EVENTS[0], id: `pad-${top.length}` });
  }
  return [top[0], top[1], top[2]];
}

app.get('/preview/story/weekend-podium', (_req, res) => {
  sendViewer(res, {
    title: 'Week-end podium',
    rawPath: '/preview/raw/story/weekend-podium',
    format: 'story',
  });
});

app.get('/preview/raw/story/weekend-podium', (_req, res) => {
  sendSlide(res, React.createElement(WeekendPodiumStory, { events: podiumPreviewTriple() }));
});

function thursdayViewer(path: string, title: string) {
  app.get(`/preview/thursday/${path}`, (_req, res) => {
    sendViewer(res, {
      title,
      rawPath: `/preview/raw/thursday/${path}`,
      format: 'carousel',
    });
  });
}

thursdayViewer('cover-dance', 'Thursday — dance spotlight');
thursdayViewer('cover-area', 'Thursday — zone');
thursdayViewer('cover-autres', 'Thursday — autres danses');
thursdayViewer('stages-cover', 'Thursday — stages');
thursdayViewer('stage-card', 'Thursday — stage card');
thursdayViewer('spicy', 'Thursday — soirée spicy');
thursdayViewer('flyer', 'Thursday — flyer');
thursdayViewer('closing', 'Thursday — closing');
thursdayViewer('radar', 'Thursday — radar');
thursdayViewer('duel', 'Thursday — salsa vs bachata');
thursdayViewer('cross-border', 'Thursday — cross-border');

app.get('/preview/raw/thursday/cover-dance', (_req, res) => {
  sendSlide(
    res,
    React.createElement(CoverA2Magazine, {
      headline: '3 soirées bachata ce week-end',
      imageUrls: thursdayImages(),
    })
  );
});

app.get('/preview/raw/thursday/cover-area', (_req, res) => {
  sendSlide(
    res,
    React.createElement(CoverA2RegionFocus, {
      headline: 'Où danser au Pays Basque ce week-end ?',
      imageUrls: thursdayImages(),
    })
  );
});

/** Mock stage copy + real flyer URLs from the live preview pool (not necessarily pure stages). */
function stagePreviewEvent(index = 0): MediaEvent {
  const mocks = getMockPureStageEvents();
  const mock =
    mocks.filter((e) => {
      const t = (e.event_type ?? []).map((x) => x.toLowerCase());
      return t.includes('stage') && !t.includes('soiree') && !t.includes('soirée');
    })[index] ?? mocks[0];
  const real = thursdayEvent(index);
  return {
    ...mock,
    image_url: real.image_url ?? mock.image_url ?? MOCK_FLYER,
  };
}

app.get('/preview/raw/thursday/cover-autres', (_req, res) => {
  sendSlide(
    res,
    React.createElement(CoverAutresDanses, {
      headline: 'Et si tu sortais des sentiers battus ?',
      imageUrls: thursdayImages(),
    })
  );
});

app.get('/preview/raw/thursday/stages-cover', (_req, res) => {
  sendSlide(
    res,
    React.createElement(CoverStages, { imageUrls: thursdayImages() })
  );
});

app.get('/preview/raw/thursday/stage-card', (req, res) => {
  const idx = Number(req.query.index ?? 0);
  const safeIdx = Number.isFinite(idx) && idx >= 0 ? idx : 0;
  sendSlide(
    res,
    React.createElement(ThursdayStageCard, {
      event: stagePreviewEvent(safeIdx),
      step: safeIdx + 1,
      index: safeIdx,
    })
  );
});

app.get('/preview/raw/thursday/spicy', (_req, res) => {
  sendSlide(
    res,
    React.createElement(ThursdayEventCard, {
      event: thursdayEvent(0),
      index: 0,
      total: 1,
      regionSpotlight: true,
    })
  );
});

app.get('/preview/raw/thursday/flyer', (_req, res) => {
  sendSlide(res, React.createElement(ThursdayFlyerCard, { event: thursdayEvent(0), index: 0, total: 3 }));
});

app.get('/preview/raw/thursday/closing', (_req, res) => {
  const images = thursdayImages();
  sendSlide(
    res,
    React.createElement(ThursdayManifestoClosing, {
      remaining: 8,
      backdropUrl: images[0] ?? null,
      imageUrls: images,
    })
  );
});

app.get('/preview/raw/thursday/radar', (_req, res) => {
  sendSlide(
    res,
    React.createElement(DuelD5Radar, {
      styles: [
        { slug: 'salsa', label: 'Salsa', count: 11 },
        { slug: 'bachata', label: 'Bachata', count: 9 },
        { slug: 'kizomba', label: 'Kizomba', count: 4 },
        { slug: 'zouk', label: 'Zouk', count: 2 },
      ],
      backdropUrl: thursdayImages()[0] ?? null,
    })
  );
});

app.get('/preview/raw/thursday/duel', (_req, res) => {
  sendSlide(
    res,
    React.createElement(DuelD1FloorSplit, {
      salsaCount: 11,
      bachataCount: 9,
      salsaImages: thursdayImages(),
      bachataImages: thursdayImages(),
    })
  );
});

app.get('/preview/raw/thursday/cross-border', (_req, res) => {
  const images = thursdayImages();
  sendSlide(
    res,
    React.createElement(CrossBorderC3PollSplit, {
      frenchCount: 7,
      euskadiCount: 5,
      frenchImage: images[0] ?? null,
      euskadiImage: images[1] ?? images[0] ?? null,
      frenchImages: images.slice(0, 3),
      euskadiImages: images.slice(1, 4),
    })
  );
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
  const { width: fbW, height: fbH } = DIMENSIONS['facebook-cover'];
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
        container-type: inline-size;
        width: min(${fbW}px, 100%);
        height: calc(100cqi * ${fbH} / ${fbW});
        margin: 0 auto;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 12px 40px rgba(0,0,0,0.45);
      }
      .frame iframe {
        display: block;
        width: ${fbW}px;
        height: ${fbH}px;
        border: 0;
        background: #0B0B0B;
        transform: scale(calc(100cqi / ${fbW}px));
        transform-origin: top left;
      }
      .hint { color: #9B97A3; font-size: 14px; margin-top: 12px; max-width: 52rem; }
    </style>
  </head>
  <body>
    <div class="nav">
      <a href="/">← Index</a>
      <a href="/preview/facebook-cover">All proposals</a>
      <a href="${toggleHref}">${toggleLabel}</a>
      <a href="/preview/raw/facebook-cover/${slug}?overlay=${overlayQ}" target="_blank" rel="noreferrer">Open raw ${fbW}×${fbH}</a>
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
        <h1>Facebook cover proposals (${DIMENSIONS['facebook-cover'].width}×${DIMENSIONS['facebook-cover'].height})</h1>
        <p><strong>Avatar locked:</strong> salmon circle + black couple doodle (no pin). On the phone the circle sits on the bottom edge, centered, and covers the lower middle of the cover.</p>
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
