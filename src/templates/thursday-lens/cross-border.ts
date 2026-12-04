import React from 'react';
import { partyColors } from '../../tokens/party';
import { FlagSticker, funtastic, PolaroidPile, ThursdayNight, wrapHeadline } from './stage';

export interface CrossBorderCounts {
  frenchCount: number;
  euskadiCount: number;
  frenchImage?: string | null;
  euskadiImage?: string | null;
  frenchImages?: Array<string | null>;
  euskadiImages?: Array<string | null>;
}

function stats(label: string, count: number) {
  return React.createElement(
    'div',
    {
      style: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minWidth: 0,
      },
    },
    React.createElement('div', { style: { ...funtastic(partyColors.ink, 46, '50px') } }, label),
    React.createElement('div', { style: { ...funtastic(partyColors.hot, 90, '94px'), marginTop: 18 } }, String(count)),
    React.createElement(
      'div',
      { className: 'questrial', style: { color: partyColors.ink, fontSize: 28, marginTop: 10 } },
      'soirées'
    )
  );
}

export function CrossBorderC3PollSplit({
  frenchCount,
  euskadiCount,
  frenchImage,
  euskadiImage,
  frenchImages,
  euskadiImages,
}: CrossBorderCounts) {
  const frPile = frenchImages?.length ? frenchImages : [frenchImage];
  const esPile = euskadiImages?.length ? euskadiImages : [euskadiImage];

  return React.createElement(
    ThursdayNight,
    { backdropUrl: frenchImage ?? frPile[0] ?? euskadiImage ?? null, dimmer: 0.16 },
    React.createElement(FlagSticker, { country: 'fr', size: 176, top: 36, left: 16, rotate: -12 }),
    React.createElement(FlagSticker, { country: 'es', size: 176, top: 40, right: 16, rotate: 10 }),
    React.createElement(
      'div',
      {
        style: {
          padding: '168px 36px 64px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-evenly',
        },
      },
      React.createElement(
        'h1',
        { style: { ...wrapHeadline(partyColors.hot, 54, '62px') } },
        'De quel côté préfères-tu danser ?'
      ),
      React.createElement(
        'div',
        { style: { display: 'flex', gap: 40, alignItems: 'flex-start' } },
        React.createElement(
          'div',
          { style: { flex: 1, display: 'flex', justifyContent: 'center' } },
          React.createElement(PolaroidPile, { images: frPile, width: 328, height: 358, baseRotate: -5 })
        ),
        React.createElement(
          'div',
          { style: { flex: 1, display: 'flex', justifyContent: 'center' } },
          React.createElement(PolaroidPile, { images: esPile, width: 328, height: 358, baseRotate: 6 })
        )
      ),
      React.createElement(
        'div',
        { style: { display: 'flex', gap: 40 } },
        stats('France', frenchCount),
        stats('Euskadi', euskadiCount)
      )
    )
  );
}
