import React from 'react';
import { partyColors } from '../../tokens/party';
import { formatTimeFrench } from '../../utils/dates';
import { parseEventStartDatetime } from '../../utils/paris-time';
import { cacheBustUrl } from '../../utils/urls';
import type { MediaEvent } from '../../types';
import { PartyFilledDanceTypePills } from '../DanceTypePill';
import { BlurredBackdrop } from './BlurredBackdrop';
import { STORY_FLYER_SLOT } from './flyer-slot';
import { PartyFlyerPhoto } from './PartyFlyerPhoto';
import { PaperclipDecor, ScribbleUnderline, paperSheetStyle } from './decor';
import { partyAssetUris } from './assets';
import { shortCancellationReason, storyTimeCityLayout, storyTitleFontSize } from './story-time-city';
import { OfficialSealCorner, type OfficialSealLook } from './official-seal';

export interface PartyStoryCardProps {
  event: MediaEvent;
  pinBase64: string;
  variant?: 'default' | 'cancelled';
  officialSeal?: OfficialSealLook;
}

export function PartyStoryCard({ event, variant = 'default', officialSeal }: PartyStoryCardProps) {
  const cancelled = variant === 'cancelled' || event.status === 'cancelled';
  const showSeal = officialSeal && !cancelled;
  const storyDate = parseEventStartDatetime(event.start_datetime);
  const imageSrc = event.image_url ? cacheBustUrl(event.image_url) : null;
  const timeCity = storyTimeCityLayout(formatTimeFrench(storyDate), event.city);
  const titleStyle = storyTitleFontSize(event.title);
  const reason = cancelled ? shortCancellationReason(event.cancellation_reason) : null;
  const pinSrc = partyAssetUris.pin;

  return React.createElement(
    'div',
    { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' } },
    React.createElement(BlurredBackdrop, { imageUrl: imageSrc, dimmer: cancelled ? 0.62 : 0.42 }),
    React.createElement(
      'div',
      {
        style: {
          position: 'relative',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '28px 96px 112px',
          zIndex: 1,
        },
      },
      pinSrc
        ? React.createElement('img', {
            src: pinSrc,
            alt: 'LatinGo',
            style: { height: 280, width: 'auto', objectFit: 'contain', marginBottom: 6, flexShrink: 0 },
          })
        : null,
      React.createElement(
        'div',
        {
          style: {
            position: 'relative',
            width: '100%',
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            padding: '16px 20px 14px',
            overflow: 'visible',
            ...paperSheetStyle(),
          },
        },
        React.createElement(PaperclipDecor),
        React.createElement(
          'div',
          { style: { textAlign: 'center', width: '100%', marginBottom: 2, flexShrink: 0 } },
          React.createElement(
            'div',
            {
              className: 'funtastic-fill',
              style: { fontSize: 108, lineHeight: '112px' },
            },
            cancelled ? 'ANNULÉE' : 'CE SOIR !'
          ),
          React.createElement('div', { style: { display: 'flex', justifyContent: 'center' } }, React.createElement(ScribbleUnderline, { width: 380 })),
          timeCity.mode === 'one'
            ? React.createElement(
                'div',
                {
                  className: 'funtastic-outline',
                  style: { fontSize: 64, lineHeight: '70px', marginTop: 4 },
                },
                timeCity.line
              )
            : React.createElement(
                'div',
                { style: { marginTop: 2 } },
                React.createElement(
                  'div',
                  { className: 'funtastic-outline', style: { fontSize: 66, lineHeight: '72px' } },
                  timeCity.time
                ),
                React.createElement(
                  'div',
                  { className: 'funtastic-outline', style: { fontSize: 58, lineHeight: '64px', marginTop: 2 } },
                  timeCity.cityLine
                )
              )
        ),
        React.createElement(
          'div',
          {
            style: {
              position: 'relative',
              width: '100%',
              flex: '1 1 auto',
              minHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '4px 0',
              opacity: cancelled ? 0.55 : 1,
            },
          },
          imageSrc
            ? React.createElement(PartyFlyerPhoto, {
                src: imageSrc,
                slot: STORY_FLYER_SLOT,
                fillAvailable: true,
                cancelled,
                shadow: '0 8px 22px rgba(0,0,0,0.22)',
                cornerOverlay:
                  showSeal && officialSeal
                    ? React.createElement(OfficialSealCorner, { look: officialSeal, size: 'story' })
                    : undefined,
              })
            : null
        ),
        React.createElement(
          'div',
          {
            style: {
              marginTop: 'auto',
              width: '100%',
              flexShrink: 0,
              zIndex: 3,
            },
          },
          React.createElement(
            'div',
            {
              style: {
                display: 'flex',
                alignItems: 'flex-end',
                gap: 8,
                marginBottom: reason ? 6 : 8,
                width: '100%',
              },
            },
            partyAssetUris.sunSpiral
              ? React.createElement('img', {
                  src: partyAssetUris.sunSpiral,
                  alt: '',
                  style: {
                    width: 96,
                    height: 'auto',
                    flexShrink: 0,
                    marginBottom: 2,
                  },
                })
              : React.createElement('div', { style: { width: 4, flexShrink: 0 } }),
            React.createElement(
              'h1',
              {
                className: 'questrial',
                style: {
                  color: partyColors.ink,
                  fontWeight: 400,
                  textAlign: 'left',
                  flex: 1,
                  minWidth: 0,
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  textDecoration: cancelled ? 'line-through' : 'none',
                  opacity: cancelled ? 0.75 : 1,
                  margin: 0,
                  ...titleStyle,
                },
              },
              event.title
            )
          ),
          reason
            ? React.createElement(
                'p',
                {
                  className: 'questrial',
                  style: {
                    color: '#6E6E6E',
                    fontSize: 32,
                    lineHeight: '34px',
                    textAlign: 'left',
                    marginBottom: 8,
                    marginLeft: 104,
                    fontStyle: 'italic',
                  },
                },
                reason
              )
            : null,
          React.createElement(
            'div',
            { style: { width: '100%', display: 'flex', justifyContent: 'center' } },
            React.createElement(PartyFilledDanceTypePills, {
              danceTypes: event.dance_types,
              gap: '10px',
              size: 'xl',
              layout: 'row',
            })
          )
        )
      )
    )
  );
}