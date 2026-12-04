/**
 * Instagram feed captions — gpt-4o, French, semi-hyped, seasonal touch.
 */
import OpenAI from 'openai';
import type { MediaEvent } from '../types';
import type { ThursdaySelection } from '../utils/thursday-selector';
import { formatDateFrench } from '../utils/dates';
import { getParisDateLabel, parseEventStartDatetime } from '../utils/paris-time';
import 'dotenv/config';

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required for caption generation');
    }
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

export interface CaptionContext {
  kind: 'week-carousel' | 'thursday' | 'spicy';
  referenceDate?: Date;
  events?: MediaEvent[];
  selection?: ThursdaySelection;
  spicyEvent?: MediaEvent;
  extraOfficialCount?: number;
  hashtagHints?: string[];
}

function formatEventLine(event: MediaEvent): string {
  const date = formatDateFrench(parseEventStartDatetime(event.start_datetime));
  const danceTypes = event.dance_types.map((d) => d.label_fr).join(', ') || 'Danse latine';
  const official = event.is_official ? ' (soirée officielle)' : '';
  return `- ${event.title} · ${event.city} · ${date} · ${danceTypes}${official}`;
}

function defaultHashtags(hints: string[]): string {
  const extra = hints
    .slice(0, 3)
    .map((h) => (h.startsWith('#') ? h : `#${h.replace(/\s+/g, '')}`));
  while (extra.length < 3) extra.push('#paysbasque');
  return `#LatinGo #sbk ${extra.slice(0, 3).join(' ')}`;
}

export async function generateFeedCaption(context: CaptionContext): Promise<string> {
  const ref = context.referenceDate ?? new Date();
  const parisLabel = getParisDateLabel(ref);

  let userBlock = '';
  let hashtagHints = context.hashtagHints ?? [];

  if (context.kind === 'week-carousel' && context.events) {
    const lines = context.events.map(formatEventLine).join('\n');
    userBlock =
      `Carousel hebdomadaire LatinGo (lundi–dimanche), date Paris ${parisLabel}.\n` +
      `Événements sur les slides:\n${lines}\n` +
      (context.extraOfficialCount
        ? `${context.extraOfficialCount} autre(s) soirée(s) officielle(s) ne rentrent pas sur le carousel.\n`
        : '');
    hashtagHints = [
      ...hashtagHints,
      ...context.events.flatMap((e) => [e.city ?? '', ...e.dance_types.map((d) => d.slug)]),
    ];
  } else if (context.kind === 'spicy' && context.spicyEvent) {
    userBlock =
      `Post soirée spicy (événement officiel) — Alerte soirée spicy.\n` +
      formatEventLine(context.spicyEvent);
    hashtagHints = [
      ...hashtagHints,
      context.spicyEvent.city ?? '',
      ...context.spicyEvent.dance_types.map((d) => d.slug),
    ];
  } else if (context.kind === 'thursday' && context.selection) {
    const { selection } = context;
    userBlock = `Post Jeudi LatinGo — variante ${selection.variant}.\nTitre: ${selection.meta.headline}`;
    if (selection.meta.subheadline) userBlock += `\nSous-titre: ${selection.meta.subheadline}`;
    if (selection.events.length > 0) {
      userBlock += `\nÉvénements:\n${selection.events.map(formatEventLine).join('\n')}`;
    }
    if (selection.variant === 'dance-duel') {
      userBlock += `\nSalsa: ${selection.meta.salsaCount} · Bachata: ${selection.meta.bachataCount}`;
    }
    if (selection.variant === 'cross-border') {
      userBlock += `\nFrance BAB: ${selection.meta.frenchCount} · Euskadi: ${selection.meta.euskadiCount}`;
    }
    hashtagHints = [
      ...hashtagHints,
      selection.meta.featuredDance ?? '',
      selection.meta.featuredArea ?? '',
      ...selection.events.flatMap((e) => [e.city ?? '', ...e.dance_types.map((d) => d.slug)]),
    ];
  }

  const response = await getOpenAIClient().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content:
          'Tu écris des captions Instagram pour LatinGo (agenda SBK Pays Basque / Sud-Ouest). ' +
          'Français, ton semi enthousiaste, utile et local, sans emoji, sans markdown, sans astérisques. ' +
          'Tu peux accrocher légèrement au calendrier français (Noël, rentrée, vacances, été, Toussaint, pont…) ' +
          'quand ça colle naturellement aux soirées — une touche légère seulement, pas à chaque fois. ' +
          'Ne donne pas d\'adresse ni de lien billetterie. Termine par un appel à découvrir l\'agenda sur latingo.fr. ' +
          'Dernière ligne: exactement cinq hashtags comme demandé dans le message utilisateur.',
      },
      {
        role: 'user',
        content:
          `${userBlock}\n\n` +
          'Longueur: 70 à 110 mots.\n' +
          `Dernière ligne obligatoire (cinq hashtags): ${defaultHashtags(hashtagHints)}\n` +
          'Tu peux ajuster les 3 derniers hashtags pour coller au post (#bayonne, #bachata, etc.) mais garde #LatinGo et #sbk en premier.',
      },
    ],
    max_tokens: 400,
    temperature: 0.75,
  });

  const text = response.choices[0].message.content?.trim() ?? '';
  return text.replace(/\*\*/g, '');
}

/** @deprecated Use generateFeedCaption */
export async function generateCarouselCaption(
  events: MediaEvent[],
  startDate: Date,
  endDate: Date
): Promise<string> {
  void startDate;
  void endDate;
  return generateFeedCaption({
    kind: 'week-carousel',
    events,
    referenceDate: new Date(),
  });
}

/** @deprecated Use generateFeedCaption */
export async function buildThursdayCaption(selection: ThursdaySelection): Promise<string> {
  return generateFeedCaption({ kind: 'thursday', selection, referenceDate: new Date() });
}

export function buildStoryEmailLines(
  stories: { event: MediaEvent; annulee: boolean }[],
  pasteLine?: string
): string {
  const lines: string[] = ['Stories CE SOIR (ordre des pièces jointes):', ''];
  for (const { event, annulee } of stories) {
    const time = parseEventStartDatetime(event.start_datetime).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris',
    });
    lines.push(`· ${event.title} · ${event.city ?? ''} · ${time}${annulee ? ' · ANNULÉE' : ''}`);
  }
  if (pasteLine) {
    lines.push('', pasteLine);
  }
  return lines.join('\n');
}