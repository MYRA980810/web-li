'use client'

import { useMemo, useState } from 'react'
import { filterReviews, ratingDistribution, reviewFilterOptions, type ReviewFilter } from '../_lib/reviewFilters'
import type { RatingBreakdown, SellerReviewView } from '../_lib/sellerProfileView'
import { ReviewCard } from './ReviewCard'
import { SellerSheet } from './SellerSheet'
import { StarRow } from './SellerProfileIcons'

export type ReviewsSheetProps = {
  sellerName: string
  rating: number | null
  reviewCount: number | null
  /** Null hides the distribution and the filter chips (their counts are unknown). */
  ratingBreakdown: RatingBreakdown | null
  reviews: SellerReviewView[]
  now: number
  onClose: () => void
}

// TODO(pagination): only the first page of GET /api/sellers/{id}/reviews is
// loaded, so the list and the filters cover those reviews, not all of them.
export function ReviewsSheet({ sellerName, rating, reviewCount, ratingBreakdown, reviews, now, onClose }: ReviewsSheetProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all')

  const distribution = useMemo(() => (ratingBreakdown ? ratingDistribution(ratingBreakdown) : null), [ratingBreakdown])
  const options = useMemo(() => (ratingBreakdown ? reviewFilterOptions(ratingBreakdown) : null), [ratingBreakdown])
  const visible = useMemo(() => filterReviews(reviews, filter), [reviews, filter])

  const title = reviewCount !== null ? `Reseñas · ${reviewCount.toLocaleString('es-MX')}` : 'Reseñas'
  const showSummary = rating !== null || distribution !== null

  return (
    <SellerSheet title={title} subtitle={sellerName} onClose={onClose}>
      {showSummary && (
        <div className="flex items-center gap-5 rounded-2xl border border-(--line) bg-white/[0.03] p-4">
          {rating !== null && (
            <div className="flex shrink-0 flex-col items-center gap-1">
              <span className="font-display font-extrabold text-[44px] leading-none text-(--ink-0)">{rating.toFixed(1)}</span>
              <StarRow rating={rating} size={12} />
              {reviewCount !== null && (
                <span className="text-[11px] text-(--ink-3)">{reviewCount.toLocaleString('es-MX')} reseñas</span>
              )}
            </div>
          )}
          {distribution && (
            <ul className="flex min-w-0 flex-1 flex-col gap-1.5" aria-label="Distribución de calificaciones">
              {distribution.map((row) => (
                <li key={row.stars} className="flex items-center gap-2 text-[11px] text-(--ink-3)">
                  <span className="w-5 shrink-0 font-mono">{row.stars}★</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full bg-brand-400" style={{ width: `${row.percent}%` }} />
                  </span>
                  <span className="w-8 shrink-0 text-right font-mono">{row.percent}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {options && (
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-hide" role="group" aria-label="Filtrar reseñas">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              aria-pressed={filter === option.id}
              className={`category-pill${filter === option.id ? ' active' : ''}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="py-8 text-center text-[13px] text-(--ink-3)">No hay reseñas con este filtro.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((review) => (
            <ReviewCard key={review.id} review={review} now={now} />
          ))}
        </div>
      )}
    </SellerSheet>
  )
}
