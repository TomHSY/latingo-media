import React from 'react';
import { getDanceType, sortDanceTypes } from '../../tokens/dance-types';
import { partyColors, partyTypography } from '../../tokens/party';
import { formatDateFrench, formatTimeFrench } from '../../utils/dates';
import { parseEventStartDatetime } from '../../utils/paris-time';
import type { MediaEvent } from '../../types';
import {
  OfficialSealCorner,
  officialSealForEvent,
  type OfficialSealLook,
} from '../../components/party/official-seal';
import { funtastic, PolaroidShot, Sticker, ThursdayNight } from './stage';

export interface ThursdayFlyerCardProps {
  event: MediaEvent;
  index?: number;
  total?: number;
  highlightDanceSlug?: string;
  regionSpotlight?: boolean;
  officialSeal?: OfficialSealLook;
}

/** Carousel flyer slide — cover → flyers → closing. Teaser only. */
export function ThursdayFlyerCard({ event, index = 0, officialSeal: officialSealOverride }: ThursdayFlyerCardProps) {
  const officialSeal = officialSealForEvent(event, officialSealOverride);
  const startDt = parseEventStartDatetime(event.start_datetime);
  const city = event.city || 'Lieu à confirmer';
  const titleLen = event.title.length;
  const titleSize = titleLen > 48 ? 42 : titleLen > 32 ? 50 : 56;
  const tilt = index % 2 === 0 ? -2.4 : 2.2;

  return React.createElement(
    ThursdayNight,
    { tone: 'light', gradient: 'none' },
    React.createElement(Sticker, { name: 'notes', size: 120, top: 18, right: 16, rotate: 12 }),
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          zIndex: 2,
          padding: '48px 48px 12px',
          textAlign: 'center',
        },
      },
      React.createElement(
        'p',
        { style: { ...funtastic(partyColors.ink, 54, '60px') } },
        `${formatDateFrench(startDt)}  ·  ${formatTimeFrench(startDt)}`
      )
    ),
    React.createElement(
      'div',
      {
        style: {
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4px 36px 0',
        },
      },
      React.createElement(PolaroidShot, {
        src: event.image_url ?? null,
        width: 680,
        height: 700,
        rotate: tilt,
        cornerOverlay: officialSeal
          ? React.createElement(OfficialSealCorner, { look: officialSeal, size: 'thursday' })
          : undefined,
      })
    ),
    React.createElement(
      'div',
      { style: { padding: '16px 44px 40px', textAlign: 'center', zIndex: 2 } },
      React.createElement(
        'h2',
        {
          className: 'questrial',
          style: {
            color: partyColors.ink,
            fontWeight: 400,
            fontSize: titleSize,
            lineHeight: `${titleSize + 8}px`,
            marginBottom: 6,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          },
        },
        event.title
      ),
      React.createElement(
        'p',
        { className: 'questrial', style: { color: partyColors.ink, fontSize: 32, opacity: 0.7, marginBottom: 16 } },
        city
      ),
      React.createElement(
        'div',
        {
          style: {
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(event.dance_types?.length ?? 1, 1)}, minmax(0, 1fr))`,
            gap: 8,
            width: '100%',
          },
        },
        ...sortDanceTypes(event.dance_types ?? []).map((dt) => {
          const info = getDanceType(dt.slug);
          return React.createElement(
            'span',
            {
              key: dt.slug,
              style: {
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: info.accent,
                color: partyColors.ink,
                fontFamily: partyTypography.body,
                fontSize: 28,
                padding: '12px 8px',
                borderRadius: 999,
                whiteSpace: 'nowrap',
              },
            },
            info.label_fr
          );
        })
      )
    )
  );
}
