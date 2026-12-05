import React from 'react';
import { partyTypography } from '../../tokens/party';
import { partyAssetUris } from './assets';

/** In-app Officiel pill (Tailwind blue-600). */
export const OFFICIAL_BLUE = '#2563EB';
export const OFFICIAL_CREAM = '#FFFEF8';

export type OfficialSealLook =
  | 'pill'
  | 'sticker'
  | 'sticker-couple'
  | 'paper'
  | 'round'
  | 'wax'
  | 'wax-1'
  | 'wax-2'
  | 'wax-3'
  | 'wax-4'
  | 'tab';

export const OFFICIAL_SEAL_LOOKS: OfficialSealLook[] = [
  'pill',
  'sticker',
  'sticker-couple',
  'paper',
  'round',
  'wax',
  'wax-1',
  'wax-2',
  'wax-3',
  'wax-4',
  'tab',
];

export const WAX_PNG_LOOKS: OfficialSealLook[] = ['wax-1', 'wax-2', 'wax-3', 'wax-4'];

/** Chosen production stamp — ChatGPT sheet crop 2 (top-right). */
export const PRODUCTION_OFFICIAL_SEAL: OfficialSealLook = 'wax-2';

export function officialSealForEvent(
  event: { is_official?: boolean; status?: string },
  override?: OfficialSealLook
): OfficialSealLook | undefined {
  if (override) return override;
  if (event.is_official === true && event.status !== 'cancelled') {
    return PRODUCTION_OFFICIAL_SEAL;
  }
  return undefined;
}

const WAX_PNG_URI: Record<'wax-1' | 'wax-2' | 'wax-3' | 'wax-4', keyof typeof partyAssetUris> = {
  'wax-1': 'sealWax1',
  'wax-2': 'sealWax2',
  'wax-3': 'sealWax3',
  'wax-4': 'sealWax4',
};

export type OfficialSealSize = 'story' | 'carousel' | 'thursday';

export function isOfficialSealCorner(look: OfficialSealLook): boolean {
  return look !== 'pill';
}

const SIZE_SCALE: Record<OfficialSealSize, number> = {
  story: 1,
  carousel: 0.88,
  thursday: 0.92,
};

function scaled(base: number, size: OfficialSealSize): number {
  return Math.round(base * SIZE_SCALE[size]);
}

/** Scalloped blob — wax-seal silhouette, not a perfect circle. */
function waxBlobPath(cx: number, cy: number, r: number, lobes: number, amp: number): string {
  const steps = lobes * 8;
  const parts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const rr = r + amp * Math.sin(t * lobes);
    const x = (cx + rr * Math.cos(t)).toFixed(1);
    const y = (cy + rr * Math.sin(t)).toFixed(1);
    parts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
  }
  return `${parts.join(' ')} Z`;
}

function shellStyle(darkCanvas: boolean | undefined): React.CSSProperties {
  if (!darkCanvas) return {};
  return {
    filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.55))',
    boxShadow: `0 0 0 2px ${OFFICIAL_CREAM}`,
    borderRadius: 999,
  };
}

export interface OfficialSealProps {
  look: OfficialSealLook;
  size?: OfficialSealSize;
  /** Soirée spicy — cream ring + stronger shadow on ember canvas. */
  darkCanvas?: boolean;
}

