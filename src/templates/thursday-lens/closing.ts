import React from 'react';
import { partyAssetUris } from '../../components/party/assets';
import { partyColors } from '../../tokens/party';
import { PolaroidBack, PolaroidShot, ThursdayNight, wrapHeadline } from './stage';

export function ThursdayManifestoClosing({
  remaining,
  backdropUrl,
  imageUrls = [],
  restLine,
}: {
  remaining: number;
  backdropUrl?: string | null;
  imageUrls?: string[];
  restLine?: string;
}) {
  const shots = [0, 1, 2, 3, 4, 5].map(
    (i) => imageUrls[i] ?? imageUrls[i % Math.max(imageUrls.length, 1)] ?? backdropUrl ?? null
  );

  return React.createElement(
    ThursdayNight,
    { backdropUrl: backdropUrl ?? shots[0], tone: 'light', gradient: 'bottom' },
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          flex: 1,
          margin: '12px 20px 0',
          overflow: 'visible',
        },
      },
      React.createElement(PolaroidBack, {
        width: 230,
        height: 280,
        rotate: -32,
        style: { position: 'absolute', left: 16, top: 28, zIndex: 1 },
      }),
      React.createElement(PolaroidBack, {
        width: 170,
        height: 210,
        rotate: 26,
        style: { position: 'absolute', left: 250, top: 8, zIndex: 2 },
      }),
      shots[0]
        ? React.createElement(PolaroidShot, {
            src: shots[0],
            width: 270,
            height: 320,
            rotate: 18,
            tape: false,
            style: { position: 'absolute', left: 72, top: 10, zIndex: 3 },
          })
        : null,
      React.createElement(PolaroidBack, {
        width: 200,
        height: 240,
        rotate: -14,
        style: { position: 'absolute', left: 430, top: 36, zIndex: 5 },
      }),
      shots[1]
        ? React.createElement(PolaroidShot, {
            src: shots[1],
            width: 280,
            height: 330,
            rotate: -21,
            tape: true,
            style: { position: 'absolute', right: 12, top: 20, zIndex: 4 },
          })
        : null,
      React.createElement(PolaroidBack, {
        width: 160,
        height: 200,
        rotate: 28,
        style: { position: 'absolute', right: 8, top: 200, zIndex: 6 },
      }),
      shots[2]
        ? React.createElement(PolaroidShot, {
            src: shots[2],
            width: 250,
            height: 290,
            rotate: 9,
            tape: false,
            style: { position: 'absolute', left: 310, top: 200, zIndex: 4 },
          })
        : null,
      React.createElement(PolaroidBack, {
        width: 190,
        height: 230,
        rotate: -24,
        style: { position: 'absolute', left: 200, top: 250, zIndex: 5 },
      }),
      shots[3]
        ? React.createElement(PolaroidShot, {
            src: shots[3],
            width: 240,
            height: 280,
            rotate: -16,
            tape: false,
            style: { position: 'absolute', left: 40, top: 300, zIndex: 3 },
          })
        : null,
      React.createElement(PolaroidBack, {
        width: 150,
        height: 190,
        rotate: 17,
        style: { position: 'absolute', left: 480, top: 280, zIndex: 2 },
      }),
      shots[4]
        ? React.createElement(PolaroidShot, {
            src: shots[4],
            width: 220,
            height: 260,
            rotate: 22,
            tape: false,
            style: { position: 'absolute', left: 520, top: 330, zIndex: 5 },
          })
        : null,
      React.createElement(PolaroidBack, {
        width: 180,
        height: 220,
        rotate: -19,
        style: { position: 'absolute', left: 120, top: 430, zIndex: 6 },
      }),
      shots[5]
        ? React.createElement(PolaroidShot, {
            src: shots[5],
            width: 210,
            height: 250,
            rotate: -8,
            tape: true,
            style: { position: 'absolute', left: 340, top: 390, zIndex: 4 },
          })
        : null,
      React.createElement(PolaroidBack, {
        width: 165,
        height: 200,
        rotate: 13,
        style: { position: 'absolute', left: 430, top: 450, zIndex: 6 },
      }),
      shots[1]
        ? React.createElement(PolaroidShot, {
            src: shots[1],
            width: 190,
            height: 230,
            rotate: 15,
            tape: false,
            style: { position: 'absolute', left: 250, top: 500, zIndex: 3 },
          })
        : null,
      React.createElement(PolaroidBack, {
        width: 155,
        height: 190,
        rotate: -27,
        style: { position: 'absolute', left: 70, top: 510, zIndex: 4 },
      })
    ),
    React.createElement(
      'div',
      { style: { padding: '8px 48px 44px', textAlign: 'center', zIndex: 8, position: 'relative' } },
      React.createElement(
        'p',
        {
          className: 'questrial',
          style: {
            color: 'rgba(255,255,255,0.88)',
            fontSize: 32,
            letterSpacing: '4px',
            marginBottom: 14,
            textShadow: '0 1px 8px rgba(0,0,0,0.45)',
          },
        },
        'LE RESTE EST SUR L\'APP'
      ),
      React.createElement(
        'h1',
        {
          style: {
            ...wrapHeadline(partyColors.hot, 68, '76px'),
            marginBottom: 22,
            textShadow: '0 2px 12px rgba(0,0,0,0.5)',
          },
        },
        restLine ??
          (remaining > 0 ? "Plein d'autres soirées t'attendent." : 'Toute la scène SBK du Sud-Ouest.')
      ),
      partyAssetUris.wordmark
        ? React.createElement('img', {
            src: partyAssetUris.wordmark,
            alt: 'LatinGo',
            style: { height: 100, width: 'auto', objectFit: 'contain', marginBottom: 14 },
          })
        : null,
      React.createElement(
        'div',
        {
          className: 'questrial',
          style: {
            color: 'rgba(255,255,255,0.9)',
            fontSize: 36,
            letterSpacing: '2px',
            textShadow: '0 1px 8px rgba(0,0,0,0.45)',
          },
        },
        '— Lien en bio —'
      )
    )
  );
}
