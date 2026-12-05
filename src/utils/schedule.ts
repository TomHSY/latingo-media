import { getParisDateTime } from './paris-time';

/** Tuesday 15:00–18:00 Europe/Paris — weekly carousel (target 16:00) */
export function shouldRunCarousel(reference = new Date()): boolean {
  const { weekday, hour } = getParisDateTime(reference);
  return weekday === 'Tue' && hour >= 15 && hour <= 18;
}

/** Monday 15:00–18:00 Europe/Paris — weekend podium story (target 16:00) */
export function shouldRunWeekendPodium(reference = new Date()): boolean {
  const { weekday, hour } = getParisDateTime(reference);
  return weekday === 'Mon' && hour >= 15 && hour <= 18;
}

/** CE SOIR stories: Thu/Fri 15:00–18:00 (target 16:00), Sat 10:00–14:00 (target 12:00) */
export function shouldRunStories(reference = new Date()): boolean {
  const { weekday, hour } = getParisDateTime(reference);
  if (weekday === 'Thu' || weekday === 'Fri') {
    return hour >= 15 && hour <= 18;
  }
  if (weekday === 'Sat') {
    return hour >= 10 && hour <= 14;
  }
  return false;
}

/** Same window as Thursday stories — combined pack includes the feed lens */
export function shouldRunThursdayPack(reference = new Date()): boolean {
  const { weekday, hour } = getParisDateTime(reference);
  return weekday === 'Thu' && hour >= 15 && hour <= 18;
}

/** Wednesday 18:00–22:00 Europe/Paris — Thursday lens preview render only */
export function shouldRunThursdayPreview(reference = new Date()): boolean {
  const { weekday, hour } = getParisDateTime(reference);
  return weekday === 'Wed' && hour >= 18 && hour <= 22;
}

/** Thursday 10:00–18:00 Europe/Paris — manual publish window guard (optional local check) */
export function shouldRunThursdayPublish(reference = new Date()): boolean {
  const { weekday, hour } = getParisDateTime(reference);
  return weekday === 'Thu' && hour >= 10 && hour <= 18;
}
