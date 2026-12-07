/**
 * Instagram feed captions — gpt-4o. Stories CE SOIR have no caption.
 */
import OpenAI from 'openai';
import type { MediaEvent } from '../types';
import type { ThursdaySelection, ThursdayVariant } from '../utils/thursday-selector';
import { getAreaForEvent } from '../config/areas';
import { formatDateFrench } from '../utils/dates';
import { getParisDateLabel, parseEventStartDatetime } from '../utils/paris-time';
import 'dotenv/config';

const ORGA_TAG = '@orga';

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
  kind: 'week-carousel' | 'thursday' | 'spicy' | 'stage';
  referenceDate?: Date;
  events?: MediaEvent[];
  selection?: ThursdaySelection;
  spicyEvent?: MediaEvent;
  extraOfficialCount?: number;
  remaining?: number;
}

function stripEmojis(text: string): string {
  return text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\s{2,}/g, ' ').trim();
}

function toHashtag(raw: string): string {
  const slug = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .toLowerCase();
  return slug ? `#${slug}` : '';
}

function formatEventLine(event: MediaEvent): string {
  const date = formatDateFrench(parseEventStartDatetime(event.start_datetime));
  const danceTypes = event.dance_types.map((d) => d.label_fr).join(', ') || 'Danse latine';
  const official = event.is_official ? ' (soirée officielle)' : '';
  return `- ${stripEmojis(event.title)} · ${event.city} · ${date} · ${danceTypes}${official} · ${ORGA_TAG}`;
}

const AREA_GEO_TAG: Record<string, string> = {
  bab: '#paysbasque',
  euskadi: '#euskadi',
  landes: '#landes',
  bearn: '#bearn',
};

/** #LatinGo #sbk + one city + one style + one region (BAB, Landes, Béarn, Euskadi, or the city if unknown). */
function feedHashtags(events: MediaEvent[], danceHint?: string, areaHint?: string): string {
  const city = events.map((e) => e.city).find(Boolean);
  const dance =
    danceHint ||
    events.flatMap((e) => e.dance_types.map((d) => d.slug)).find(Boolean) ||
    'sbk';
  const area = areaHint || (events[0] ? getAreaForEvent(events[0]) : null);
  const cityTag = city ? toHashtag(city) : '#sudouest';
  const danceTag = toHashtag(dance) || '#sbk';
  const geo = (area && AREA_GEO_TAG[area]) || cityTag || '#sudouest';
  const geoTag = geo === cityTag ? '#sudouest' : geo;
  return `#LatinGo #sbk ${cityTag} ${danceTag} ${geoTag}`;
}

function thursdayJob(variant: ThursdayVariant, featuredDance?: string, featuredArea?: string): string {
  switch (variant) {
    case 'dance-spotlight':
      return `Un seul job: “je veux danser ${featuredDance || 'ce style'} ce week-end, peu importe la ville.” `;
    case 'autres-danses':
      return 'Un seul job: sortir des sentiers SBK (zouk, tango, WCS, semba…) — curiosité, pas exhaustivité. ';
    case 'area-focus':
      return `Un seul job: “qu’est-ce qu’il y a près de moi (${featuredArea || 'cette zone'}), tous styles.” `;
    case 'cross-border':
      return 'Un seul job: l’autre côté de la frontière (France BAB vs Euskadi). Invite à voter en commentaire. ';
    case 'dance-duel':
      return 'Un seul job: salsa vs bachata. Invite clairement à voter en commentaire (un mot: salsa ou bachata). ';
    case 'weekly-stats':
      return 'Un seul job: prouver que la scène est vivante (chiffres), pas lister des soirées. ';
    default:
      return 'Un seul job: teaser utile, jamais l’agenda complet. ';
  }
}

const SHARED_RULES =
  'Instagram est un panneau + teaser, pas le produit. L’app (latingo.fr) a le reste. ' +
  'LatinGo est l’agenda TV de la scène SBK, pas un promoteur : tu ne vends pas une soirée, tu signales qu’elle existe. ' +
  'Jamais d’adresse, jamais de lien billetterie, jamais la liste complète des soirées. ' +
  'Première ligne = hook seul, ≤125 caractères, c’est tout ce qu’on lit avant “voir plus”. Ligne vide ensuite. ' +
  `Laisse le tag ${ORGA_TAG} tel quel à côté de chaque soirée citée (remplacement manuel). N’invente aucun @handle. ` +
  'Pas de markdown, pas d’astérisques. ' +
  'Aère : une ligne vide entre chaque bloc (hook / soirées / CTA / hashtags). ' +
  'Longueur: 70 à 200 mots, scannable — si ça fait un pavé, tu as échoué. ' +
  'Dernière ligne: exactement les cinq hashtags du message utilisateur, sans en ajouter.';

