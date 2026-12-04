export const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=fr.latingo.app'

export const APP_STORE_URL = 'https://apps.apple.com/fr/app/latingo/id6783507682'

export const INSTAGRAM_URL = 'https://www.instagram.com/latingo.fr/'
export const FACEBOOK_URL =
  'https://www.facebook.com/profile.php?id=61590203503679'

export const CONTACT_EMAIL = 'contact@latingo.fr'

/** Apex host — App Links / teaser worker */
export const TEASER_ORIGIN = 'https://latingo.fr'

export function eventTeaserUrl(eventId: string, camp = 'landing'): string {
  const url = new URL(`/event/${eventId}`, TEASER_ORIGIN)
  url.searchParams.set('src', 'seo')
  url.searchParams.set('camp', camp)
  return url.toString()
}

export const WWW_ORIGIN = 'https://www.latingo.fr'