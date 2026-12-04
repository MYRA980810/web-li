import { reviewStarBucket } from './sellerProfileMappers'
import type { RatingBreakdown, SellerReviewView, StarRating } from './sellerProfileView'

export type ReviewFilter = 'all' | '5' | '4' | '3-or-less'

export type ReviewFilterOption = { id: ReviewFilter; label: string; count: number }

export type RatingDistributionRow = { stars: StarRating; count: number; percent: number }

const STARS_DESC: StarRating[] = [5, 4, 3, 2, 1]

/** Half-star ratings use the same bucket as the backend breakdown (4.5 → 5★),
 * so a chip's count matches the reviews it shows. */
function matchesFilter(overallRating: number, filter: ReviewFilter): boolean {
  const rating = reviewStarBucket(overallRating)
  switch (filter) {
    case 'all':
      return true
    case '5':
      return rating === 5
    case '4':
      return rating === 4
    case '3-or-less':
      return rating <= 3
  }
}

export function filterReviews(reviews: readonly SellerReviewView[], filter: ReviewFilter): SellerReviewView[] {
  return reviews.filter((r) => matchesFilter(r.rating, filter))
}

function totalReviews(breakdown: RatingBreakdown): number {
  return STARS_DESC.reduce((sum, stars) => sum + breakdown[stars], 0)
}

/** Histogram rows from 5★ to 1★ with whole-number percents of the total. */
export function ratingDistribution(breakdown: RatingBreakdown): RatingDistributionRow[] {
  const total = totalReviews(breakdown)
  return STARS_DESC.map((stars) => ({
    stars,
    count: breakdown[stars],
    percent: total === 0 ? 0 : Math.round((breakdown[stars] / total) * 100),
  }))
}

/** Filter chips with counts taken from the whole-seller breakdown. */
export function reviewFilterOptions(breakdown: RatingBreakdown): ReviewFilterOption[] {
  const lowCount = breakdown[3] + breakdown[2] + breakdown[1]
  const total = totalReviews(breakdown)
  return [
    { id: 'all', label: `Todas · ${total}`, count: total },
    { id: '5', label: `5★ · ${breakdown[5]}`, count: breakdown[5] },
    { id: '4', label: `4★ · ${breakdown[4]}`, count: breakdown[4] },
    { id: '3-or-less', label: `3★ o menos · ${lowCount}`, count: lowCount },
  ]
}
