import React from 'react';
import { StoryLayout } from '../../components/layouts/StoryLayout';
import { partyAssetUris } from '../../components/party/assets';
import { PolaroidShot, Sticker, THURSDAY_CREAM, funtastic, wrapHeadline } from '../thursday-lens/stage';
import { partyColors } from '../../tokens/party';
import type { MediaEvent } from '../../types';

export interface WeekendPodiumStoryProps {
  events: [MediaEvent, MediaEvent, MediaEvent];
}

function ShineWash() {
  return React.createElement('div', {
    style: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background: `
        radial-gradient(ellipse 92% 42% at 50% 8%, rgba(255,246,173,0.95) 0%, transparent 72%),
        radial-gradient(ellipse 70% 36% at 50% 100%, rgba(252,95,104,0.22) 0%, transparent 68%),
        radial-gradient(ellipse 48% 28% at 8% 42%, rgba(255,255,255,0.55) 0%, transparent 70%),
        radial-gradient(ellipse 44% 26% at 94% 58%, rgba(255,246,173,0.55) 0%, transparent 70%),
        ${THURSDAY_CREAM}
      `,
    },
  });
}

function StarField() {
  return React.createElement(
    React.Fragment,
    null,
    React.createElement(Sticker, { name: 'stars', size: 168, top: 108, left: -8, rotate: -12 }),
    React.createElement(Sticker, { name: 'stars', size: 140, top: 118, right: -4, rotate: 16 }),
    React.createElement(Sticker, { name: 'stars', size: 110, bottom: 210, left: 8, rotate: 8, opacity: 0.85 }),
    React.createElement(Sticker, { name: 'stars', size: 124, bottom: 226, right: 4, rotate: -14, opacity: 0.9 }),
    React.createElement(Sticker, { name: 'sunYellow', size: 92, top: 292, left: -20, rotate: -18, opacity: 0.55 })
  );
}

function medalSrc(rank: 1 | 2 | 3): string {
  if (rank === 1) return partyAssetUris.medalGold;
  if (rank === 2) return partyAssetUris.medalSilver;
  return partyAssetUris.medalBronze;
}

function Medal({ rank, size = 120 }: { rank: 1 | 2 | 3; size?: number }) {
  const src = medalSrc(rank);
  if (!src) return null;
  return React.createElement('img', {
    src,
    alt: '',
    style: {
      width: size,
      height: size,
      objectFit: 'contain',
      filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.32))',
      pointerEvents: 'none',
    },
  });
}

function Headline() {
  return React.createElement(
    'div',
    {
      style: {
        position: 'relative',
        zIndex: 6,
        padding: '148px 28px 0',
        textAlign: 'center',
      },
    },
    React.createElement(
      'div',
      {
        style: {
          ...wrapHeadline(partyColors.hot, 108, '118px'),
          textShadow: '0 3px 0 #FFF6AD, 0 8px 22px rgba(255,62,52,0.2)',
        },
      },
      'Le top 3 LatinGo'
    ),
    React.createElement(
      'div',
      {
        style: {
          ...funtastic(partyColors.ink, 64, '72px'),
          marginTop: 12,
        },
      },
      'du week-end dernier'
    )
  );
}

function Shot({
  event,
  rank,
  width,
  height,
  rotate,
  medalSize,
}: {
  event: MediaEvent;
  rank: 1 | 2 | 3;
  width: number;
  height: number;
  rotate: number;
  medalSize: number;
}) {
  return React.createElement(PolaroidShot, {
    src: event.image_url ?? null,
    width,
    height,
    rotate,
    tape: false,
    cornerOverlay: React.createElement(
      'div',
      { style: { position: 'absolute', top: -28, right: -22, zIndex: 8 } },
      React.createElement(Medal, { rank, size: medalSize })
    ),
  });
}

export function WeekendPodiumStory({ events }: WeekendPodiumStoryProps) {
  const [first, second, third] = events;

  return React.createElement(
    StoryLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(
      'div',
      { style: { position: 'absolute', inset: 0, overflow: 'hidden' } },
      React.createElement(ShineWash),
      React.createElement(StarField),
      React.createElement(Headline),
      partyAssetUris.podiumSteps
        ? React.createElement('img', {
            src: partyAssetUris.podiumSteps,
            alt: '',
            style: {
              position: 'absolute',
              left: 70,
              bottom: 200,
              width: 940,
              height: 'auto',
              zIndex: 1,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 16px 22px rgba(0,0,0,0.18))',
            },
          })
        : null,
      React.createElement(
        'div',
        {
          style: {
            position: 'absolute',
            left: 28,
            bottom: 474,
            zIndex: 4,
          },
        },
        React.createElement(Shot, {
          event: second,
          rank: 2,
          width: 300,
          height: 560,
          rotate: -6,
          medalSize: 118,
        })
      ),
      React.createElement(
        'div',
        {
          style: {
            position: 'absolute',
            left: '50%',
            bottom: 554,
            transform: 'translateX(-50%)',
            zIndex: 5,
          },
        },
        React.createElement(Shot, {
          event: first,
          rank: 1,
          width: 460,
          height: 780,
          rotate: 0,
          medalSize: 148,
        })
      ),
      React.createElement(
        'div',
        {
          style: {
            position: 'absolute',
            right: 24,
            bottom: 434,
            zIndex: 3,
          },
        },
        React.createElement(Shot, {
          event: third,
          rank: 3,
          width: 290,
          height: 520,
          rotate: 5,
          medalSize: 112,
        })
      )
    )
  );
}
