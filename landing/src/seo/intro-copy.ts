export function stylePageSummary(classTotal: number, soireeTotal: number): string {
  const parts: string[] = []
  if (classTotal > 0) {
    parts.push(`${classTotal} cours régulier${classTotal > 1 ? 's' : ''}`)
  }
  if (soireeTotal > 0) {
    parts.push(`${soireeTotal} soirée${soireeTotal > 1 ? 's' : ''} sur les 30 prochains jours`)
  }
  return parts.length > 0 ? `${parts.join(', ')}.` : ''
}