import React from 'react';
import { BaseLayout } from '../../components/layouts/BaseLayout';
import { partyAssetUris } from '../../components/party/assets';
import { partyColors } from '../../tokens/party';
import { DIMENSIONS } from '../../types';
import { FACEBOOK_COVER_COPY, type FacebookCoverVariant } from './copy';

const FUNTASTIC = "'Funtastic', 'Fredoka', sans-serif";
const CREAM = '#FFF6E8';
const { width: CANVAS_W, height: CANVAS_H } = DIMENSIONS['facebook-cover'];

/**
 * Phone Page cover, measured on the adjust screen: frame is ~59:36, and the
 * profile circle is centered on the bottom edge (about 41% of the width).
 * Only the top half of that circle covers the artwork. A wider file gets
 * scaled up and cropped, which is what sliced the headline.
 * Avatar artwork is locked: Punch salmon + black couple doodle (not the pin).
 * Type stays in the clear band above the circle.
 */
const AVATAR_DIAMETER = Math.round(CANVAS_W * (195 / 472));
const AVATAR_TOP = CANVAS_H - Math.round(AVATAR_DIAMETER / 2);
const AVATAR_COUPLE_W = Math.round(AVATAR_DIAMETER * 0.54);
const WING_PAD = 72;
const TYPE_TOP = 148;
/** Phone adjust view center-crops about 4% off each side. Keep type and doodles inside that. */
const CONTENT_SCALE = 0.9;

export interface FacebookCoverProps {
  variant: FacebookCoverVariant;
  showOverlay?: boolean;
}

function FacebookChromeOverlay() {
  const coupleUri = partyAssetUris.coupleWhite;
  const left = Math.round((CANVAS_W - AVATAR_DIAMETER) / 2);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 20 }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '52px',
          background: 'rgba(11,11,11,0.22)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: `${left}px`,
          top: `${AVATAR_TOP}px`,
          width: `${AVATAR_DIAMETER}px`,
          height: `${AVATAR_DIAMETER}px`,
          borderRadius: '50%',
          background: partyColors.punch,
          border: '8px solid #FFFFFF',
          boxShadow: '0 10px 28px rgba(11,11,11,0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {coupleUri ? (
          <img
            src={coupleUri}
            alt=""
            style={{
              width: `${AVATAR_COUPLE_W}px`,
              height: 'auto',
              filter: 'brightness(0)',
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function TypeWings({
  headlineColor,
  sublineColor,
  headline,
  subline,
  stackLeft = false,
}: {
  headlineColor: string;
  sublineColor: string;
  headline: string;
  subline: string;
  stackLeft?: boolean;
}) {
  return (
    <>
      <h1
        style={{
          position: 'absolute',
          top: `${TYPE_TOP}px`,
          left: `${WING_PAD}px`,
          zIndex: 5,
          fontFamily: FUNTASTIC,
          fontWeight: 400,
          color: headlineColor,
          fontSize: '72px',
          lineHeight: '80px',
          letterSpacing: '0.3px',
          maxWidth: stackLeft ? `${CANVAS_W - WING_PAD * 2}px` : '760px',
        }}
      >
        {headline}
      </h1>
      <p
        className="questrial"
        style={{
          position: 'absolute',
          ...(stackLeft
            ? {
                top: `${TYPE_TOP + 88}px`,
                left: `${WING_PAD}px`,
                textAlign: 'left' as const,
                maxWidth: `${CANVAS_W - WING_PAD * 2}px`,
                whiteSpace: 'nowrap' as const,
              }
            : {
                top: `${TYPE_TOP + 18}px`,
                right: `${WING_PAD}px`,
                textAlign: 'right' as const,
                maxWidth: '560px',
              }),
          zIndex: 5,
          color: sublineColor,
          fontSize: '34px',
          lineHeight: '42px',
          letterSpacing: '1.2px',
        }}
      >
        {subline}
      </p>
    </>
  );
}

function Doodle({
  src,
  style,
  invert = false,
}: {
  src: string;
  style: React.CSSProperties;
  invert?: boolean;
}) {
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        zIndex: 3,
        filter: invert ? 'brightness(0) invert(1)' : undefined,
        ...style,
      }}
    />
  );
}

