import * as fs from 'fs';
import * as path from 'path';
import React from 'react';
import { BaseLayout } from '../../components/layouts/BaseLayout';
import { partyAssetUris } from '../../components/party/assets';
import { partyColors } from '../../tokens/party';
import { DIMENSIONS } from '../../types';
import { CLOSING_SLIDE_COPY, FEATURE_GRAPHIC_COPY, type StoreSlide } from './copy';

const FUNTASTIC = "'Funtastic', 'Fredoka', sans-serif";
const CREAM = '#FFF6E8';
const V2_BG = `linear-gradient(180deg, ${CREAM} 0%, #FFE8DC 34%, #FD9296 66%, ${partyColors.punch} 100%)`;
const V2_LOWER_GLOW =
  'radial-gradient(ellipse 80% 42% at 50% 94%, rgba(255,62,52,0.30) 0%, transparent 72%)';
const CORAL_TINT_FILTER =
  'brightness(0) saturate(100%) invert(42%) sepia(79%) saturate(2620%) hue-rotate(334deg) brightness(101%) contrast(98%)';

const LOCKUP_PATH = path.resolve(
  __dirname,
  '..',
  '..',
  '..',
  'landing',
  'public',
  'images',
  'brand',
  'lockup-full.png'
);
const LOCKUP_FULL_URI = fs.existsSync(LOCKUP_PATH)
  ? `data:image/png;base64,${fs.readFileSync(LOCKUP_PATH).toString('base64')}`
  : '';

export type StorePhoneFormat = 'store-apple' | 'store-play';

export interface StoreShotProps {
  slide: StoreSlide;
  format: StorePhoneFormat;
  /** Data URI for Playwright render, or URL path for preview server */
  screenshotSrc: string;
}

