// Pure, framework-free formatters for the seller profile. Dates are rendered in
// a fixed time zone so server and client output match (no hydration drift).

export const SELLER_PROFILE_TIME_ZONE = 'America/Mexico_City'

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
const MONTHS_LONG = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

const DAY_MS = 86_400_000

const zonedFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: SELLER_PROFILE_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
})

export type ZonedParts = { year: number; month: number; day: number; hour: number; minute: number }

/** Calendar parts of an instant in Mexico City time. `month` is 1-12. */
export function zonedParts(input: string | number): ZonedParts {
  const parts = zonedFormatter.formatToParts(new Date(input))
  const pick = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return { year: pick('year'), month: pick('month'), day: pick('day'), hour: pick('hour') % 24, minute: pick('minute') }
}

/** "Noviembre 2026" */
export function formatMonthYear(year: number, month: number): string {
  return `${MONTHS_LONG[month - 1] ?? ''} ${year}`
}

/** "24 nov" */
export function formatShortDate(iso: string): string {
  const { day, month } = zonedParts(iso)
  return `${day} ${MONTHS_SHORT[month - 1] ?? ''}`
}

export type UpcomingDateParts = { day: string; month: string; time: string }

/** { day: "02", month: "DIC", time: "7:00 PM" } */
export function upcomingDateParts(iso: string): UpcomingDateParts {
  const { day, month, hour, minute } = zonedParts(iso)
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  const suffix = hour < 12 ? 'AM' : 'PM'
  return {
    day: String(day).padStart(2, '0'),
    month: (MONTHS_SHORT[month - 1] ?? '').slice(0, 3).toUpperCase(),
    time: `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`,
  }
}

function calendarDayIndex(input: string | number): number {
  const { year, month, day } = zonedParts(input)
  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS)
}

/** "Hoy", "Ayer", "Hace 3 días", "Hace 2 semanas", "Hace 1 mes". `now` is injected for determinism. */
export function formatRelativeDays(iso: string, now: number): string {
  const days = Math.max(0, calendarDayIndex(now) - calendarDayIndex(iso))
  if (days === 0) return 'Hoy'
  if (days === 1) return 'Ayer'
  if (days < 7) return `Hace ${days} días`
  if (days < 30) {
    const weeks = Math.floor(days / 7)
    return weeks === 1 ? 'Hace 1 semana' : `Hace ${weeks} semanas`
  }
  if (days < 365) {
    const months = Math.floor(days / 30)
    return months === 1 ? 'Hace 1 mes' : `Hace ${months} meses`
  }
  const years = Math.floor(days / 365)
  return years === 1 ? 'Hace 1 año' : `Hace ${years} años`
}

/** 38 → "38 min", 60 → "1 h", 95 → "1 h 35 min" */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes))
  if (total < 60) return `${total} min`
  const hours = Math.floor(total / 60)
  const rest = total % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

export type StarFill = 'full' | 'half' | 'empty'

/** Rating snapped to the nearest half star, clamped to 0..5. */
function snapToHalfStar(rating: number): number {
  return Math.min(5, Math.max(0, Math.round(rating * 2) / 2))
}

/** Fill of each of the 5 stars: 3.5 → full ×3, half, empty. */
export function starFills(rating: number): StarFill[] {
  const snapped = snapToHalfStar(rating)
  return [1, 2, 3, 4, 5].map((n) => (snapped >= n ? 'full' : snapped >= n - 0.5 ? 'half' : 'empty'))
}

/** 4.5 → "4.5 de 5 estrellas" */
export function formatStarLabel(rating: number): string {
  return `${snapToHalfStar(rating)} de 5 estrellas`
}

/** 600 → "600 espectadores", 1 → "1 espectador" */
export function formatPeakViewers(count: number): string {
  return count === 1 ? '1 espectador' : `${count.toLocaleString('es-MX')} espectadores`
}

/** "24 nov · 120 espectadores", or just "24 nov" when the viewers are unknown. */
export function formatPastLiveMeta(live: { startedAt: string; peakViewers: number | null }): string {
  const date = formatShortDate(live.startedAt)
  return live.peakViewers === null ? date : `${date} · ${formatPeakViewers(live.peakViewers)}`
}
