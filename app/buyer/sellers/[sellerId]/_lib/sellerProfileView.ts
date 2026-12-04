// View types for the buyer-facing seller profile. Filled by sellerProfileMappers.ts
// from GET /api/sellers/{id}/profile and /reviews, and by sellerLivesMappers.ts
// from GET /api/lives?sellerId= (PR E #53).

export type StarRating = 1 | 2 | 3 | 4 | 5

/** Count of reviews per star value, for the whole seller (not just the loaded page). */
export type RatingBreakdown = Record<StarRating, number>

export type SellerPastLiveView = {
  id: string
  title: string
  coverUrl: string | null
  /** ISO-8601 instant the live started (endedAt / scheduledAt when it never started). */
  startedAt: string
  /** Real broadcast length; null when unknown (hidden). */
  durationMinutes: number | null
  /** Peak concurrent viewers (LiveResponse has no total view count); null hides it. */
  peakViewers: number | null
}

/** First page of past lives; the section is hidden when this is null. */
export type SellerPastLivesView = {
  /** Most recent first. */
  items: SellerPastLiveView[]
  /** All ENDED lives of the seller (page totalElements). */
  totalCount: number
  /** 0-based page to request next; null when everything is loaded. */
  nextPage: number | null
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
  /** 0.5 to 5 in 0.5 steps (backend `overallRating`). */
  rating: number
  /** Null when the reviewer left no comment. */
  comment: string | null
  /** ISO-8601 instant the review was written. */
  createdAt: string
  /** Title of the live the reviewer bought in; null for store purchases or when unknown. */
  purchasedInLiveTitle: string | null
}

/** Store link state. 'paused' stays linkable (visible store, no purchases);
 * deactivated/suspended are shown as unavailable with no link. */
export type SellerStoreStatus = 'open' | 'paused' | 'deactivated' | 'suspended'

export type SellerStoreView = {
  name: string
  status: SellerStoreStatus
  /** Store page route; null when the store cannot be opened. */
  href: string | null
}

/** Initial Follow state; null hides the button (unknown status/count, or the
 * viewer is this seller). */
export type SellerFollowView = {
  following: boolean
  followerCount: number
}

// Nullable numbers mean "unknown" (their backend lookup failed): hide them,
// never render them as 0.
export type BuyerSellerProfileView = {
  id: string
  name: string
  /** No backend field yet: always null today. */
  handle: string | null
  location: string | null
  photoUrl: string | null
  verified: boolean
  sellsOnlyInLives: boolean
  /** Null when there are no reviews (reviewCount 0) or the source failed. */
  rating: number | null
  /** 0 = no reviews; null = unknown. */
  reviewCount: number | null
  livesCount: number | null
  ratingBreakdown: RatingBreakdown | null
  followersCount: number | null
  follow: SellerFollowView | null
  store: SellerStoreView | null
  upcomingLive: SellerUpcomingLiveView | null
  pastLives: SellerPastLivesView | null
  /** Most recent first. */
  reviews: SellerReviewView[]
}
