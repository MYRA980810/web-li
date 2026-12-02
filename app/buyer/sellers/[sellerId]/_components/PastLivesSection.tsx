'use client'

import { useCallback, useState } from 'react'
import type { SellerPastLiveView } from '../_lib/sellerProfileView'
import { PastLiveCard } from './PastLiveCard'
import { PastLivesSheet } from './PastLivesSheet'
import { SectionHeader } from './SectionHeader'

export type PastLivesSectionProps = {
  sellerName: string
  livesCount: number
  /** Most recent first. */
  lives: SellerPastLiveView[]
}

const CAROUSEL_SIZE = 6

export function PastLivesSection({ sellerName, livesCount, lives }: PastLivesSectionProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const closeSheet = useCallback(() => setSheetOpen(false), [])

  if (lives.length === 0) return null

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Lives realizados" actionLabel={`Ver los ${livesCount}`} onAction={() => setSheetOpen(true)} />
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 scrollbar-hide">
        {lives.slice(0, CAROUSEL_SIZE).map((live) => (
          <PastLiveCard key={live.id} live={live} />
        ))}
      </div>
      {sheetOpen && <PastLivesSheet sellerName={sellerName} livesCount={livesCount} lives={lives} onClose={closeSheet} />}
    </section>
  )
}
