const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const SPECIALTIES = {
  GERIATRA: 'Geriatria',
  PEDIATRA: 'Pediatria',
  CARDIOLOGISTA: 'Cardiologia',
  CLINICO_GERAL: 'Clínica Geral',
}

/** "2026-11-30" + "14:30:00" → "30 de nov de 2026, às 14h30" */
export function formatDateTime(date, time) {
  const [y, m, d] = (date ?? '').split('-').map(Number)
  if (!y || !m || !d) return ''
  const [hh = '00', mm = '00'] = (time ?? '').split(':')
  const datePart = `${d} de ${MONTHS[m - 1]} de ${y}`
  return time ? `${datePart}, às ${hh.padStart(2, '0')}h${mm.padStart(2, '0')}` : datePart
}

/** Data em formato ISO legível por máquina, para o elemento <time>. */
export function isoDateTime(date, time) {
  return time ? `${date}T${time.slice(0, 5)}` : date
}

/** "GERIATRA" → "Geriatria" */
export function formatSpecialty(value = '') {
  if (SPECIALTIES[value]) return SPECIALTIES[value]
  const s = value.replace(/_/g, ' ').toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}
