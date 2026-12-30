import React from 'react';
import { StoryLayout } from '../../components/layouts/StoryLayout';
import { BlurredBackdrop } from '../../components/party';
import { partyAssetUris } from '../../components/party/assets';
import { PaperclipDecor, ScribbleUnderline, paperSheetStyle } from '../../components/party/decor';
import { PolaroidBack, PolaroidShot } from '../thursday-lens/stage';
import { partyColors } from '../../tokens/party';
import { cacheBustUrl, faceUpFlyerShots } from '../../utils/urls';

export interface ClosingStoryProps {
  remaining: number;
  imageUrls?: string[];
}

function remainingHeadline(remaining: number): string {
  if (remaining <= 0) return "Toute la scène SBK t'attend.";
  if (remaining === 1) return '1 autre soirée ce soir';
  return `${remaining} autres soirées ce soir`;
}

function leftoverShots(imageUrls: string[]): Array<string | null> {
  const shots = faceUpFlyerShots(imageUrls, 4);
  // One leftover reads better in the taped hero slot than alone on the left.
  if (shots.filter(Boolean).length === 1) {
    return [null, shots[0], null, null];
  }
  return shots;
}

/**
 * Last CE SOIR story when today has more than 3 events.
 * Same pin + paper language as EventStory — leftover flyers, then the app.
 */
export function ClosingStory({ remaining, imageUrls = [] }: ClosingStoryProps) {
  const shots = leftoverShots(imageUrls);
  const backdrop = shots[0] ? cacheBustUrl(shots[0]) : null;
  const pinSrc = partyAssetUris.pin;
  const headline = remainingHeadline(remaining);

  return React.createElement(
    StoryLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(
      'div',
      { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' } },
      React.createElement(BlurredBackdrop, { imageUrl: backdrop, dimmer: 0.48 }),
      React.createElement(
        'div',
        {
          style: {
            position: 'relative',
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '28px 96px 112px',
            zIndex: 1,
          },
        },
        pinSrc
          ? React.createElement('img', {
              src: pinSrc,
              alt: 'LatinGo',
              style: { height: 200, width: 'auto', objectFit: 'contain', marginBottom: 6, flexShrink: 0 },
            })
          : null,
        React.createElement(
          'div',
          {
            style: {
              position: 'relative',
              width: '100%',
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
              padding: '12px 24px 18px',
              overflow: 'hidden',
              ...paperSheetStyle(),
            },
          },
          React.createElement(PaperclipDecor),
          React.createElement(
            'div',
            { style: { textAlign: 'center', width: '100%', marginBottom: 4, flexShrink: 0 } },
            React.createElement(
              'div',
              {
                className: 'funtastic-fill',
                style: { fontSize: 100, lineHeight: '104px' },
              },
              'ENCORE !'
            ),
            React.createElement('div', { style: { display: 'flex', justifyContent: 'center' } }, React.createElement(ScribbleUnderline, { width: 360 }))
          ),
          React.createElement(
            'div',
            {
              style: {
                flex: 1,
                minHeight: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '4px 4px 8px',
              },
            },
            React.createElement(
              'div',
              {
                style: {
                  position: 'relative',
                  width: '100%',
                  height: 820,
                  flexShrink: 0,
                },
              },
              React.createElement(PolaroidBack, {
                width: 240,
                height: 300,
                rotate: -26,
                style: { position: 'absolute', left: 8, top: 70, zIndex: 1 },
              }),
              React.createElement(PolaroidBack, {
                width: 200,
                height: 250,
                rotate: 24,
                style: { position: 'absolute', right: 12, top: 36, zIndex: 1 },
              }),
              shots[0]
                ? React.createElement(PolaroidShot, {
                    src: shots[0],
                    width: 400,
                    height: 500,
                    rotate: -10,
                    tape: false,
                    style: { position: 'absolute', left: 28, top: 90, zIndex: 2 },
                  })
                : null,
              shots[1]
                ? React.createElement(PolaroidShot, {
                    src: shots[1],
                    width: 460,
                    height: 580,
                    rotate: 3,
                    tape: true,
                    style: { position: 'absolute', left: 214, top: 28, zIndex: 4 },
                  })
                : null,
              shots[2]
                ? React.createElement(PolaroidShot, {
                    src: shots[2],
                    width: 340,
                    height: 430,
                    rotate: 12,
                    tape: false,
                    style: { position: 'absolute', right: 44, top: 280, zIndex: 3 },
                  })
                : null,
              shots[3]
                ? React.createElement(PolaroidShot, {
                    src: shots[3],
                    width: 340,
                    height: 420,
                    rotate: -7,
                    tape: false,
                    style: { position: 'absolute', left: 96, top: 430, zIndex: 5 },
                  })
                : null,
              React.createElement(PolaroidBack, {
                width: 170,
                height: 210,
                rotate: 16,
                style: { position: 'absolute', left: 430, top: 640, zIndex: 2 },
              }),
              React.createElement(PolaroidBack, {
                width: 250,
                height: 310,
                rotate: 21,
                style: { position: 'absolute', left: 430, top: 40, zIndex: 7 },
              }),
              React.createElement(PolaroidBack, {
                width: 230,
                height: 280,
                rotate: -18,
                style: { position: 'absolute', left: 40, top: 470, zIndex: 8 },
              })
            )
          ),
          React.createElement(
            'div',
            {
              style: {
                flexShrink: 0,
                textAlign: 'center',
                padding: '8px 8px 4px',
                zIndex: 6,
                position: 'relative',
              },
            },
            partyAssetUris.sunSpiral
              ? React.createElement('img', {
                  src: partyAssetUris.sunSpiral,
                  alt: '',
                  style: { width: 88, height: 'auto', marginBottom: 4 },
                })
              : null,
            React.createElement(
              'h1',
              {
                className: 'funtastic-fill',
                style: {
                  fontSize: remaining >= 10 ? 72 : 82,
                  lineHeight: remaining >= 10 ? '80px' : '90px',
                  margin: 0,
                  marginBottom: 6,
                  whiteSpace: 'normal',
                  overflowWrap: 'break-word',
                },
              },
              headline
            ),
            React.createElement(
              'p',
              {
                className: 'questrial',
                style: {
                  color: partyColors.ink,
                  fontSize: 52,
                  lineHeight: '58px',
                  letterSpacing: '0.5px',
                  marginBottom: 18,
                },
              },
              "t'attendent sur l'app"
            ),
            React.createElement(
              'div',
              {
                className: 'funtastic-fill',
                style: { fontSize: 92, lineHeight: '98px', marginBottom: 8 },
              },
              'LatinGo'
            ),
            React.createElement(
              'div',
              {
                className: 'questrial',
                style: { color: partyColors.ink, fontSize: 44, letterSpacing: '2px' },
              },
              '— Lien en bio —'
            )
          )
        )
      )
    )
  );
}
