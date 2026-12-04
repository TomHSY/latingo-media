import React from 'react';
import { partyColors } from '../../tokens/party';
import { coverHeadlineSize, PolaroidShot, Sticker, ThursdayNight, wrapHeadline } from './stage';

export interface ThursdayCoverProps {
  headline: string;
  proofLine?: string;
  accentSlug?: string;
  subheadline?: string;
  imageUrls?: string[];
  kicker?: string;
  showSubhead?: boolean;
  /** Dance/area: apex up. Autres danses: same triangle, apex down. */
  invertTriangle?: boolean;
  sticker?: 'sunYellow' | 'stars' | 'coupleDoodle';
}

function ThursdayCover({
  headline,
  imageUrls = [],
  invertTriangle = false,
  sticker = 'sunYellow',
}: ThursdayCoverProps) {
  const type = coverHeadlineSize(headline);
  const shots = [imageUrls[0] ?? null, imageUrls[1] ?? imageUrls[0] ?? null, imageUrls[2] ?? imageUrls[0] ?? null];

  return React.createElement(
    ThursdayNight,
    { backdropUrl: shots[0], tone: 'light', gradient: 'top' },
    React.createElement(Sticker, {
      name: sticker,
      size: sticker === 'coupleDoodle' ? 196 : sticker === 'stars' ? 120 : 148,
      top: 16,
      right: 8,
      rotate: sticker === 'coupleDoodle' ? 8 : 10,
    }),
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          zIndex: 4,
          padding: '52px 200px 36px 40px',
        },
      },
      React.createElement(
        'h1',
        {
          style: {
            ...wrapHeadline(partyColors.hot, type.fontSize, type.lineHeight),
            textAlign: 'left',
            textShadow: '0 2px 12px rgba(0,0,0,0.45)',
          },
        },
        headline
      )
    ),
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          flex: 1,
          margin: '0 52px 80px',
          overflow: 'visible',
        },
      },
      React.createElement(PolaroidShot, {
        src: shots[0],
        width: 440,
        height: 500,
        rotate: 0,
        tape: true,
        style: invertTriangle
          ? {
              position: 'absolute',
              left: '50%',
              bottom: 44,
              transform: 'translateX(-50%) rotate(2deg)',
              zIndex: 3,
            }
          : {
              position: 'absolute',
              left: '50%',
              top: 8,
              transform: 'translateX(-50%) rotate(-2deg)',
              zIndex: 3,
            },
      }),
      React.createElement(PolaroidShot, {
        src: shots[1],
        width: 390,
        height: 440,
        rotate: -6,
        style: invertTriangle
          ? { position: 'absolute', left: 20, top: 8, zIndex: 2 }
          : { position: 'absolute', left: 20, bottom: 44, zIndex: 2 },
      }),
      React.createElement(PolaroidShot, {
        src: shots[2],
        width: 390,
        height: 430,
        rotate: 6,
        tape: true,
        style: invertTriangle
          ? { position: 'absolute', right: 12, top: 12, zIndex: 2 }
          : { position: 'absolute', right: 12, bottom: 48, zIndex: 2 },
      })
    )
  );
}

export function CoverA2Magazine(props: ThursdayCoverProps) {
  return React.createElement(ThursdayCover, { ...props, sticker: props.sticker ?? 'coupleDoodle' });
}

export function CoverA2RegionFocus(props: ThursdayCoverProps) {
  return React.createElement(ThursdayCover, props);
}

/** Autres danses — same 3-polaroid triangle as dance/area, flipped (apex down). */
export function CoverAutresDanses(props: ThursdayCoverProps) {
  return React.createElement(ThursdayCover, {
    ...props,
    headline: props.headline || 'Et si tu sortais des sentiers battus ?',
    invertTriangle: true,
    sticker: 'stars',
  });
}

export interface LensCoverProps {
  headline: string;
  subheadline?: string;
  accentSlug?: string;
}

export function LensCoverSlide({ headline, accentSlug }: LensCoverProps) {
  return React.createElement(CoverA2Magazine, {
    headline,
    accentSlug,
  });
}