export function OfficialSeal({ look, size = 'story', darkCanvas }: OfficialSealProps) {
  const shell = shellStyle(darkCanvas);

  if (look === 'wax-1' || look === 'wax-2' || look === 'wax-3' || look === 'wax-4') {
    const src = partyAssetUris[WAX_PNG_URI[look]];
    const d = scaled(188, size);
    if (!src) return null;
    return React.createElement('img', {
      src,
      alt: 'Officiel',
      style: {
        width: d,
        height: 'auto',
        display: 'block',
        transform: 'rotate(11deg)',
        filter: darkCanvas
          ? 'drop-shadow(0 6px 14px rgba(0,0,0,0.65))'
          : 'drop-shadow(0 8px 14px rgba(11,11,11,0.4))',
      },
    });
  }

  if (look === 'pill') {
    return React.createElement(
      'div',
      {
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: OFFICIAL_BLUE,
          color: OFFICIAL_CREAM,
          fontFamily: "'Funtastic', 'Fredoka', sans-serif",
          fontWeight: 400,
          fontSize: scaled(34, size),
          lineHeight: `${scaled(38, size)}px`,
          padding: `${scaled(10, size)}px ${scaled(28, size)}px`,
          borderRadius: 999,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          transform: 'rotate(-1.2deg)',
          ...shell,
        },
      },
      'Officiel'
    );
  }

  if (look === 'tab') {
    return React.createElement(
      'div',
      {
        style: {
          backgroundColor: OFFICIAL_BLUE,
          color: OFFICIAL_CREAM,
          fontFamily: "'Funtastic', 'Fredoka', sans-serif",
          fontWeight: 400,
          fontSize: scaled(26, size),
          lineHeight: `${scaled(28, size)}px`,
          padding: `${scaled(8, size)}px ${scaled(14, size)}px ${scaled(8, size)}px ${scaled(10, size)}px`,
          borderTopLeftRadius: 4,
          borderBottomLeftRadius: 4,
          borderTopRightRadius: scaled(12, size),
          borderBottomRightRadius: scaled(12, size),
          textTransform: 'uppercase',
          ...shell,
        },
      },
      'Officiel'
    );
  }

  if (look === 'round') {
    const d = scaled(118, size);
    const coupleW = scaled(52, size);
    const white = partyAssetUris.coupleWhite;
    return React.createElement(
      'div',
      {
        style: {
          width: d,
          height: d,
          borderRadius: '50%',
          backgroundColor: OFFICIAL_BLUE,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: scaled(2, size),
          padding: scaled(8, size),
          boxSizing: 'border-box',
          ...shell,
        },
      },
      white
        ? React.createElement('img', {
            src: white,
            alt: '',
            style: { width: coupleW, height: 'auto', objectFit: 'contain' },
          })
        : null,
      React.createElement(
        'span',
        {
          style: {
            fontFamily: "'Funtastic', 'Fredoka', sans-serif",
            fontWeight: 400,
            fontSize: scaled(22, size),
            lineHeight: `${scaled(24, size)}px`,
            color: OFFICIAL_CREAM,
            textTransform: 'uppercase',
            textAlign: 'center',
          },
        },
        'Officiel'
      )
    );
  }

  if (look === 'wax') {
    const d = scaled(148, size);
    const coupleW = scaled(48, size);
    const white = partyAssetUris.coupleWhite;
    const vb = 120;
    const rimId = `wax-rim-${size}-${darkCanvas ? 'd' : 'l'}`;
    const blob = waxBlobPath(60, 60, 52, 16, 5.2);
    const creamStroke = darkCanvas ? OFFICIAL_CREAM : 'none';
    return React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          width: d,
          height: d,
          transform: 'rotate(-6deg)',
          filter: darkCanvas
            ? 'drop-shadow(0 6px 14px rgba(0,0,0,0.55))'
            : 'drop-shadow(0 8px 12px rgba(11,11,11,0.28))',
        },
      },
      React.createElement(
        'svg',
        {
          width: d,
          height: d,
          viewBox: `0 0 ${vb} ${vb}`,
          style: { display: 'block' },
        },
        React.createElement('defs', {},
          React.createElement('radialGradient', { id: `${rimId}-fill`, cx: '42%', cy: '36%', r: '72%' },
            React.createElement('stop', { offset: '0%', stopColor: '#3B82F6' }),
            React.createElement('stop', { offset: '55%', stopColor: OFFICIAL_BLUE }),
            React.createElement('stop', { offset: '100%', stopColor: '#1D4ED8' })
          ),
          React.createElement('path', {
            id: rimId,
            d: 'M 60 60 m -34 0 a 34 34 0 1 1 68 0 a 34 34 0 1 1 -68 0',
            fill: 'none',
          })
        ),
        React.createElement('path', {
          d: blob,
          fill: `url(#${rimId}-fill)`,
          stroke: creamStroke,
          strokeWidth: darkCanvas ? 2.4 : 0,
        }),
        React.createElement('circle', {
          cx: 60,
          cy: 60,
          r: 27,
          fill: 'none',
          stroke: OFFICIAL_CREAM,
          strokeWidth: 1.6,
          opacity: 0.92,
        }),
        React.createElement(
          'text',
          {
            fill: OFFICIAL_CREAM,
            fontFamily: "'Funtastic', 'Fredoka', sans-serif",
            fontSize: 9.2,
            letterSpacing: 1.6,
          },
          React.createElement(
            'textPath',
            { href: `#${rimId}`, startOffset: '0%' },
            'OFFICIEL  ·  OFFICIEL  ·  '
          )
        )
      ),
      white
        ? React.createElement('img', {
            src: white,
            alt: '',
            style: {
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: coupleW,
              height: 'auto',
              objectFit: 'contain',
              transform: 'translate(-50%, -52%)',
              pointerEvents: 'none',
            },
          })
        : null
    );
  }

  if (look === 'paper') {
    const doodle = partyAssetUris.coupleDoodle;
    return React.createElement(
      'div',
      {
        style: {
          backgroundColor: OFFICIAL_CREAM,
          border: `${Math.max(2, scaled(3, size))}px solid ${OFFICIAL_BLUE}`,
          borderRadius: scaled(14, size),
          padding: `${scaled(10, size)}px ${scaled(14, size)}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: scaled(4, size),
          transform: 'rotate(-7deg)',
          ...shell,
        },
      },
      doodle
        ? React.createElement('img', {
            src: doodle,
            alt: '',
            style: { width: scaled(44, size), height: 'auto', objectFit: 'contain' },
          })
        : null,
      React.createElement(
        'span',
        {
          style: {
            fontFamily: "'Funtastic', 'Fredoka', sans-serif",
            fontWeight: 400,
            fontSize: scaled(28, size),
            lineHeight: `${scaled(30, size)}px`,
            color: OFFICIAL_BLUE,
            textTransform: 'uppercase',
          },
        },
        'Officiel'
      )
    );
  }

  if (look === 'sticker-couple') {
    const white = partyAssetUris.coupleWhite;
    return React.createElement(
      'div',
      {
        style: {
          backgroundColor: OFFICIAL_BLUE,
          borderRadius: scaled(16, size),
          padding: `${scaled(12, size)}px ${scaled(16, size)}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: scaled(4, size),
          transform: 'rotate(-8deg)',
          minWidth: scaled(120, size),
          ...shell,
        },
      },
      white
        ? React.createElement('img', {
            src: white,
            alt: '',
            style: { width: scaled(48, size), height: 'auto', objectFit: 'contain' },
          })
        : null,
      React.createElement(
        'span',
        {
          style: {
            fontFamily: "'Funtastic', 'Fredoka', sans-serif",
            fontWeight: 400,
            fontSize: scaled(30, size),
            lineHeight: `${scaled(32, size)}px`,
            color: OFFICIAL_CREAM,
            textTransform: 'uppercase',
          },
        },
        'Officiel'
      )
    );
  }

  return React.createElement(
    'div',
    {
      style: {
        backgroundColor: OFFICIAL_BLUE,
        borderRadius: scaled(16, size),
        padding: `${scaled(12, size)}px ${scaled(18, size)}px`,
        transform: 'rotate(-8deg)',
        textAlign: 'center',
        maxWidth: scaled(200, size),
        ...shell,
      },
    },
    React.createElement(
      'div',
      {
        style: {
          fontFamily: "'Funtastic', 'Fredoka', sans-serif",
          fontWeight: 400,
          fontSize: scaled(32, size),
          lineHeight: `${scaled(34, size)}px`,
          color: OFFICIAL_CREAM,
          textTransform: 'uppercase',
        },
      },
      'Officiel'
    ),
    React.createElement(
      'div',
      {
        className: 'questrial',
        style: {
          fontFamily: partyTypography.body,
          fontSize: scaled(18, size),
          lineHeight: `${scaled(22, size)}px`,
          color: OFFICIAL_CREAM,
          opacity: 0.95,
          marginTop: scaled(2, size),
        },
      },
      "par l'organisateur"
    )
  );
}

/** Mostly on the cream paper, nipping the flyer / polaroid top-right. */
const CORNER_OVERLAP: Record<OfficialSealSize, { top: number; right: number }> = {
  story: { top: -108, right: -34 },
  carousel: { top: -92, right: -28 },
  thursday: { top: -78, right: -36 },
};

export function OfficialSealCorner(props: OfficialSealProps) {
  const { size = 'story' } = props;
  const { top, right } = CORNER_OVERLAP[size];
  return React.createElement(
    'div',
    {
      style: {
        position: 'absolute',
        top,
        right,
        zIndex: 8,
        pointerEvents: 'none',
      },
    },
    React.createElement(OfficialSeal, props)
  );
}