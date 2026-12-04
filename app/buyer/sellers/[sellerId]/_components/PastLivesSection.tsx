'use client'

import { useCallback, useRef, useState } from 'react'
import { getSellerLivesPage } from '@/lib/liveActions'
import { PAST_LIVES_PAGE_SIZE, toSellerPastLiveViews } from '../_lib/sellerLivesMappers'
import type { SellerPastLivesView, SellerPastLiveView } from '../_lib/sellerProfileView'
import { PastLiveCard } from './PastLiveCard'
import { PastLivesSheet } from './PastLivesSheet'
import { SectionHeader } from './SectionHeader'

export type PastLivesSectionProps = {
  sellerId: string
  sellerName: string
  /** First page of ENDED lives; null hides the section. */
  pastLives: SellerPastLivesView | null
}

const CAROUSEL_SIZE = 6

/** Appends a page, skipping lives already loaded (a live ending between two
 * requests shifts the server order by one). */
function appendNew(current: SellerPastLiveView[], next: SellerPastLiveView[]): SellerPastLiveView[] {
  const seen = new Set(current.map((live) => live.id))
  return [...current, ...next.filter((live) => !seen.has(live.id))]
}

export function PastLivesSection({ sellerId, sellerName, pastLives }: PastLivesSectionProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [lives, setLives] = useState(pastLives?.items ?? [])
  const [totalCount, setTotalCount] = useState(pastLives?.totalCount ?? 0)
  const [nextPage, setNextPage] = useState(pastLives?.nextPage ?? null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const loadingRef = useRef(false)

  const closeSheet = useCallback(() => setSheetOpen(false), [])

  const loadMore = useCallback(async () => {
    if (loadingRef.current || nextPage === null) return
    loadingRef.current = true
    setLoadingMore(true)
    setLoadError(false)
    let result: Awaited<ReturnType<typeof getSellerLivesPage>> | null = null
    try {
      result = await getSellerLivesPage(sellerId, 'ENDED', nextPage, PAST_LIVES_PAGE_SIZE)
    } catch {
      // The server action call itself can reject (network drop, deploy skew):
      // fall through to the retry UI instead of leaving the button stuck.
    } finally {
      loadingRef.current = false
      setLoadingMore(false)
    }
    if (!result?.ok) {
      setLoadError(true)
      return
    }
    const { page } = result
    setLives((current) => appendNew(current, toSellerPastLiveViews(page.content)))
    setTotalCount(page.totalElements)
    setNextPage(page.last ? null : page.number + 1)
  }, [nextPage, sellerId])

  if (lives.length === 0) return null

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Lives realizados" actionLabel={`Ver los ${totalCount}`} onAction={() => setSheetOpen(true)} />
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 scrollbar-hide">
        {lives.slice(0, CAROUSEL_SIZE).map((live) => (
          <PastLiveCard key={live.id} live={live} />
        ))}
      </div>
      {sheetOpen && (
        <PastLivesSheet
          sellerName={sellerName}
          livesCount={totalCount}
          lives={lives}
          hasMore={nextPage !== null}
          loadingMore={loadingMore}
          loadError={loadError}
          onLoadMore={loadMore}
          onClose={closeSheet}
        />
      )}
    </section>
  )
}
