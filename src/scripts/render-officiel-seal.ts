/**
 * Render all Officiel seal comparison frames (6 looks × 4 surfaces).
 * Run: npm run render:officiel-seal
 */
import React from 'react';
import fs from 'fs';
import path from 'path';
import { renderToImage, closeBrowser } from '../renderer/render';
import { EventStory } from '../templates/ce-soir';
import { EventSlide } from '../templates/weekly-digest';
import { ThursdayFlyerCard, ThursdayEventCard } from '../templates/thursday-lens';
import { MOCK_EVENTS } from '../mock/events';
import { OFFICIAL_SEAL_LOOKS, type OfficialSealLook } from '../components/party/official-seal';
import type { MediaEvent } from '../types';

const OUTPUT_DIR = path.resolve(__dirname, '..', '..', 'output', 'officiel-seal');

const pinBase64 = fs.existsSync(path.resolve(__dirname, '..', '..', 'pin_large.png'))
  ? fs.readFileSync(path.resolve(__dirname, '..', '..', 'pin_large.png')).toString('base64')
  : '';

const MOCK_FLYER_PATH = '/assets/mock-flyer.jpg';

function galleryEvent(): MediaEvent {
  const withImage = MOCK_EVENTS.find((e) => e.image_url) ?? MOCK_EVENTS[1];
  return {
    ...withImage,
    image_url: withImage.image_url ?? MOCK_FLYER_PATH,
    is_official: true,
  };
}

type SurfaceId = 'story' | 'carousel' | 'thursday-flyer' | 'spicy';

const SURFACES: { id: SurfaceId; format: 'story' | 'carousel' }[] = [
  { id: 'story', format: 'story' },
  { id: 'carousel', format: 'carousel' },
  { id: 'thursday-flyer', format: 'carousel' },
  { id: 'spicy', format: 'carousel' },
];

function elementFor(surface: SurfaceId, look: OfficialSealLook, event: MediaEvent) {
  switch (surface) {
    case 'story':
      return React.createElement(EventStory, { event, pinBase64, officialSeal: look });
    case 'carousel':
      return React.createElement(EventSlide, { event, pinBase64, officialSeal: look });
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

async function main() {
  const event = galleryEvent();
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('🏷️  Rendering Officiel seal gallery…\n');

  for (const surface of SURFACES) {
    for (const look of OFFICIAL_SEAL_LOOKS) {
      const filename = `${surface.id}-${look}.png`;
      const outputPath = path.join(OUTPUT_DIR, filename);
      await renderToImage({
        element: elementFor(surface.id, look, event),
        format: surface.format,
        outputPath,
      });
      console.log(`   ✓ ${filename}`);
    }
  }

  await closeBrowser();
  console.log(`\n📁 output/officiel-seal/ (${SURFACES.length * OFFICIAL_SEAL_LOOKS.length} PNGs)`);
}

main().catch((err) => {
  console.error(err);
  void closeBrowser();
  process.exit(1);
});