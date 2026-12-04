// Pure mappers from the public seller endpoints (GET /api/sellers/{id}/profile,
// /reviews and the store lookup by slug) to the seller profile view. Unknown
// values (null from a failed backend lookup) stay null so the UI hides them.

import type {
  SellerProfileResponse,
  SellerReviewResponse,
  StoreLookupResult,
} from '@/lib/buyerStoreActions'
import type {
  BuyerSellerProfileView,
  RatingBreakdown,
  SellerFollowView,
  SellerPastLivesView,
  SellerReviewView,
  SellerStoreView,
  SellerUpcomingLiveView,
  StarRating,
} from './sellerProfileView'

const GENERIC_SELLER_NAME = 'Vendedor'
const GENERIC_BUYER_NAME = 'Comprador'
const STARS: StarRating[] = [1, 2, 3, 4, 5]

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function nonBlank(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** Backend `{ "1": n, ..., "5": n }`; null when unknown or malformed (never guessed). */
export function toRatingBreakdown(raw: Record<string, number> | null): RatingBreakdown | null {
  if (!raw) return null
  const breakdown = {} as RatingBreakdown
  for (const stars of STARS) {
    const count = raw[String(stars)]
    if (!isCount(count)) return null
    breakdown[stars] = count
  }
  return breakdown
}

/** Star bucket of a 0.5-step rating, rounding halves up like the backend
 * breakdown (4.5 → 5, 2.5 → 3), clamped to 1..5. */
export function reviewStarBucket(rating: number): StarRating {
  const rounded = Math.floor(rating + 0.5)
  return Math.min(5, Math.max(1, rounded)) as StarRating
}

/** `overallRating`, or (older payloads) the mean of the 4 ratings rounded to 0.5. */
function overallRatingOf(review: SellerReviewResponse): number {
  if (typeof review.overallRating === 'number' && Number.isFinite(review.overallRating)) return review.overallRating
  const mean =
    (review.descriptionAccuracyRating +
      review.packagingConditionRating +
      review.deliveryTimelinessRating +
      review.sellerAttentionRating) /
    4
  return Math.round(mean * 2) / 2
}

/** Reviews carry no id: the position in the page plus the timestamp is stable
 * for a given response. */
export function toSellerReviewView(review: SellerReviewResponse, index: number): SellerReviewView {
  return {
    id: `review-${index}-${review.createdAt}`,
    authorName: nonBlank(review.buyerDisplayName) ?? GENERIC_BUYER_NAME,
    rating: overallRatingOf(review),
    comment: nonBlank(review.comment),
    createdAt: review.createdAt,
    purchasedInLiveTitle: nonBlank(review.purchasedInLiveTitle),
  }
}

/**
 * Store link state. The profile only carries the slug, while the buyer store
 * route is keyed by id, so the store lookup by slug supplies the id and the
 * paused / deactivated / suspended state. Unknown slug or a failed lookup
 * hides the store (nothing to link to).
 */
export function resolveSellerStore(
  profileStore: SellerProfileResponse['store'],
  lookup: StoreLookupResult | null,
): SellerStoreView | null {
  if (!profileStore || !lookup) return null
  const name = profileStore.name

  if (!lookup.ok) {
    if (lookup.reason === 'deactivated' || lookup.reason === 'suspended') {
      return { name, status: lookup.reason, href: null }
    }
    return null
  }

  const { store } = lookup
  const paused = !profileStore.openForSales || !store.openForSales || store.temporarilyClosed
  return {
    name,
    status: paused ? 'paused' : 'open',
    href: `/buyer/stores/${encodeURIComponent(store.id)}`,
  }
}

export type SellerProfileSources = {
  profile: SellerProfileResponse
  /** Null when the reviews lookup failed. */
  reviews: SellerReviewResponse[] | null
  /** Null when no lookup was made (profile has no store). */
  storeLookup: StoreLookupResult | null
  /** JWT `sub` of the viewer; null when anonymous. */
  viewerId: string | null
  lives: { upcomingLive: SellerUpcomingLiveView | null; pastLives: SellerPastLivesView | null }
}

export function toBuyerSellerProfileView({
  profile,
  reviews,
  storeLookup,
  viewerId,
  lives,
}: SellerProfileSources): BuyerSellerProfileView {
  const reviewCount = isCount(profile.reviewCount) ? profile.reviewCount : null
  const followersCount = isCount(profile.followersCount) ? profile.followersCount : null
  const rating =
    reviewCount !== null && reviewCount > 0 && typeof profile.averageRating === 'number' ? profile.averageRating : null

  const follow: SellerFollowView | null =
    typeof profile.isFollowing === 'boolean' && followersCount !== null && viewerId !== profile.sellerId
      ? { following: profile.isFollowing, followerCount: followersCount }
      : null

  return {
    id: profile.sellerId,
    name: nonBlank(profile.displayName) ?? GENERIC_SELLER_NAME,
    // No backend handle / verification / "lives-only" flag yet.
    handle: null,
    location: nonBlank(profile.city),
    photoUrl: profile.avatarUrl,
    verified: false,
    sellsOnlyInLives: false,
    rating,
    reviewCount,
    livesCount: isCount(profile.livesCount) ? profile.livesCount : null,
    ratingBreakdown: toRatingBreakdown(profile.ratingBreakdown),
    followersCount,
    follow,
    store: resolveSellerStore(profile.store, storeLookup),
    upcomingLive: lives.upcomingLive,
    pastLives: lives.pastLives,
    reviews: (reviews ?? []).map(toSellerReviewView),
  }
}
