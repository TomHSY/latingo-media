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
 * Facebook App Page on mobile: a large circular profile sits in the middle.
 * Avatar is locked: Punch salmon + black couple doodle (not the pin).
 * Type and doodles live in the wings — never in the hole, never a second couple/pin.
 */
const AVATAR_DIAMETER = 500;
const AVATAR_TOP = 168;
const AVATAR_COUPLE_W = Math.round(AVATAR_DIAMETER * 0.54);
const WING_PAD = 36;
const TYPE_TOP = 54;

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
          fontSize: stackLeft ? '64px' : '72px',
          lineHeight: stackLeft ? '68px' : '76px',
          letterSpacing: '0.3px',
          maxWidth: stackLeft ? '500px' : '520px',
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
                top: `${TYPE_TOP + 76}px`,
                left: `${WING_PAD}px`,
                textAlign: 'left' as const,
                maxWidth: '620px',
                whiteSpace: 'nowrap' as const,
              }
            : {
                top: `${TYPE_TOP + 10}px`,
                right: `${WING_PAD}px`,
                textAlign: 'right' as const,
                maxWidth: '440px',
              }),
          zIndex: 5,
          color: sublineColor,
          fontSize: stackLeft ? '36px' : '32px',
          lineHeight: stackLeft ? '42px' : '40px',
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
            top: '6px',
            left: '10px',
            width: '130px',
            opacity: 0.32,
            transform: 'rotate(-12deg)',
          }}
        />
        <Doodle
          src={partyAssetUris.stars}
          invert
          style={{
            bottom: '10px',
            right: '12px',
            width: '136px',
            opacity: 0.32,
            transform: 'rotate(14deg)',
          }}
        />
        <Doodle
          src={partyAssetUris.notes}
          style={{
            bottom: '36px',
            left: '24px',
            width: '176px',
            transform: 'rotate(-8deg)',
            opacity: 0.96,
          }}
        />
        <Doodle
          src={partyAssetUris.drum}
          style={{
            top: '210px',
            right: '12px',
            width: '220px',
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
          top: '8px',
          left: '14px',
          width: '148px',
          opacity: variant === 'cream' ? 0.22 : 0.38,
          transform: 'rotate(-12deg)',
        }}
      />
      <Doodle
        src={partyAssetUris.stars}
        invert={starInvert}
        style={{
          bottom: '12px',
          right: '18px',
          width: '152px',
          opacity: variant === 'cream' ? 0.22 : 0.38,
          transform: 'rotate(14deg)',
        }}
      />
      <Doodle
        src={partyAssetUris.notes}
        invert={notesOnSalmon}
        style={{
          top: '188px',
          left: '20px',
          width: '168px',
          transform: 'rotate(-10deg)',
          opacity: 0.95,
        }}
      />
      <Doodle
        src={partyAssetUris.sunYellow}
        style={{
          top: '176px',
          right: '16px',
          width: '176px',
          transform: 'rotate(11deg)',
          opacity: 0.96,
        }}
      />
      <Doodle
        src={partyAssetUris.heartSalsa}
        style={{
          bottom: '28px',
          left: '28px',
          width: '128px',
          transform: 'rotate(-16deg)',
          opacity: variant === 'salmon' ? 0.55 : 0.95,
        }}
      />
      <Doodle
        src={partyAssetUris.heartBachata}
        style={{
          bottom: '32px',
          right: '24px',
          width: '124px',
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
                  'radial-gradient(ellipse 54% 72% at 50% 56%, rgba(252,95,104,0.34) 0%, rgba(255,62,52,0.12) 38%, transparent 70%)',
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
        {showOverlay ? <FacebookChromeOverlay /> : null}
      </div>
    </BaseLayout>
  );
}