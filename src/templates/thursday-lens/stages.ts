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
import { STAGE_COVER_HEADLINE } from '../../utils/thursday-stages';
import { CoverA2Magazine } from './cover';
import { funtastic, PolaroidShot, Sticker, ThursdayNight } from './stage';

export interface CoverStagesProps {
  imageUrls?: string[];
}

export function CoverStages({ imageUrls = [] }: CoverStagesProps) {
  return React.createElement(CoverA2Magazine, {
    headline: STAGE_COVER_HEADLINE,
    imageUrls,
    sticker: 'coupleDoodle',
  });
}

export interface ThursdayStageCardProps {
  event: MediaEvent;
  step: number;
  index?: number;
  officialSeal?: OfficialSealLook;
}

function StepBadge({ step }: { step: number }) {
  return React.createElement(
    'div',
    {
      style: {
        position: 'absolute',
        top: -8,
        left: -8,
        zIndex: 6,
        width: 72,
        height: 72,
        borderRadius: '50%',
        background: partyColors.hot,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
        border: '4px solid #FFFEF8',
      },
    },
    React.createElement('span', { style: { ...funtastic('#FFFEF8', 44, '48px') } }, String(step))
  );
}

/** Carousel stage slide — numbered educational teaser (workshop, not soirée). */
export function ThursdayStageCard({
  event,
  step,
  index = 0,
  officialSeal: officialSealOverride,
}: ThursdayStageCardProps) {
  const officialSeal = officialSealForEvent(event, officialSealOverride);
  const startDt = parseEventStartDatetime(event.start_datetime);
  const city = event.city || 'Lieu à confirmer';
  const titleLen = event.title.length;
  const titleSize = titleLen > 48 ? 42 : titleLen > 32 ? 50 : 56;
  const tilt = index % 2 === 0 ? -2.4 : 2.2;

  return React.createElement(
    ThursdayNight,
    { tone: 'light', gradient: 'none' },
    React.createElement(Sticker, { name: 'notes', size: 112, top: 18, right: 16, rotate: 8 }),
  React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          zIndex: 2,
          padding: '44px 48px 8px',
          textAlign: 'center',
        },
      },
      React.createElement(
        'p',
        { style: { ...funtastic(partyColors.ink, 48, '54px'), marginBottom: 4 } },
        `${formatDateFrench(startDt)}  ·  ${formatTimeFrench(startDt)}`
      ),
      React.createElement(
        'p',
        {
          className: 'questrial',
          style: { color: partyColors.ink, fontSize: 28, opacity: 0.65, margin: 0 },
        },
        'Stage'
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
          position: 'relative',
        },
      },
      React.createElement(
        'div',
        { style: { position: 'relative' } },
        React.createElement(StepBadge, { step }),
        React.createElement(PolaroidShot, {
          src: event.image_url ?? null,
          width: 660,
          height: 680,
          rotate: tilt,
          cornerOverlay: officialSeal
            ? React.createElement(OfficialSealCorner, { look: officialSeal, size: 'thursday' })
            : undefined,
        })
      )
    ),
    React.createElement(
      'div',
      { style: { padding: '12px 44px 40px', textAlign: 'center', zIndex: 2 } },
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