function DoodleRing({ variant }: { variant: FacebookCoverVariant }) {
  if (variant === 'ink') {
    return (
      <>
        <Doodle
          src={partyAssetUris.stars}
          invert
          style={{
            top: '36px',
            right: '48px',
            width: '120px',
            opacity: 0.32,
            transform: 'rotate(14deg)',
          }}
        />
        <Doodle
          src={partyAssetUris.stars}
          invert
          style={{
            top: `${AVATAR_TOP - 40}px`,
            left: '36px',
            width: '110px',
            opacity: 0.28,
            transform: 'rotate(-12deg)',
          }}
        />
        <Doodle
          src={partyAssetUris.notes}
          style={{
            bottom: '48px',
            left: '40px',
            width: '150px',
            transform: 'rotate(-8deg)',
            opacity: 0.96,
          }}
        />
        <Doodle
          src={partyAssetUris.drum}
          style={{
            bottom: '28px',
            right: '36px',
            width: '180px',
            transform: 'rotate(7deg)',
            opacity: 0.96,
          }}
        />
      </>
    );
  }

  const starInvert = variant === 'salmon';
  const notesOnSalmon = variant === 'salmon';

  return (
    <>
      <Doodle
        src={partyAssetUris.stars}
        invert={starInvert}
        style={{
          top: '36px',
          right: '48px',
          width: '128px',
          opacity: variant === 'cream' ? 0.22 : 0.38,
          transform: 'rotate(14deg)',
        }}
      />
      <Doodle
        src={partyAssetUris.stars}
        invert={starInvert}
        style={{
          top: `${AVATAR_TOP - 20}px`,
          left: '40px',
          width: '120px',
          opacity: variant === 'cream' ? 0.22 : 0.38,
          transform: 'rotate(-12deg)',
        }}
      />
      <Doodle
        src={partyAssetUris.notes}
        invert={notesOnSalmon}
        style={{
          bottom: '56px',
          left: '36px',
          width: '150px',
          transform: 'rotate(-10deg)',
          opacity: 0.95,
        }}
      />
      <Doodle
        src={partyAssetUris.sunYellow}
        style={{
          top: '300px',
          right: '48px',
          width: '150px',
          transform: 'rotate(11deg)',
          opacity: 0.96,
        }}
      />
      <Doodle
        src={partyAssetUris.heartSalsa}
        style={{
          bottom: '40px',
          left: '210px',
          width: '110px',
          transform: 'rotate(-16deg)',
          opacity: variant === 'salmon' ? 0.55 : 0.95,
        }}
      />
      <Doodle
        src={partyAssetUris.heartBachata}
        style={{
          bottom: '36px',
          right: '36px',
          width: '110px',
          transform: 'rotate(12deg)',
          opacity: 0.95,
        }}
      />
    </>
  );
}

const CANVAS_FILL: Record<FacebookCoverVariant, string> = {
  cream: CREAM,
  ink: partyColors.ink,
  salmon: partyColors.punch,
};

const TYPE_COLORS: Record<FacebookCoverVariant, { headline: string; subline: string }> = {
  cream: { headline: partyColors.hot, subline: partyColors.ink },
  ink: { headline: CREAM, subline: partyColors.butter },
  salmon: { headline: CREAM, subline: '#FFFDF5' },
};

export function FacebookCover({ variant, showOverlay = false }: FacebookCoverProps) {
  const type = TYPE_COLORS[variant];

  return (
    <BaseLayout format="facebook-cover" theme="party" showWatermark={false}>
      <div
        style={{
          position: 'relative',
          width: `${CANVAS_W}px`,
          height: `${CANVAS_H}px`,
          overflow: 'hidden',
          background: CANVAS_FILL[variant],
        }}
      >
        {variant === 'cream' ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                'radial-gradient(ellipse 68% 76% at 50% 50%, rgba(255,246,173,0.42) 0%, rgba(252,95,104,0.08) 58%, transparent 85%)',
            }}
          />
        ) : null}
        {variant === 'salmon' ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: `linear-gradient(135deg, ${partyColors.punch} 0%, #FD7A82 55%, ${partyColors.hot} 100%)`,
            }}
          />
        ) : null}
        {variant === 'ink' ? (
          <>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'radial-gradient(ellipse 62% 70% at 50% 78%, rgba(252,95,104,0.38) 0%, rgba(255,62,52,0.14) 42%, transparent 72%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'radial-gradient(ellipse 90% 90% at 50% 50%, transparent 42%, rgba(11,11,11,0.55) 100%)',
              }}
            />
          </>
        ) : null}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${CONTENT_SCALE})`,
            transformOrigin: 'center center',
          }}
        >
          <DoodleRing variant={variant} />
          <TypeWings
            headlineColor={type.headline}
            sublineColor={type.subline}
            headline={FACEBOOK_COVER_COPY.headline}
            subline={
              variant === 'ink' ? FACEBOOK_COVER_COPY.inkSubline : FACEBOOK_COVER_COPY.subline
            }
            stackLeft={variant === 'ink'}
          />
        </div>
        {showOverlay ? <FacebookChromeOverlay /> : null}
      </div>
    </BaseLayout>
  );
}