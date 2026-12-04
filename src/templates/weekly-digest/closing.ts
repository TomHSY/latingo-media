import React from 'react';
import { CarouselSlideLayout } from '../../components/layouts/CarouselSlideLayout';
import { BlurredBackdrop } from '../../components/party';
import { TornPaperMaskStyle } from '../../components/party/decor';
import { partyColors } from '../../tokens/party';
import { partyAssetUris } from '../../components/party/assets';
import { cacheBustUrl } from '../../utils/urls';

export interface ClosingProps {
  remaining: number;
  logoBase64: string;
  backdropUrl?: string | null;
}

export function ClosingSlide({ remaining, logoBase64, backdropUrl }: ClosingProps) {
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
            padding: '48px',
            zIndex: 1,
          },
        },
        React.createElement(
          'div',
          {
            style: {
              position: 'relative',
              width: '100%',
              maxWidth: 720,
              padding: '56px 48px',
              textAlign: 'center',
              ...TornPaperMaskStyle(),
            },
          },
          remaining > 0
            ? React.createElement(
                React.Fragment,
                null,
                React.createElement(
                  'p',
                  {
                    className: 'questrial',
                    style: {
                      color: partyColors.ink,
                      fontSize: 44,
                      lineHeight: '52px',
                      marginBottom: 10,
                    },
                  },
                  `...et ${remaining} autre${remaining > 1 ? 's' : ''} soirée${remaining > 1 ? 's' : ''}`
                ),
                React.createElement(
                  'p',
                  {
                    className: 'questrial',
                    style: {
                      color: partyColors.hot,
                      fontSize: 44,
                      lineHeight: '52px',
                      marginBottom: 44,
                    },
                  },
                  'que tu ne vois pas ici.'
                )
              )
            : React.createElement('div', { style: { height: 24 } }),
          React.createElement('img', {
            src: partyAssetUris.wordmark || `data:image/png;base64,${logoBase64}`,
            alt: 'LatinGo',
            style: { height: 150, width: 'auto', objectFit: 'contain', marginBottom: 32 },
          }),
          React.createElement(
            'div',
            {
              className: 'questrial',
              style: { color: partyColors.ink, fontSize: 36, letterSpacing: '2px' },
            },
            '— Lien en bio —'
          )
        )
      )
    )
  );
}