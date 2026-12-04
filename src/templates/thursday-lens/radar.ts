import React from 'react';
import { getDanceType } from '../../tokens/dance-types';
import { partyColors } from '../../tokens/party';
import { funtastic, Sticker, ThursdayNight, wrapHeadline } from './stage';

export interface StyleBar {
  slug: string;
  label: string;
  count: number;
}

export function DuelD5Radar({
  styles,
  backdropUrl,
}: {
  styles: StyleBar[];
  backdropUrl?: string | null;
}) {
  const max = Math.max(...styles.map((s) => s.count), 1);
  const ranked = [...styles].sort((a, b) => b.count - a.count).slice(0, 5);

  return React.createElement(
    ThursdayNight,
    { backdropUrl: backdropUrl ?? null, tone: 'dark' },
    React.createElement(Sticker, { name: 'drum', size: 168, top: 36, left: 40, rotate: -8 }),
    React.createElement(Sticker, { name: 'notes', size: 92, top: 16, left: 12, rotate: -18 }),
    React.createElement(Sticker, { name: 'notes', size: 100, top: 16, right: 14, rotate: 14 }),
    React.createElement(Sticker, { name: 'notes', size: 88, bottom: 20, left: 16, rotate: 22 }),
    React.createElement(Sticker, { name: 'notes', size: 96, bottom: 18, right: 18, rotate: -12 }),
    React.createElement(
      'div',
      {
        style: {
          padding: '72px 88px 64px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'center',
        },
      },
      React.createElement(
        'p',
        {
          className: 'questrial',
          style: {
            color: partyColors.butter,
            fontSize: 32,
            letterSpacing: '5px',
            marginBottom: 12,
            textAlign: 'center',
          },
        },
        'RADAR DANSE'
      ),
      React.createElement(
        'h1',
        { style: { ...wrapHeadline(partyColors.hot, 76, '84px'), marginBottom: 40 } },
        'Ce week-end, par danse'
      ),
      React.createElement(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            width: '100%',
            maxWidth: 820,
            margin: '0 auto',
          },
        },
        ...ranked.map((s) => {
          const accent = getDanceType(s.slug).accent;
          const pct = Math.max(14, Math.round((s.count / max) * 100));
          return React.createElement(
            'div',
            { key: s.slug },
            React.createElement(
              'div',
              {
                style: {
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 10,
                },
              },
              React.createElement(
                'span',
                { className: 'questrial', style: { color: partyColors.white, fontSize: 40 } },
                s.label
              ),
              React.createElement('span', { style: funtastic(accent, 52, '56px') }, String(s.count))
            ),
            React.createElement(
              'div',
              {
                style: {
                  height: 28,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                },
              },
              React.createElement('div', {
                style: {
                  width: `${pct}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: accent,
                },
              })
            )
          );
        })
      ),
      React.createElement(
        'p',
        {
          className: 'questrial',
          style: {
            color: partyColors.textSecondary,
            fontSize: 32,
            marginTop: 36,
            textAlign: 'center',
          },
        },
        'Toutes les soirées, filtrables sur l\'app'
      )
    )
  );
}