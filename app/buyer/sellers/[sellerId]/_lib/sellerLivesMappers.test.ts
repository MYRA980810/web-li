import { describe, expect, it } from 'vitest'
import type { LiveResponse } from '@/lib/liveActions'
import type { LivePage } from '@/lib/livePage'
import { selectUpcomingLive, toSellerPastLiveView, toSellerPastLivesView } from './sellerLivesMappers'

function live(overrides: Partial<LiveResponse> = {}): LiveResponse {
  return {
    id: 'live-1',
    sellerId: 'seller-1',
    title: 'Skincare coreano',
    status: 'ENDED',
    agoraChannelId: null,
    thumbnailUrl: 'https://res.cloudinary.com/demo/live-1.jpg',
    scheduledAt: '2026-11-20T17:30:00Z',
    startedAt: '2026-11-20T18:00:00Z',
    endedAt: '2026-11-20T19:35:00Z',
    peakViewers: 120,
    displayDurationSeconds: 3600,
    createdAt: '2026-11-19T10:00:00Z',
    ivsPlaybackUrl: null,
    categoryId: null,
    ...overrides,
  }
}

function page(content: LiveResponse[], overrides: Partial<LivePage> = {}): LivePage {
  return { content, totalElements: content.length, totalPages: 1, number: 0, size: 20, last: true, ...overrides }
}

describe('toSellerPastLiveView', () => {
  it('maps cover, start, real duration and peak viewers', () => {
    expect(toSellerPastLiveView(live())).toEqual({
      id: 'live-1',
      title: 'Skincare coreano',
      coverUrl: 'https://res.cloudinary.com/demo/live-1.jpg',
      startedAt: '2026-11-20T18:00:00Z',
      durationMinutes: 95,
      peakViewers: 120,
    })
  })

  it('leaves duration unknown without both timestamps (never the planned display duration)', () => {
    expect(toSellerPastLiveView(live({ endedAt: null }))?.durationMinutes).toBeNull()
    expect(toSellerPastLiveView(live({ endedAt: '2026-11-20T17:00:00Z' }))?.durationMinutes).toBeNull()
  })

  it('falls back to endedAt, then scheduledAt, for the date of a live that never started', () => {
    expect(toSellerPastLiveView(live({ startedAt: null }))?.startedAt).toBe('2026-11-20T19:35:00Z')
    expect(toSellerPastLiveView(live({ startedAt: null, endedAt: null }))?.startedAt).toBe('2026-11-20T17:30:00Z')
  })

  it('drops a live with no usable date', () => {
    expect(toSellerPastLiveView(live({ startedAt: null, endedAt: null, scheduledAt: null }))).toBeNull()
    expect(toSellerPastLiveView(live({ startedAt: 'not-a-date', endedAt: null, scheduledAt: null }))).toBeNull()
  })

  it('hides an invalid viewer count instead of showing 0', () => {
    expect(toSellerPastLiveView(live({ peakViewers: Number.NaN }))?.peakViewers).toBeNull()
    expect(toSellerPastLiveView(live({ peakViewers: -1 }))?.peakViewers).toBeNull()
  })
})

describe('toSellerPastLivesView', () => {
  it('uses the page totalElements as the count and exposes the next page', () => {
    const view = toSellerPastLivesView(page([live()], { totalElements: 31, totalPages: 2, last: false }))
    expect(view).toEqual({ items: [expect.objectContaining({ id: 'live-1' })], totalCount: 31, nextPage: 1 })
  })

  it('has no next page on the last page', () => {
    expect(toSellerPastLivesView(page([live()]))?.nextPage).toBeNull()
  })

  it('is null when the request failed or there are no past lives (section hidden)', () => {
    expect(toSellerPastLivesView(null)).toBeNull()
    expect(toSellerPastLivesView(page([]))).toBeNull()
    expect(toSellerPastLivesView(page([live({ startedAt: null, endedAt: null, scheduledAt: null })]))).toBeNull()
  })
})

describe('selectUpcomingLive', () => {
  it('picks the first live with a schedule date', () => {
    const upcoming = selectUpcomingLive([
      live({ id: 'a', status: 'SCHEDULED', scheduledAt: '2026-12-05T01:00:00Z' }),
      live({ id: 'b', status: 'SCHEDULED', scheduledAt: '2026-12-09T01:00:00Z' }),
    ])
    expect(upcoming).toEqual({ id: 'a', title: 'Skincare coreano', scheduledAt: '2026-12-05T01:00:00Z' })
  })

  it('skips lives without a (valid) date and non-scheduled lives', () => {
    const upcoming = selectUpcomingLive([
      live({ id: 'x', status: 'SCHEDULED', scheduledAt: null }),
      live({ id: 'y', status: 'SCHEDULED', scheduledAt: 'nope' }),
      live({ id: 'z', status: 'LIVE', scheduledAt: '2026-12-05T01:00:00Z' }),
      live({ id: 'b', status: 'SCHEDULED', scheduledAt: '2026-12-09T01:00:00Z' }),
    ])
    expect(upcoming?.id).toBe('b')
  })

  it('is null when there is none or the request failed', () => {
    expect(selectUpcomingLive([])).toBeNull()
    expect(selectUpcomingLive(null)).toBeNull()
  })
})
