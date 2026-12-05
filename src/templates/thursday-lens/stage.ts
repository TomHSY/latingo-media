import React from 'react';
import { CarouselSlideLayout } from '../../components/layouts/CarouselSlideLayout';
import { partyAssetUris } from '../../components/party/assets';
import { WashiTape } from '../../components/party/decor';
import { partyColors } from '../../tokens/party';
import { cacheBustUrl } from '../../utils/urls';

const FUNTASTIC = "'Funtastic', 'Fredoka', sans-serif";

export function funtastic(color: string, fontSize: number, lineHeight: string): React.CSSProperties {
  return {
    fontFamily: FUNTASTIC,
    fontWeight: 400,
    color,
    fontSize,
    lineHeight,
  };
}

export const THURSDAY_CREAM = '#FFF6E8';

export function coverHeadlineSize(text: string): { fontSize: number; lineHeight: string } {
  const len = text.length;
  if (len > 50) return { fontSize: 66, lineHeight: '74px' };
  if (len > 32) return { fontSize: 76, lineHeight: '84px' };
  if (len > 22) return { fontSize: 84, lineHeight: '92px' };
  return { fontSize: 94, lineHeight: '102px' };
}

export function wrapHeadline(color: string, fontSize: number, lineHeight: string): React.CSSProperties {
  return {
    ...funtastic(color, fontSize, lineHeight),
    width: '100%',
    maxWidth: '100%',
    textAlign: 'center',
    whiteSpace: 'normal',
    overflowWrap: 'break-word',
    wordBreak: 'normal',
  };
}

function EmberWash() {
  return React.createElement('div', {
    style: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background: `
          radial-gradient(ellipse 95% 58% at 50% 118%, rgba(255,62,52,0.62) 0%, transparent 68%),
          radial-gradient(ellipse 52% 44% at 6% 82%, rgba(255,110,28,0.48) 0%, transparent 64%),
          radial-gradient(ellipse 56% 46% at 96% 78%, rgba(252,95,104,0.5) 0%, transparent 64%),
          radial-gradient(ellipse 80% 32% at 50% -8%, rgba(70,0,0,0.55) 0%, transparent 58%)
        `,
    },
  });
}

/** Scrapbook canvas — light cream or dark ink, optional vertical gradient. */
export function ThursdayNight({
  backdropUrl,
  tone = 'light',
  gradient = 'none',
  atmosphere = 'none',
  children,
}: {
  backdropUrl?: string | null;
  tone?: 'light' | 'dark';
  gradient?: 'none' | 'top' | 'bottom';
  atmosphere?: 'none' | 'ember';
  /** Optional in the type so React.createElement(ThursdayNight, props, ...children) typechecks under React 19. */
  children?: React.ReactNode;
}) {
  const backdrop = backdropUrl ? cacheBustUrl(backdropUrl) : null;
  const isDark = tone === 'dark';
  const isEmber = atmosphere === 'ember';

  return React.createElement(
    CarouselSlideLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(
      'div',
      {
        style: {
          position: 'absolute',
          inset: 0,
          background: isDark ? partyColors.ink : THURSDAY_CREAM,
        },
      },
      backdrop
        ? React.createElement('img', {
            src: backdrop,
            alt: '',
            style: {
              position: 'absolute',
              inset: -24,
              width: 'calc(100% + 48px)',
              height: 'calc(100% + 48px)',
              objectFit: 'cover',
              filter: isEmber
                ? 'blur(28px) brightness(0.32) saturate(1.85) sepia(0.45) hue-rotate(-18deg)'
                : isDark
                  ? 'blur(32px) brightness(0.45) saturate(1.15)'
                  : 'blur(28px) saturate(1.1)',
              opacity: isDark ? 0.9 : 0.28,
            },
          })
        : null,
      React.createElement('div', {
        style: {
          position: 'absolute',
          inset: 0,
          background: isEmber
            ? 'rgba(42, 4, 0, 0.58)'
            : isDark
              ? 'rgba(11,11,11,0.55)'
              : 'rgba(255, 246, 232, 0.82)',
        },
      }),
      isEmber ? React.createElement(EmberWash) : null,
      gradient === 'top'
        ? React.createElement('div', {
            style: {
              position: 'absolute',
              inset: 0,
              background: isDark
                ? 'linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.35) 38%, transparent 58%)'
                : 'linear-gradient(180deg, rgba(12,6,4,0.88) 0%, rgba(18,10,8,0.62) 26%, rgba(18,10,8,0.18) 48%, transparent 64%)',
            },
          })
        : null,
      gradient === 'bottom'
        ? React.createElement('div', {
            style: {
              position: 'absolute',
              inset: 0,
              background: isDark
                ? 'linear-gradient(180deg, transparent 38%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.88) 100%)'
                : 'linear-gradient(180deg, transparent 36%, rgba(18,10,8,0.42) 58%, rgba(10,4,2,0.9) 100%)',
            },
          })
        : null,
      React.createElement(
        'div',
        {
          style: {
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 2,
          },
        },
        children
      )
    )
  );
}

