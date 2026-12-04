import { describe, expect, it } from 'vitest'
import {
  formatDuration,
  formatRelativeDays,
  formatShortDate,
  formatStarLabel,
  formatPastLiveMeta,
  formatPeakViewers,
  starFills,
  upcomingDateParts,
} from './sellerProfileFormat'

describe('starFills', () => {
  it('fills whole stars and leaves the rest empty', () => {
    expect(starFills(4)).toEqual(['full', 'full', 'full', 'full', 'empty'])
    expect(starFills(5)).toEqual(['full', 'full', 'full', 'full', 'full'])
  })

  it('draws a half star for 0.5 steps', () => {
    expect(starFills(3.5)).toEqual(['full', 'full', 'full', 'half', 'empty'])
    expect(starFills(0.5)).toEqual(['half', 'empty', 'empty', 'empty', 'empty'])
  })

  it('snaps averages to the nearest half star and clamps to 0..5', () => {
    expect(starFills(4.62)).toEqual(['full', 'full', 'full', 'full', 'half'])
    expect(starFills(4.8)).toEqual(['full', 'full', 'full', 'full', 'full'])
    expect(starFills(-1)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty'])
    expect(starFills(9)).toEqual(['full', 'full', 'full', 'full', 'full'])
  })
})

describe('formatStarLabel', () => {
  it('reads whole and half ratings in Spanish', () => {
    expect(formatStarLabel(4)).toBe('4 de 5 estrellas')
    expect(formatStarLabel(4.5)).toBe('4.5 de 5 estrellas')
    expect(formatStarLabel(4.62)).toBe('4.5 de 5 estrellas')
  })
})

describe('formatShortDate', () => {
  it('formats day and short Spanish month in Mexico City time', () => {
    expect(formatShortDate('2026-11-24T19:00:00Z')).toBe('24 nov')
    // 03:00Z on Nov 1 is still Oct 31 in Mexico City.
    expect(formatShortDate('2026-11-01T03:00:00Z')).toBe('31 oct')
  })
})

describe('upcomingDateParts', () => {
  it('returns a padded day, upper-case month and a 12h time', () => {
    // 01:00Z on Dec 3 = 7:00 PM Dec 2 in Mexico City (UTC-6).
    expect(upcomingDateParts('2026-12-03T01:00:00Z')).toEqual({ day: '02', month: 'DIC', time: '7:00 PM' })
  })

  it('handles noon and midnight', () => {
    expect(upcomingDateParts('2026-12-02T18:30:00Z').time).toBe('12:30 PM')
    expect(upcomingDateParts('2026-12-02T06:05:00Z').time).toBe('12:05 AM')
  })
})

describe('formatRelativeDays', () => {
  const now = Date.parse('2026-11-27T18:00:00Z')

  it('says "Hoy" for the same day and "Ayer" for one day back', () => {
    expect(formatRelativeDays('2026-11-27T10:00:00Z', now)).toBe('Hoy')
    expect(formatRelativeDays('2026-11-26T10:00:00Z', now)).toBe('Ayer')
  })

  it('counts days, then weeks, then months', () => {
    expect(formatRelativeDays('2026-11-25T10:00:00Z', now)).toBe('Hace 2 días')
    expect(formatRelativeDays('2026-11-13T10:00:00Z', now)).toBe('Hace 2 semanas')
    expect(formatRelativeDays('2026-11-20T10:00:00Z', now)).toBe('Hace 1 semana')
    expect(formatRelativeDays('2026-09-20T10:00:00Z', now)).toBe('Hace 2 meses')
    expect(formatRelativeDays('2026-10-20T10:00:00Z', now)).toBe('Hace 1 mes')
  })

  it('clamps future dates to "Hoy"', () => {
    expect(formatRelativeDays('2026-11-29T10:00:00Z', now)).toBe('Hoy')
  })
})

describe('formatDuration / formatPeakViewers / formatPastLiveMeta', () => {
  it('formats minutes and hours', () => {
    expect(formatDuration(38)).toBe('38 min')
    expect(formatDuration(60)).toBe('1 h')
    expect(formatDuration(95)).toBe('1 h 35 min')
  })

  it('formats peak viewer counts with es-MX grouping', () => {
    expect(formatPeakViewers(600)).toBe('600 espectadores')
    expect(formatPeakViewers(1)).toBe('1 espectador')
    expect(formatPeakViewers(12400)).toBe('12,400 espectadores')
  })

  it('joins the date with the viewers only when they are known', () => {
    expect(formatPastLiveMeta({ startedAt: '2026-11-24T20:00:00Z', peakViewers: 120 })).toBe('24 nov · 120 espectadores')
    expect(formatPastLiveMeta({ startedAt: '2026-11-24T20:00:00Z', peakViewers: null })).toBe('24 nov')
  })
})