export function StoreShot({ slide, format, screenshotSrc }: StoreShotProps) {
  const { width, height } = DIMENSIONS[format];
  const scale = width / 1320;
  const px = (n: number) => Math.round(n * scale);

  const isLongHeadline = slide.headline.length > 20;
  const headlineSize = Math.round(width * (isLongHeadline ? 0.072 : 0.082));
  const headlineLineHeight = Math.round(headlineSize * 1.1);
  const sublineSize = px(52);

  // Larger Pack1 doodle cleanly placed in the upper corner, clear of the title
  const doodleSize = Math.round(width * (isLongHeadline ? 0.19 : 0.208));
  const isApple = format === 'store-apple';
  const doodleTop = isApple ? px(26) : px(12);
  const doodleSide = px(26);
  const doodleUri = partyAssetUris[slide.doodle];

  const topPad = isApple ? px(304) : px(230);
  const bottomPad = isApple ? px(92) : px(52);
  const headerGap = isApple ? px(40) : px(22);
  const sidePad = px(isLongHeadline ? 140 : 84);

  const phoneMaxWidth = Math.round(width * (isApple ? 0.78 : 0.74));
  const phoneRadius = Math.round(width * 0.036);
  const isWhiteAsset = slide.doodle === 'stars' || slide.doodle === 'coupleWhite';
  const doodleFilter = isWhiteAsset
    ? `${CORAL_TINT_FILTER} drop-shadow(0 8px 14px rgba(11,11,11,0.14))`
    : 'drop-shadow(0 8px 14px rgba(11,11,11,0.14))';

  return (
    <BaseLayout format={format} theme="party" showWatermark={false}>
      <div
        style={{
          position: 'relative',
          width: `${width}px`,
          height: `${height}px`,
          background: V2_BG,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: `${topPad}px`,
          paddingBottom: `${bottomPad}px`,
          overflow: 'hidden',
        }}
      >
        {/* Warm coral depth along the lower stage */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: V2_LOWER_GLOW,
          }}
        />

        {/* Pack1 doodle in top band, opposite side from previous frame */}
        {doodleUri ? (
          <img
            src={doodleUri}
            alt=""
            style={{
              position: 'absolute',
              top: `${doodleTop}px`,
              ...(slide.corner === 'right'
                ? { right: `${doodleSide}px` }
                : { left: `${doodleSide}px` }),
              width: `${doodleSize}px`,
              height: 'auto',
              objectFit: 'contain',
              transform: `rotate(${slide.rotate}deg)`,
              filter: doodleFilter,
              pointerEvents: 'none',
              zIndex: 3,
            }}
          />
        ) : null}

        {/* Headline + subline */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            paddingLeft: `${sidePad}px`,
            paddingRight: `${sidePad}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            marginBottom: `${headerGap}px`,
            flexShrink: 0,
          }}
        >
          <h1
            style={{
              fontFamily: FUNTASTIC,
              fontWeight: 400,
              color: partyColors.hot,
              fontSize: `${headlineSize}px`,
              lineHeight: `${headlineLineHeight}px`,
              textAlign: 'center',
              maxWidth: '100%',
              textWrap: 'balance',
            }}
          >
            {slide.headline}
          </h1>
          <p
            className="questrial"
            style={{
              color: '#2B2325',
              fontSize: `${sublineSize}px`,
              lineHeight: `${Math.round(sublineSize * 1.28)}px`,
              marginTop: `${px(22)}px`,
              textAlign: 'center',
              maxWidth: '94%',
              textWrap: 'balance',
            }}
          >
            {slide.subline}
          </p>
        </div>

        {/* Frameless screenshot stage */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            minHeight: 0,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingLeft: `${Math.round((width - phoneMaxWidth) / 2)}px`,
            paddingRight: `${Math.round((width - phoneMaxWidth) / 2)}px`,
          }}
        >
          <img
            src={screenshotSrc}
            alt={slide.headline}
            style={{
              display: 'block',
              maxWidth: `${phoneMaxWidth}px`,
              maxHeight: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              borderRadius: `${phoneRadius}px`,
              boxShadow: '0 36px 96px rgba(11,11,11,0.40), 0 10px 28px rgba(11,11,11,0.24)',
            }}
          />
        </div>
      </div>
    </BaseLayout>
  );
}

export function StoreClosingShot({ format }: { format: StorePhoneFormat }) {
  const { width, height } = DIMENSIONS[format];
  const scale = width / 1320;
  const px = (n: number) => Math.round(n * scale);
  const isApple = format === 'store-apple';

  const coupleUri = partyAssetUris.coupleDoodle;
  const starsUri = partyAssetUris.stars;

  const padTop = isApple ? px(152) : px(76);
  const padBottom = isApple ? px(132) : px(72);
  const padX = px(72);

  const coupleWidth = isApple ? px(280) : px(200);
  const headlineSize = isApple ? px(108) : px(94);
  const sublineSize = isApple ? px(58) : px(52);
  const cardGap = isApple ? px(36) : px(24);
  const cardPadY = isApple ? px(48) : px(34);
  const cardPadX = isApple ? px(52) : px(42);
  const cardIconSize = isApple ? px(116) : px(94);
  const cardTitleSize = isApple ? px(60) : px(52);
  const cardDescSize = isApple ? px(46) : px(42);
  const organizerSize = isApple ? px(50) : px(44);
  const lockupWidth = isApple ? px(560) : px(460);

  return (
    <BaseLayout format={format} theme="party" showWatermark={false}>
      <div
        style={{
          position: 'relative',
          width: `${width}px`,
          height: `${height}px`,
          background: V2_BG,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: `${padTop}px`,
          paddingBottom: `${padBottom}px`,
          paddingLeft: `${padX}px`,
          paddingRight: `${padX}px`,
          overflow: 'hidden',
        }}
      >
        {/* Warm coral depth along the lower stage */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: V2_LOWER_GLOW,
          }}
        />

        {/* Subtle coral stars in upper corners */}
        {starsUri ? (
          <>
            <img
              src={starsUri}
              alt=""
              style={{
                position: 'absolute',
                top: `${px(44)}px`,
                left: `${px(36)}px`,
                width: `${px(176)}px`,
                height: 'auto',
                opacity: 0.48,
                filter: CORAL_TINT_FILTER,
                transform: 'rotate(-12deg)',
                pointerEvents: 'none',
              }}
            />
            <img
              src={starsUri}
              alt=""
              style={{
                position: 'absolute',
                top: `${px(64)}px`,
                right: `${px(32)}px`,
                width: `${px(148)}px`,
                height: 'auto',
                opacity: 0.36,
                filter: CORAL_TINT_FILTER,
                transform: 'rotate(18deg)',
                pointerEvents: 'none',
              }}
            />
          </>
        ) : null}

        {/* Header: couple doodle + headline + subline */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          {coupleUri ? (
            <img
              src={coupleUri}
              alt=""
              style={{
                width: `${coupleWidth}px`,
                height: 'auto',
                objectFit: 'contain',
                marginBottom: `${isApple ? px(44) : px(24)}px`,
                filter: 'drop-shadow(0 10px 18px rgba(11,11,11,0.14))',
              }}
            />
          ) : null}

          <h1
            style={{
              fontFamily: FUNTASTIC,
              fontWeight: 400,
              color: partyColors.hot,
              fontSize: `${headlineSize}px`,
              lineHeight: `${Math.round(headlineSize * 1.12)}px`,
              textAlign: 'center',
              maxWidth: '100%',
              textWrap: 'balance',
            }}
          >
            {CLOSING_SLIDE_COPY.headline}
          </h1>

          <p
            className="questrial"
            style={{
              color: '#2B2325',
              fontSize: `${sublineSize}px`,
              lineHeight: `${Math.round(sublineSize * 1.3)}px`,
              marginTop: `${isApple ? px(32) : px(20)}px`,
              textAlign: 'center',
              maxWidth: '92%',
              textWrap: 'balance',
            }}
          >
            {CLOSING_SLIDE_COPY.subline}
          </p>
        </div>

        {/* 3 dark reassurance cards echoing the app UI */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: `${cardGap}px`,
          }}
        >
          {CLOSING_SLIDE_COPY.pillars.map((pillar) => {
            const iconUri = partyAssetUris[pillar.doodle];
            const isWhite = pillar.doodle === 'stars' || pillar.doodle === 'coupleWhite';
            return (
              <div
                key={pillar.title}
                style={{
                  background: partyColors.surface,
                  borderRadius: `${px(38)}px`,
                  padding: `${cardPadY}px ${cardPadX}px`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: `${px(40)}px`,
                  border: '1.5px solid rgba(255,255,255,0.09)',
                  boxShadow: '0 24px 64px rgba(11,11,11,0.28), 0 6px 18px rgba(11,11,11,0.18)',
                }}
              >
                <div
                  style={{
                    width: `${cardIconSize}px`,
                    height: `${cardIconSize}px`,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {iconUri ? (
                    <img
                      src={iconUri}
                      alt=""
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        ...(isWhite ? { filter: 'drop-shadow(0 0 8px rgba(255,246,173,0.35))' } : {}),
                      }}
                    />
                  ) : null}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontFamily: FUNTASTIC,
                      fontWeight: 400,
                      color: partyColors.butter,
                      fontSize: `${cardTitleSize}px`,
                      lineHeight: `${Math.round(cardTitleSize * 1.15)}px`,
                    }}
                  >
                    {pillar.title}
                  </div>
                  <div
                    className="questrial"
                    style={{
                      color: partyColors.white,
                      fontSize: `${cardDescSize}px`,
                      lineHeight: `${Math.round(cardDescSize * 1.28)}px`,
                      marginTop: `${px(10)}px`,
                      opacity: 0.92,
                    }}
                  >
                    {pillar.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer on salmon band: organizer line + official lockup badge */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: `${isApple ? px(52) : px(32)}px`,
          }}
        >
          <p
            className="questrial"
            style={{
              color: partyColors.ink,
              fontSize: `${organizerSize}px`,
              lineHeight: `${Math.round(organizerSize * 1.3)}px`,
              maxWidth: '94%',
              textWrap: 'balance',
              WebkitTextStroke: '0.6px rgba(11,11,11,0.45)',
            }}
          >
            {CLOSING_SLIDE_COPY.organizerLine}
          </p>

          {LOCKUP_FULL_URI ? (
            <div
              style={{
                background: partyColors.surface,
                borderRadius: `${px(42)}px`,
                padding: `${isApple ? px(34) : px(26)}px ${isApple ? px(58) : px(46)}px`,
                border: '1.5px solid rgba(255,255,255,0.09)',
                boxShadow: '0 24px 64px rgba(11,11,11,0.28), 0 6px 18px rgba(11,11,11,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={LOCKUP_FULL_URI}
                alt="LatinGo — l'appli des danseurs SBK"
                style={{
                  width: `${lockupWidth}px`,
                  height: 'auto',
                  display: 'block',
                }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </BaseLayout>
  );
}

export function FeatureGraphic() {
  const { width, height } = DIMENSIONS['store-feature'];
  const coupleUri = partyAssetUris.coupleDoodle;
  const starsUri = partyAssetUris.stars;

  return (
    <BaseLayout format="store-feature" theme="party" showWatermark={false}>
      <div
        style={{
          position: 'relative',
          width: `${width}px`,
          height: `${height}px`,
          background: CREAM,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px',
          overflow: 'hidden',
        }}
      >
        {/* Subtle warm glow in center */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(ellipse 68% 76% at 50% 50%, rgba(255,246,173,0.42) 0%, rgba(252,95,104,0.08) 58%, transparent 85%)',
          }}
        />

        {/* Low-opacity corner stars outside the 80px safe zone */}
        {starsUri ? (
          <>
            <img
              src={starsUri}
              alt=""
              style={{
                position: 'absolute',
                top: '-10px',
                left: '-6px',
                width: '126px',
                height: 'auto',
                opacity: 0.14,
                filter: 'brightness(0)',
                transform: 'rotate(-14deg)',
                pointerEvents: 'none',
              }}
            />
            <img
              src={starsUri}
              alt=""
              style={{
                position: 'absolute',
                bottom: '-14px',
                right: '-6px',
                width: '130px',
                height: 'auto',
                opacity: 0.14,
                filter: 'brightness(0)',
                transform: 'rotate(16deg)',
                pointerEvents: 'none',
              }}
            />
          </>
        ) : null}

        {/* Safe-zone centered column */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          {coupleUri ? (
            <img
              src={coupleUri}
              alt=""
              style={{
                width: '132px',
                height: 'auto',
                objectFit: 'contain',
                marginBottom: '18px',
                filter: 'drop-shadow(0 6px 12px rgba(11,11,11,0.12))',
              }}
            />
          ) : null}

          <h1
            style={{
              fontFamily: FUNTASTIC,
              fontWeight: 400,
              color: partyColors.hot,
              fontSize: '78px',
              lineHeight: '86px',
              letterSpacing: '0.5px',
              textAlign: 'center',
            }}
          >
            {FEATURE_GRAPHIC_COPY.headline}
          </h1>

          <p
            className="questrial"
            style={{
              color: partyColors.ink,
              fontSize: '30px',
              lineHeight: '38px',
              letterSpacing: '2.5px',
              marginTop: '14px',
              textAlign: 'center',
            }}
          >
            {FEATURE_GRAPHIC_COPY.subline}
          </p>
        </div>
      </div>
    </BaseLayout>
  );
}
