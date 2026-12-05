import React from 'react';
import { CarouselSlideLayout } from '../../components/layouts/CarouselSlideLayout';
import { BlurredBackdrop, PartyCarouselSheet } from '../../components/party';
import { partyColors } from '../../tokens/party';
import { formatDateFrench, formatTimeFrench } from '../../utils/dates';
import { parseEventStartDatetime } from '../../utils/paris-time';
import { cacheBustUrl } from '../../utils/urls';
import type { MediaEvent } from '../../types';
import { officialSealForEvent, type OfficialSealLook } from '../../components/party/official-seal';

export interface EventSlideProps {
  event: MediaEvent;
  pinBase64: string;
  officialSeal?: OfficialSealLook;
}

export function EventSlide({ event, officialSeal }: EventSlideProps) {
  const startDt = parseEventStartDatetime(event.start_datetime);
  const imageSrc = event.image_url ? cacheBustUrl(event.image_url) : null;
  const city = event.city || 'Lieu à confirmer';

  const capsule = React.createElement(
    'div',
    {
      className: 'questrial',
      style: {
        border: `2.5px dashed ${partyColors.ink}`,
        borderRadius: 16,
        padding: '14px 22px 16px',
        textAlign: 'center',
        color: partyColors.ink,
        fontSize: 30,
        lineHeight: '36px',
        width: '100%',
        maxWidth: 560,
        flexShrink: 0,
        transform: 'rotate(-0.6deg)',
      },
    },
    React.createElement('div', { style: { fontSize: 32, lineHeight: '38px' } }, formatDateFrench(startDt)),
    React.createElement(
      'div',
      { style: { marginTop: 4 } },
      `${formatTimeFrench(startDt)}  ·  ${city}`
    )
  );

  return React.createElement(
    CarouselSlideLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(
      'div',
      { style: { position: 'absolute', inset: 0 } },
      React.createElement(BlurredBackdrop, { imageUrl: imageSrc }),
      React.createElement(
        'div',
        {
          style: {
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '56px 48px 40px',
            zIndex: 1,
          },
        },
        React.createElement(PartyCarouselSheet, {
          title: event.title,
          imageSrc,
          footerCapsule: capsule,
          danceTypes: event.dance_types,
          showStar: true,
          officialSeal: officialSealForEvent(event, officialSeal),
        })
      )
    )
  );
}