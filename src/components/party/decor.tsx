import React from 'react';
import { partyColors } from '../../tokens/party';
import { partyAssetUris } from './assets';

const PAPER = '#FFFEF8';

export function PaperclipDecor() {
  return React.createElement(
    'svg',
    {
      width: 110,
      height: 168,
      viewBox: '0 0 72 110',
      style: { position: 'absolute', top: -28, left: 8, transform: 'rotate(-18deg)', zIndex: 4 },
    },
    React.createElement('path', {
      d: 'M26 28 C26 16 38 12 44 22 L44 72 C44 84 34 90 28 82 C22 74 28 66 38 66 L38 34 C38 28 32 28 32 34 L32 70',
      fill: 'none',
      stroke: partyColors.punch,
      strokeWidth: 6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    })
  );
}

export function ScribbleUnderline({ width = 240 }: { width?: number }) {
  return React.createElement(
    'svg',
    {
      width,
      height: 18,
      viewBox: '0 0 240 18',
      style: { marginTop: 2, marginBottom: 6, display: 'block' },
    },
    React.createElement('path', {
      d: 'M8 8 Q70 2 140 9 T232 7',
      fill: 'none',
      stroke: partyColors.hot,
      strokeWidth: 3.2,
      strokeLinecap: 'round',
    }),
    React.createElement('path', {
      d: 'M28 14 Q110 10 210 13',
      fill: 'none',
      stroke: partyColors.hot,
      strokeWidth: 2.2,
      strokeLinecap: 'round',
      opacity: 0.75,
    })
  );
}

/** Corner-to-corner X, stacked on the flyer `<img>` via CSS grid (same cell). */
export function CancelledCrossOverlay() {
  return React.createElement(
    'svg',
    {
      viewBox: '0 0 100 100',
      preserveAspectRatio: 'none',
      style: {
        gridArea: '1 / 1',
        width: '100%',
        height: '100%',
        justifySelf: 'stretch',
        alignSelf: 'stretch',
        zIndex: 4,
        pointerEvents: 'none',
      },
    },
    React.createElement('line', {
      x1: 10,
      y1: 10,
      x2: 90,
      y2: 90,
      stroke: partyColors.hot,
      strokeWidth: 8,
      strokeLinecap: 'round',
      opacity: 0.95,
    }),
    React.createElement('line', {
      x1: 90,
      y1: 10,
      x2: 10,
      y2: 90,
      stroke: partyColors.hot,
      strokeWidth: 8,
      strokeLinecap: 'round',
      opacity: 0.95,
    })
  );
}

export function WashiTape() {
  return React.createElement('div', {
    style: {
      position: 'absolute',
      top: -16,
      left: '50%',
      transform: 'translateX(-50%) rotate(-4deg)',
      width: 132,
      height: 34,
      background: `linear-gradient(180deg, ${partyColors.butter} 0%, #E0C84A 100%)`,
      opacity: 0.95,
      borderRadius: 1,
      boxShadow: '0 3px 8px rgba(0,0,0,0.22)',
      zIndex: 3,
    },
  });
}

/** TRIAL — orange-pink couple doodle (no star). Revert carousel to `StarBadge`. */
export function CoupleCarouselBadge() {
  const src = partyAssetUris.coupleDoodle;
  if (!src) return null;
  return React.createElement('img', {
    src,
    alt: '',
    style: {
      position: 'absolute',
      top: 20,
      left: '50%',
      width: 188,
      height: 'auto',
      objectFit: 'contain',
      zIndex: 6,
      transform: 'translateX(-50%)',
      filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.35))',
    },
  });
}

export function StarBadge() {
  const starSize = 280;
  return React.createElement(
    'div',
    {
      style: {
        position: 'absolute',
        top: -64,
        left: -72,
        width: starSize,
        height: starSize,
        zIndex: 6,
        transform: 'rotate(-18deg)',
        filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.35))',
      },
    },
    React.createElement(
      'svg',
      { width: starSize, height: starSize, viewBox: '0 0 120 120' },
      React.createElement('path', {
        d: 'M60 6 C63 6 66 28 70 38 C86 32 108 34 108 40 C108 46 86 52 76 60 C86 74 94 98 88 102 C82 106 68 88 60 80 C52 88 38 106 32 102 C26 98 34 74 44 60 C34 52 12 46 12 40 C12 34 34 32 50 38 C54 28 57 6 60 6 Z',
        fill: partyColors.ink,
        stroke: partyColors.butter,
        strokeWidth: 5,
        strokeLinejoin: 'round',
      })
    ),
    partyAssetUris.coupleWhite
      ? React.createElement('img', {
          src: partyAssetUris.coupleWhite,
          alt: '',
          style: {
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -46%)',
            width: 112,
            height: 'auto',
            objectFit: 'contain',
          },
        })
      : null
  );
}

export function paperSheetStyle(opts?: { torn?: boolean }): React.CSSProperties {
  return {
    background: PAPER,
    boxShadow: '0 18px 48px rgba(0,0,0,0.38)',
    ...(opts?.torn
      ? {
          clipPath:
            'polygon(1% 1.2%, 6% 0.3%, 14% 1.4%, 24% 0.2%, 36% 1.1%, 48% 0.4%, 61% 1.3%, 73% 0.2%, 85% 1.5%, 94% 0.5%, 99.2% 2.2%, 100% 12%, 98.6% 24%, 100% 38%, 98.8% 54%, 100% 70%, 98.5% 84%, 99.4% 94%, 96% 99.2%, 84% 98.1%, 71% 99.6%, 57% 98%, 44% 99.4%, 31% 98.2%, 18% 99.5%, 7% 97.8%, 1.2% 99%, 0% 88%, 1.5% 72%, 0% 56%, 1.3% 40%, 0% 24%, 1.4% 10%)',
        }
      : { borderRadius: 2 }),
  };
}

export function TornPaperMaskStyle(): React.CSSProperties {
  return paperSheetStyle({ torn: true });
}