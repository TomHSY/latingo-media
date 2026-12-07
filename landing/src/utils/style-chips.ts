const CHIP_CLASSES: Record<string, string> = {
  salsa: 'bg-coral/20 text-coral',
  bachata: 'bg-[#FFB830]/20 text-[#FFB830]',
  kizomba: 'bg-purple-500/20 text-purple-300',
  semba: 'bg-emerald-500/20 text-emerald-300',
  zouk: 'bg-blue-500/20 text-blue-300',
  tango: 'bg-rose-400/20 text-rose-300',
  'tango argentin': 'bg-rose-400/20 text-rose-300',
  wcs: 'bg-sky-500/20 text-sky-300',
  'west coast': 'bg-sky-500/20 text-sky-300',
  'west coast swing': 'bg-sky-500/20 text-sky-300',
  rock: 'bg-orange-500/20 text-orange-300',
}

function normalizeStyleKey(label: string): string {
  return label
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
    .toLowerCase()
}

export function styleChipClass(label: string): string {
  const key = normalizeStyleKey(label)
  if (CHIP_CLASSES[key]) return CHIP_CLASSES[key]
  if (key.includes('salsa')) return CHIP_CLASSES.salsa
  if (key.includes('bachata')) return CHIP_CLASSES.bachata
  if (key.includes('kizomba')) return CHIP_CLASSES.kizomba
  if (key.includes('tango')) return CHIP_CLASSES.tango
  if (key.includes('zouk')) return CHIP_CLASSES.zouk
  if (key.includes('semba')) return CHIP_CLASSES.semba
  if (key.includes('west coast') || key === 'wcs') return CHIP_CLASSES.wcs
  if (key.includes('rock')) return CHIP_CLASSES.rock
  return 'bg-surface border border-butter/40 text-butter'
}

/** Filled chip for style switcher (current page) */
export function styleSwitcherActiveClass(slug: string): string {
  const map: Record<string, string> = {
    salsa: 'bg-coral text-white border-coral',
    bachata: 'bg-[#FFB830] text-background border-[#FFB830]',
    kizomba: 'bg-purple-500 text-white border-purple-500',
  }
  return map[slug] ?? 'bg-coral text-white border-coral'
}

export function styleSwitcherIdleClass(slug: string): string {
  const map: Record<string, string> = {
    salsa: 'border-coral/60 text-coral hover:bg-coral/10',
    bachata: 'border-[#FFB830]/60 text-[#FFB830] hover:bg-[#FFB830]/10',
    kizomba: 'border-purple-400/60 text-purple-300 hover:bg-purple-500/10',
  }
  return map[slug] ?? 'border-border text-butter hover:border-hot/50'
}