function systemFor(kind: CaptionContext['kind'], selection?: ThursdaySelection): string {
  if (kind === 'week-carousel') {
    return (
      'Tu écris la caption du carousel lundi LatinGo (agenda SBK Sud-Ouest). ' +
      SHARED_RULES +
      'Job unique: prouver que la semaine est pleine — 4 soirées sur N, le reste est dans l’app. ' +
      'Français, utile, local, un peu enjoué. 2 à 4 emojis (jamais plus de 5). ' +
      'N’ajoute pas les emojis déjà dans les titres : réécris le nom propre sans ces pictos. ' +
      'Accroche calendrier (Noël, rentrée, vacances…) seulement si ça colle. ' +
      'Structure: hook → ligne vide → une soirée par bloc (ligne vide entre chacune) → CTA dancers (latingo.fr) + invite à enregistrer le post (signet Instagram) pour le week-end → hashtags. ' +
      'Bait léger en commentaire du type “bachata ou salsa ce samedi ?” — curator, pas influenceur. ' +
      'Ne mixe pas un pitch organisateur dans ce post.'
    );
  }
  if (kind === 'spicy') {
    return (
      'Tu écris la caption d’une ALERTE SOIRÉE SPICY LatinGo. ' +
      SHARED_RULES +
      'Job unique: prestige d’une soirée OFFICIELLE — fiche créée et tenue à jour par l’orga dans LatinGo, pas un scraping. ' +
      'Le lecteur (danseur) doit le voir tout de suite. Les autres orgas doivent sentir le statut, la fiabilité, la portée — pas se faire descendre. ' +
      'Jalousie par le tampon officiel + la fiche juste + la lumière, jamais par le mépris. ' +
      'Français, pimenté, 2 à 4 emojis (jamais plus de 5). ' +
      'Structure: hook “officielle” → soirée (nom, ville, jour, OFFICIELLE, ' +
      ORGA_TAG +
      ') → CTA dancers vers latingo.fr → ligne séparée pour les orgas ' +
      '(ex. “Tes soirées méritent le tampon officiel. Rejoins LatinGo.”) sans email, sans formulaire, sans URL d’inscription. ' +
      'Deux publics, deux phrases. Ne noie pas l’orga dans le CTA danseur.'
    );
  }
  if (kind === 'stage') {
    return (
      'Tu écris la caption du post stages LatinGo (workshops / ateliers, pas des soirées). ' +
      SHARED_RULES +
      'Un seul job: signaler 3 stages du week-end (Thu–Dim) — curator, pas promoteur. ' +
      'Le PNG cover dit “Envie d’apprendre à danser ?” — le hook caption peut le reprendre ou parler d’apprendre, pas de fiesta. ' +
      'Dis “stage”, jamais “soirée”. N’invente aucun niveau (débutant / intermédiaire / avancé). ' +
      'Français, utile, local, semi-enthousiaste, sans emoji. ' +
      'Structure: hook → ligne vide → chaque stage sur son bloc (nom, ville, jour, ' +
      ORGA_TAG +
      ') → CTA dancers latingo.fr pour le reste → hashtags. ' +
      'Pas de pitch organisateur ici.'
    );
  }
  const job = selection
    ? thursdayJob(selection.variant, selection.meta.featuredDance, selection.meta.featuredArea)
    : 'Un seul job: teaser du week-end. ';
  return (
    'Tu écris la caption du post jeudi LatinGo (agenda SBK Pays Basque / Sud-Ouest). ' +
    SHARED_RULES +
    job +
    'Français, utile, local, semi-enthousiaste, sans emoji. ' +
    'Accroche calendrier seulement si ça colle naturellement. ' +
    'Structure: hook → ligne vide → soirées chacune sur leur bloc (ligne vide entre elles) si le variant en montre → CTA dancers latingo.fr → hashtags. ' +
    'Si duel / frontière: une question de vote en commentaire (un mot). ' +
    'Pas de pitch organisateur ici — ça, c’est le post spicy.'
  );
}

