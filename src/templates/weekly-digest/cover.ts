import React from 'react';
import { CarouselSlideLayout } from '../../components/layouts/CarouselSlideLayout';
import { BlurredBackdrop } from '../../components/party';
import { TornPaperMaskStyle } from '../../components/party/decor';
import { partyColors } from '../../tokens/party';
import { cacheBustUrl } from '../../utils/urls';

export interface CoverProps {
  startDay: number;
  endDay: number;
  monthName: string;
  backdropUrl?: string | null;
}

export function CoverSlide({ startDay, endDay, monthName, backdropUrl }: CoverProps) {
  const monthLabel = monthName.toLowerCase();
  const dateLine = `${startDay} – ${endDay} ${monthLabel}`;
  const backdrop = backdropUrl ? cacheBustUrl(backdropUrl) : null;

  return React.createElement(
    CarouselSlideLayout,
    { showWatermark: false, theme: 'party' },
    React.createElement(
      'div',
      { style: { position: 'absolute', inset: 0 } },
      React.createElement(BlurredBackdrop, { imageUrl: backdrop }),
      React.createElement(
        'div',
        {
          style: {
            position: 'relative',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px',
            zIndex: 1,
          },
        },
        React.createElement(
          'div',
          {
            style: {
              width: '100%',
              maxWidth: 920,
              padding: '80px 44px',
              textAlign: 'center',
              ...TornPaperMaskStyle(),
            },
          },
          React.createElement(
            'div',
            {
              className: 'funtastic-fill',
              style: { fontSize: 96, lineHeight: '104px', marginBottom: 32 },
            },
            'Où danser cette semaine ?'
          ),
          React.createElement(
            'div',
            {
              className: 'funtastic-outline',
              style: { fontSize: 80, lineHeight: '88px' },
            },
            dateLine
          )
        )
      )
    )
  );
}