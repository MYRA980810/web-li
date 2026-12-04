// Pure mappers from `GET /api/lives?sellerId=&status=&page=&size=` (PR E #53)
// to the seller profile live views. Isomorphic: also used by the client when
// the past lives sheet loads more pages.

import type { LiveResponse } from '@/lib/liveActions'
import type { LivePage } from '@/lib/livePage'
import type { SellerPastLivesView, SellerPastLiveView, SellerUpcomingLiveView } from './sellerProfileView'

const MINUTE_MS = 60_000

/** Past lives per request: page 0 feeds the carousel and the sheet, whose
 * "Cargar más" requests the following pages (backend max 100). */
export const PAST_LIVES_PAGE_SIZE = 20

function validDate(value: string | null | undefined): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

/** Real duration (endedAt − startedAt). `displayDurationSeconds` is the planned
 * length set at creation, not what was broadcast, so it is never used here. */
function durationMinutes(live: LiveResponse): number | null {
  if (!validDate(live.startedAt) || !validDate(live.endedAt)) return null
  const ms = Date.parse(live.endedAt) - Date.parse(live.startedAt)
  return ms >= 0 ? ms / MINUTE_MS : null
}

/** Null when the live has no usable date (it cannot be placed in time). */
export function toSellerPastLiveView(live: LiveResponse): SellerPastLiveView | null {
  const startedAt = [live.startedAt, live.endedAt, live.scheduledAt].find(validDate)
  if (!startedAt) return null
  const peak = live.peakViewers
  return {
    id: live.id,
    title: live.title,
    coverUrl: live.thumbnailUrl,
    startedAt,
    durationMinutes: durationMinutes(live),
    peakViewers: Number.isFinite(peak) && peak >= 0 ? peak : null,
  }
}

export function toSellerPastLiveViews(lives: readonly LiveResponse[]): SellerPastLiveView[] {
  return lives.map(toSellerPastLiveView).filter((live): live is SellerPastLiveView => live !== null)
}

/** First page of ENDED lives → section view. Null (section hidden) when the
 * request failed or nothing is showable; the count is the page totalElements. */
export function toSellerPastLivesView(page: LivePage | null): SellerPastLivesView | null {
  if (!page) return null
  const items = toSellerPastLiveViews(page.content)
  if (items.length === 0) return null
  return { items, totalCount: page.totalElements, nextPage: page.last ? null : page.number + 1 }
}

/** The backend sorts SCHEDULED lives soonest first with undated ones last, so
 * the first dated one is the next live. */
export function selectUpcomingLive(lives: readonly LiveResponse[] | null): SellerUpcomingLiveView | null {
  const next = lives?.find((live) => live.status === 'SCHEDULED' && validDate(live.scheduledAt))
  if (!next || !next.scheduledAt) return null
  return { id: next.id, title: next.title, scheduledAt: next.scheduledAt }
}
