import React from 'react';
import { getDanceType } from '../../tokens/dance-types';
import { partyColors } from '../../tokens/party';
import { funtastic, PolaroidPile, Sticker, ThursdayNight, wrapHeadline } from './stage';

export interface DuelCounts {
  salsaCount: number;
  bachataCount: number;
  salsaImage?: string | null;
  bachataImage?: string | null;
  salsaImages?: Array<string | null>;
  bachataImages?: Array<string | null>;
}

function stats(label: string, count: number, accent: string) {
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
    React.createElement('div', { style: { ...funtastic(accent, 56, '60px') } }, label),
    React.createElement('div', { style: { ...funtastic(partyColors.hot, 96, '100px'), marginTop: 18 } }, String(count)),
    React.createElement(
      'div',
      { className: 'questrial', style: { color: partyColors.ink, fontSize: 30, marginTop: 10 } },
      'soirées'
    )
  );
}

export function DuelD1FloorSplit({
  salsaCount,
  bachataCount,
  salsaImage,
  bachataImage,
  salsaImages,
  bachataImages,
}: DuelCounts) {
  const salsa = getDanceType('salsa');
  const bachata = getDanceType('bachata');
  const salsaPile = salsaImages?.length ? salsaImages : [salsaImage];
  const bachataPile = bachataImages?.length ? bachataImages : [bachataImage];

  return React.createElement(
    ThursdayNight,
    { backdropUrl: salsaImage ?? salsaPile[0] ?? bachataImage ?? null, dimmer: 0.16 },
    React.createElement(Sticker, { name: 'heartSalsa', size: 210, top: 36, left: 48, rotate: -10 }),
    React.createElement(Sticker, { name: 'heartBachata', size: 210, top: 40, right: 48, rotate: 12 }),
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
        { style: { ...wrapHeadline(partyColors.hot, 62, '68px') } },
        'De quel côté du dancefloor ?'
      ),
      React.createElement(
        'div',
        { style: { display: 'flex', gap: 40, alignItems: 'flex-start' } },
        React.createElement(
          'div',
          { style: { flex: 1, display: 'flex', justifyContent: 'center' } },
          React.createElement(PolaroidPile, { images: salsaPile, width: 300, height: 330, baseRotate: -6 })
        ),
        React.createElement(
          'div',
          { style: { flex: 1, display: 'flex', justifyContent: 'center' } },
          React.createElement(PolaroidPile, { images: bachataPile, width: 300, height: 330, baseRotate: 6 })
        )
      ),
      React.createElement(
        'div',
        { style: { display: 'flex', gap: 40 } },
        stats('Salsa', salsaCount, salsa.accent),
        stats('Bachata', bachataCount, bachata.accent)
      )
    )
  );
}
