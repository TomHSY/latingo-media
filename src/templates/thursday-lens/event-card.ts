import React from 'react';
import { getDanceType, sortDanceTypes } from '../../tokens/dance-types';
import { partyColors, partyTypography } from '../../tokens/party';
import { formatDateFrench, formatTimeFrench } from '../../utils/dates';
import { parseEventStartDatetime } from '../../utils/paris-time';
import type { MediaEvent } from '../../types';
import { partyAssetUris } from '../../components/party/assets';
import {
  OfficialSealCorner,
  officialSealForEvent,
  type OfficialSealLook,
} from '../../components/party/official-seal';
import { funtastic, PolaroidShot, ThursdayNight } from './stage';

export interface ThursdayEventCardProps {
  event: MediaEvent;
  index: number;
  total: number;
  highlightDanceSlug?: string;
  regionSpotlight?: boolean;
  officialSeal?: OfficialSealLook;
}

export function ThursdayEventCard({ event, officialSeal: officialSealOverride }: ThursdayEventCardProps) {
  const officialSeal = officialSealForEvent(event, officialSealOverride);
  const startDt = parseEventStartDatetime(event.start_datetime);
  const city = event.city || 'Lieu à confirmer';
  const titleLen = event.title.length;
  const titleSize = titleLen > 48 ? 48 : titleLen > 32 ? 56 : 64;

  return React.createElement(
    ThursdayNight,
    { backdropUrl: event.image_url ?? null, tone: 'dark', atmosphere: 'ember' },
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          zIndex: 2,
          padding: '32px 28px 8px 36px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        },
      },
      React.createElement(
        'div',
        {
          style: {
            ...funtastic(partyColors.hot, 78, '84px'),
            textAlign: 'left',
            flex: 1,
            minWidth: 0,
          },
        },
        'Alerte : soirée spicy !'
      ),
      partyAssetUris.pepper
        ? React.createElement('img', {
            src: partyAssetUris.pepper,
            alt: '',
            style: {
              width: 176,
              height: 'auto',
              transform: 'rotate(12deg)',
              flexShrink: 0,
              filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))',
            },
          })
        : null
    ),
    React.createElement(
      'div',
      {
        style: {
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8px 40px 0',
        },
      },
      React.createElement(PolaroidShot, {
        src: event.image_url ?? null,
        width: 620,
        height: 620,
        rotate: -2,
        cornerOverlay: officialSeal
          ? React.createElement(OfficialSealCorner, {
              look: officialSeal,
              size: 'thursday',
              darkCanvas: true,
            })
          : undefined,
      })
    ),
    React.createElement(
      'div',
      { style: { padding: '12px 44px 48px', textAlign: 'center', zIndex: 3, position: 'relative' } },
      React.createElement(
        'p',
        { style: { ...funtastic(partyColors.butter, 40, '46px'), marginBottom: 8 } },
        `${formatDateFrench(startDt)}  ·  ${formatTimeFrench(startDt)}`
      ),
      React.createElement(
        'h2',
        {
          className: 'questrial',
          style: {
            color: partyColors.white,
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
        { className: 'questrial', style: { color: partyColors.textSecondary, fontSize: 34, marginBottom: 16 } },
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
                fontSize: 30,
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
