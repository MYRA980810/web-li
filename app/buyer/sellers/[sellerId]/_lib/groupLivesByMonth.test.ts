import { describe, expect, it } from 'vitest'
import { groupLivesByMonth } from './groupLivesByMonth'
import type { SellerPastLiveView } from './sellerProfileView'

function live(id: string, startedAt: string): SellerPastLiveView {
  return { id, title: `Live ${id}`, coverUrl: null, startedAt, durationMinutes: 30, peakViewers: 100 }
}

describe('groupLivesByMonth', () => {
  it('returns no groups for an empty list', () => {
    expect(groupLivesByMonth([])).toEqual([])
  })

  it('groups lives by calendar month, most recent month first', () => {
    const groups = groupLivesByMonth([
      live('a', '2026-10-05T18:00:00Z'),
      live('b', '2026-11-24T19:00:00Z'),
      live('c', '2026-11-02T19:00:00Z'),
    ])

    expect(groups.map((g) => g.label)).toEqual(['Noviembre 2026', 'Octubre 2026'])
    expect(groups[0]!.lives.map((l) => l.id)).toEqual(['b', 'c'])
    expect(groups[1]!.lives.map((l) => l.id)).toEqual(['a'])
  })

  it('sorts lives inside a month newest first regardless of input order', () => {
    const groups = groupLivesByMonth([
      live('old', '2026-11-01T19:00:00Z'),
      live('new', '2026-11-20T19:00:00Z'),
      live('mid', '2026-11-10T19:00:00Z'),
    ])
    expect(groups[0]!.lives.map((l) => l.id)).toEqual(['new', 'mid', 'old'])
  })

  it('uses Mexico City time to decide the month (UTC midnight edge)', () => {
    // 2026-11-01T03:00Z is still Oct 31, 21:00 in Mexico City.
    const groups = groupLivesByMonth([live('edge', '2026-11-01T03:00:00Z')])
    expect(groups[0]!.label).toBe('Octubre 2026')
  })

  it('separates the same month across different years', () => {
    const groups = groupLivesByMonth([live('a', '2025-11-10T19:00:00Z'), live('b', '2026-11-10T19:00:00Z')])
    expect(groups.map((g) => g.label)).toEqual(['Noviembre 2026', 'Noviembre 2025'])
  })

  it('pluralizes the live count label', () => {
    const groups = groupLivesByMonth([
      live('a', '2026-11-10T19:00:00Z'),
      live('b', '2026-11-11T19:00:00Z'),
      live('c', '2026-10-10T19:00:00Z'),
    ])
    expect(groups[0]!.countLabel).toBe('2 lives')
    expect(groups[1]!.countLabel).toBe('1 live')
  })
})