function userRules(kind: CaptionContext['kind']): string {
  const hashtagsNote =
    'Ne change pas #LatinGo ni #sbk. Les 3 suivants = 1 ville du post + 1 style + 1 région (#paysbasque, #euskadi, #landes, #bearn, ou une ville-région type #pau #dax #tarbes). ' +
    'Tu peux ajuster ville et région pour coller au post, pas trois villes au hasard.';
  if (kind === 'week-carousel') {
    return (
      'Longueur: 70 à 200 mots, aéré.\n' +
      'Hook ≤125 caractères, puis 4 soirées séparées par des lignes vides, puis “Enregistre ce post pour le week-end” + latingo.fr.\n' +
      hashtagsNote
    );
  }
  if (kind === 'spicy') {
    return (
      'Longueur: 70 à 200 mots, aéré.\n' +
      'Hook ≤125 caractères qui dit OFFICIELLE. CTA dancers et CTA orgas sur deux lignes distinctes.\n' +
      hashtagsNote
    );
  }
  if (kind === 'stage') {
    return (
      'Longueur: 70 à 200 mots, aéré.\n' +
      'Hook ≤125 caractères. Lignes vides entre les stages. Un job: apprendre / stages, pas les soirées.\n' +
      hashtagsNote
    );
  }
  return (
    'Longueur: 70 à 200 mots, aéré.\n' +
    'Hook ≤125 caractères. Lignes vides entre les soirées. Un job, pas trois.\n' +
    hashtagsNote
  );
}

export async function generateFeedCaption(context: CaptionContext): Promise<string> {
  const ref = context.referenceDate ?? new Date();
  const parisLabel = getParisDateLabel(ref);

  let userBlock = '';
  let hashtags = '#LatinGo #sbk #paysbasque #sudouest #sbk';
  let selection: ThursdaySelection | undefined;

  if (context.kind === 'week-carousel' && context.events) {
    const lines = context.events.map(formatEventLine).join('\n');
    userBlock =
      `Carousel hebdomadaire LatinGo (lundi–dimanche), date Paris ${parisLabel}.\n` +
      `Job: 4 soirées sur N — ne liste pas les autres.\n` +
      `Événements sur les slides:\n${lines}\n` +
      (context.extraOfficialCount
        ? `${context.extraOfficialCount} autre(s) soirée(s) officielle(s) hors slides : mentionne seulement qu’il en reste dans l’app.\n`
        : '');
    hashtags = feedHashtags(context.events);
  } else if (context.kind === 'spicy' && context.spicyEvent) {
    userBlock =
      `Post soirée spicy — événement officiel LatinGo.\n` + formatEventLine(context.spicyEvent);
    hashtags = feedHashtags([context.spicyEvent]);
  } else if (context.kind === 'stage' && context.events) {
    userBlock =
      `Post stages LatinGo (workshops, pas soirées), date Paris ${parisLabel}.\n` +
      `Cover PNG: Envie d'apprendre à danser ?\n` +
      `Stages sur les slides:\n${context.events.map(formatEventLine).join('\n')}`;
    if (typeof context.remaining === 'number' && context.remaining > 0) {
      userBlock += `\n+${context.remaining} autre(s) stage(s) hors slides : mentionne seulement qu’il en reste dans l’app.`;
    }
    hashtags = feedHashtags(context.events);
  } else if (context.kind === 'thursday' && context.selection) {
    selection = context.selection;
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
    hashtags = feedHashtags(
      selection.events,
      selection.meta.featuredDance,
      selection.meta.featuredArea
    );
  }

  const response = await getOpenAIClient().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemFor(context.kind, selection) },
      {
        role: 'user',
        content:
          `${userBlock}\n\n${userRules(context.kind)}\n` + `Dernière ligne obligatoire: ${hashtags}`,
      },
    ],
    max_tokens: 800,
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

/** Email helper: story order only. No Instagram caption. */
export function buildStoryEmailLines(stories: { event: MediaEvent; annulee: boolean }[]): string {
  const lines: string[] = [
    'Stories CE SOIR (ordre des pièces jointes) — pas de caption Instagram.',
    '',
  ];
  for (const { event, annulee } of stories) {
    const time = parseEventStartDatetime(event.start_datetime).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris',
    });
    lines.push(`· ${event.title} · ${event.city ?? ''} · ${time}${annulee ? ' · ANNULÉE' : ''}`);
  }
  return lines.join('\n');
}
