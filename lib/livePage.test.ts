import { describe, expect, it } from 'vitest'
import { parseLivePage } from './livePage'

function live(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    sellerId: 'seller-1',
    title: `Live ${id}`,
    status: 'ENDED',
    agoraChannelId: null,
    thumbnailUrl: null,
    scheduledAt: null,
    startedAt: '2026-11-20T18:00:00Z',
    endedAt: '2026-11-20T19:00:00Z',
    peakViewers: 40,
    displayDurationSeconds: 3600,
    createdAt: '2026-11-19T10:00:00Z',
    ivsPlaybackUrl: null,
    categoryId: null,
    ...overrides,
  }
}

describe('parseLivePage', () => {
  it('parses a Spring page of lives', () => {
    const page = parseLivePage({
      content: [live('a'), live('b')],
      totalElements: 7,
      totalPages: 4,
      number: 0,
      size: 2,
    })
    expect(page).not.toBeNull()
    expect(page!.content.map((l) => l.id)).toEqual(['a', 'b'])
    expect(page!.totalElements).toBe(7)
    expect(page!.number).toBe(0)
    expect(page!.last).toBe(false)
  })

  it('derives `last` from number and totalPages when the flag is missing', () => {
    const page = parseLivePage({ content: [live('a')], totalElements: 3, totalPages: 2, number: 1, size: 2 })
    expect(page!.last).toBe(true)
  })

  it('treats an empty page as the last one', () => {
    const page = parseLivePage({ content: [], totalElements: 0, totalPages: 0, number: 0, size: 20 })
    expect(page!.content).toEqual([])
    expect(page!.last).toBe(true)
  })

  it('drops malformed items instead of failing the whole page', () => {
    const page = parseLivePage({
      content: [live('a'), null, { id: 42 }, live('b', { title: undefined })],
      totalElements: 4,
      totalPages: 1,
      number: 0,
      size: 20,
    })
    expect(page!.content.map((l) => l.id)).toEqual(['a'])
  })

  it('rejects a plain array (the un-paged response) and other malformed bodies', () => {
    expect(parseLivePage([live('a')])).toBeNull()
    expect(parseLivePage(null)).toBeNull()
    expect(parseLivePage({ content: [], totalPages: 0, number: 0, size: 20 })).toBeNull()
    expect(parseLivePage({ content: 'x', totalElements: 0, totalPages: 0, number: 0, size: 20 })).toBeNull()
    expect(parseLivePage({ content: [], totalElements: -1, totalPages: 0, number: 0, size: 20 })).toBeNull()
  })
})