export function PolaroidShot({
  src,
  width,
  height,
  rotate = 0,
  caption,
  tape = true,
  style,
  cornerOverlay,
}: {
  src: string | null;
  width: number;
  height: number;
  rotate?: number;
  caption?: string;
  tape?: boolean;
  style?: React.CSSProperties;
  cornerOverlay?: React.ReactNode;
}) {
  const img = src ? cacheBustUrl(src) : null;
  return React.createElement(
    'div',
    {
      style: {
        position: 'relative',
        width,
        transform: `rotate(${rotate}deg)`,
        flexShrink: 0,
        ...style,
      },
    },
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          filter: 'drop-shadow(0 18px 28px rgba(0,0,0,0.55))',
        },
      },
      tape ? React.createElement(WashiTape) : null,
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          background: '#FFFEF8',
          padding: caption ? '14px 14px 52px' : '14px 14px 22px',
        },
      },
      img
        ? React.createElement('img', {
            src: img,
            alt: '',
            style: {
              width: '100%',
              height,
              objectFit: 'cover',
              objectPosition: 'center',
              display: 'block',
              background: partyColors.ink,
            },
          })
        : React.createElement('div', {
            style: { width: '100%', height, background: partyColors.surface },
          }),
      caption
        ? React.createElement(
            'div',
            {
              className: 'questrial',
              style: {
                position: 'absolute',
                left: 14,
                right: 14,
                bottom: 12,
                color: partyColors.ink,
                fontSize: 22,
                textAlign: 'center',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
              },
            },
            caption
          )
        : null
    )
    ),
    cornerOverlay ?? null
  );
}

export function PolaroidBack({
  width,
  height,
  rotate = 0,
  style,
}: {
  width: number;
  height: number;
  rotate?: number;
  style?: React.CSSProperties;
}) {
  return React.createElement(
    'div',
    {
      style: {
        position: 'relative',
        width,
        height: height + 36,
        transform: `rotate(${rotate}deg)`,
        filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.28))',
        flexShrink: 0,
        ...style,
      },
    },
    React.createElement('div', {
      style: {
        width: '100%',
        height: '100%',
        background: `
          repeating-linear-gradient(
            135deg,
            #E9D8C2 0px,
            #E9D8C2 14px,
            #F4E6D4 14px,
            #F4E6D4 28px
          )
        `,
        border: '14px solid #FFFEF8',
        boxSizing: 'border-box',
      },
    })
  );
}

export function PolaroidPile({
  images,
  width,
  height,
  baseRotate = 0,
}: {
  images: Array<string | null | undefined>;
  width: number;
  height: number;
  baseRotate?: number;
}) {
  const unique = images.filter((url): url is string => Boolean(url));
  const pile = unique.length >= 3
    ? unique.slice(0, 4)
    : [0, 1, 2].map((i) => unique[i % Math.max(unique.length, 1)] ?? null);

  return React.createElement(
    'div',
    {
      style: {
        position: 'relative',
        width: width + 48,
        height: height + 88,
        flexShrink: 0,
      },
    },
    ...pile.map((src, i) =>
      React.createElement(PolaroidShot, {
        key: `${src ?? 'x'}-${i}`,
        src,
        width: width - i * 10,
        height: height - i * 8,
        rotate: baseRotate + (i - 1) * 8,
        tape: i === pile.length - 1,
        style: {
          position: 'absolute',
          left: i * 14,
          top: (pile.length - 1 - i) * 16,
          zIndex: i,
        },
      })
    )
  );
}

type StickerName =
  | 'sunYellow'
  | 'sunRed'
  | 'pepper'
  | 'heartSalsa'
  | 'heartBachata'
  | 'notes'
  | 'stars'
  | 'drum'
  | 'coupleDoodle';

/** Scrapbook flag sticker — France (vertical) or Spain (horizontal). */
export function FlagSticker({
  country,
  size = 168,
  top,
  left,
  right,
  bottom,
  rotate = 0,
}: {
  country: 'fr' | 'es';
  size?: number;
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
  rotate?: number;
}) {
  const height = Math.round(size * 0.68);
  const stripes =
    country === 'fr'
      ? React.createElement(
          'div',
          { style: { display: 'flex', width: '100%', height: '100%' } },
          ...['#0055A4', '#FFFFFF', '#EF4135'].map((color) =>
            React.createElement('div', { key: color, style: { flex: 1, background: color } })
          )
        )
      : React.createElement(
          'div',
          { style: { display: 'flex', flexDirection: 'column', width: '100%', height: '100%' } },
          React.createElement('div', { style: { flex: 1, background: '#C60B1E' } }),
          React.createElement('div', { style: { flex: 2, background: '#FFC400' } }),
          React.createElement('div', { style: { flex: 1, background: '#C60B1E' } })
        );

  return React.createElement(
    'div',
    {
      style: {
        position: 'absolute',
        top,
        left,
        right,
        bottom,
        width: size,
        height,
        transform: `rotate(${rotate}deg)`,
        zIndex: 5,
        pointerEvents: 'none',
        background: '#FFFEF8',
        padding: 8,
        boxSizing: 'border-box',
        filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.38))',
      },
    },
    stripes
  );
}

export function Sticker({
  name,
  size,
  top,
  left,
  right,
  bottom,
  rotate = 0,
  opacity = 1,
}: {
  name: StickerName;
  size: number;
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
  rotate?: number;
  opacity?: number;
}) {
  const src = partyAssetUris[name];
  if (!src) return null;
  return React.createElement('img', {
    src,
    alt: '',
    style: {
      position: 'absolute',
      top,
      left,
      right,
      bottom,
      width: size,
      height: 'auto',
      objectFit: 'contain',
      transform: `rotate(${rotate}deg)`,
      opacity,
      zIndex: 5,
      pointerEvents: 'none',
      filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))',
    },
  });
}