'use client'

import { useCallback, useState } from 'react'
import type { RatingBreakdown, SellerReviewView } from '../_lib/sellerProfileView'
import { ReviewCard } from './ReviewCard'
import { ReviewsSheet } from './ReviewsSheet'
import { SectionHeader } from './SectionHeader'

export type ReviewsSectionProps = {
  sellerName: string
  rating: number
  reviewCount: number
  ratingBreakdown: RatingBreakdown
  /** Most recent first. */
  reviews: SellerReviewView[]
  now: number
}

const PREVIEW_SIZE = 3

export function ReviewsSection({ sellerName, rating, reviewCount, ratingBreakdown, reviews, now }: ReviewsSectionProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const closeSheet = useCallback(() => setSheetOpen(false), [])

  if (reviews.length === 0) return null

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader
        title="Reseñas"
        actionLabel={`Ver las ${reviewCount.toLocaleString('es-MX')}`}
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
