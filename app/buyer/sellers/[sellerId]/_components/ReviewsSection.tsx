'use client'

import { useCallback, useState } from 'react'
import type { RatingBreakdown, SellerReviewView } from '../_lib/sellerProfileView'
import { ReviewCard } from './ReviewCard'
import { ReviewsSheet } from './ReviewsSheet'
import { SectionHeader } from './SectionHeader'

export type ReviewsSectionProps = {
  sellerName: string
  /** Null when there are no reviews or the source failed. */
  rating: number | null
  /** 0 = no reviews; null = unknown. */
  reviewCount: number | null
  ratingBreakdown: RatingBreakdown | null
  /** Most recent first (first page only). */
  reviews: SellerReviewView[]
  now: number
}

const PREVIEW_SIZE = 3

export function ReviewsSection({ sellerName, rating, reviewCount, ratingBreakdown, reviews, now }: ReviewsSectionProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const closeSheet = useCallback(() => setSheetOpen(false), [])

  if (reviewCount === 0) {
    return (
      <section className="flex flex-col gap-3">
        <SectionHeader title="Reseñas" />
        <p className="text-[13px] text-(--ink-3)">Sin reseñas todavía</p>
      </section>
    )
  }

  // Unknown count with nothing loaded (lookups failed): hide the section.
  if (reviews.length === 0) return null

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader
        title="Reseñas"
        actionLabel={reviewCount !== null ? `Ver las ${reviewCount.toLocaleString('es-MX')}` : 'Ver todas'}
        onAction={() => setSheetOpen(true)}
      />
      <div className="flex flex-col gap-3">
        {reviews.slice(0, PREVIEW_SIZE).map((review) => (
          <ReviewCard key={review.id} review={review} now={now} />
        ))}
      </div>
      {sheetOpen && (
        <ReviewsSheet
          sellerName={sellerName}
          rating={rating}
          reviewCount={reviewCount}
          ratingBreakdown={ratingBreakdown}
          reviews={reviews}
          now={now}
          onClose={closeSheet}
        />
      )}
    </section>
  )
}
