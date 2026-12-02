// View types for the buyer-facing seller profile. Shaped so backend mappers can
// feed them later; today they are filled from sellerProfileMocks.ts.

export type StarRating = 1 | 2 | 3 | 4 | 5

/** Count of reviews per star value, for the whole seller (not just the loaded page). */
export type RatingBreakdown = Record<StarRating, number>

export type SellerPastLiveView = {
  id: string
  title: string
  coverUrl: string | null
  /** ISO-8601 instant the live started. */
  startedAt: string
  durationMinutes: number
  viewCount: number
}

export type SellerUpcomingLiveView = {
  id: string
  title: string
  /** ISO-8601 instant the live is scheduled to start. */
  scheduledAt: string
}

export type SellerReviewView = {
  id: string
  authorName: string
  rating: StarRating
  comment: string
  /** ISO-8601 instant the review was written. */
  createdAt: string
  /** Title of the live the reviewer bought in; null when unknown. */
  purchasedInLiveTitle: string | null
}

export type BuyerSellerProfileView = {
  id: string
  name: string
  handle: string
  location: string
  photoUrl: string | null
  verified: boolean
  sellsOnlyInLives: boolean
  rating: number
  reviewCount: number
  livesCount: number
  ratingBreakdown: RatingBreakdown
  upcomingLive: SellerUpcomingLiveView | null
  /** Most recent first. */
  pastLives: SellerPastLiveView[]
  /** Most recent first. */
  reviews: SellerReviewView[]
}
