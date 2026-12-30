export type Partner = {
  id: string
  name: string
  url: string
}

export const LATINO_DAX_FESTIVAL: Partner = {
  id: 'latino-dax-festival',
  name: 'Latino Dax Festival',
  url: 'https://www.latinodaxfestival.fr/',
}

export const HERENCIA_DANCE: Partner = {
  id: 'herencia-dance',
  name: 'Herencia Dance Experience',
  url: 'https://www.herenciadance.fr/',
}

export const HOMEPAGE_PARTNERS: Partner[] = [LATINO_DAX_FESTIVAL, HERENCIA_DANCE]

function fold(value: string): string {
  return value.normalize('NFKC').toLowerCase()
}

/** Official festival editions only — not the pre-soirées that mention the festival. */
export function partnerForEvent(event: { title: string }): Partner | null {
  const title = fold(event.title)
  if (!title.includes('latino dax festival')) return null
  if (title.includes('pré-soirée') || title.includes('pre-soiree') || title.includes('pre-soirée')) {
    return null
  }
  return LATINO_DAX_FESTIVAL
}

export function partnerForSchool(schoolName: string | null | undefined): Partner | null {
  if (!schoolName?.trim()) return null
  return fold(schoolName).includes('herencia') ? HERENCIA_DANCE : null
}
