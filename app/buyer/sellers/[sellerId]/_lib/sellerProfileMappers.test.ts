import { describe, expect, it } from 'vitest'
import type { SellerProfileResponse, SellerReviewResponse, StoreCardResponse } from '@/lib/buyerStoreActions'
import {
  resolveSellerStore,
  reviewStarBucket,
  toBuyerSellerProfileView,
  toRatingBreakdown,
  toSellerReviewView,
} from './sellerProfileMappers'

function profile(overrides: Partial<SellerProfileResponse> = {}): SellerProfileResponse {
  return {
    sellerId: 'seller-1',
    displayName: 'María López',
    avatarUrl: 'https://cdn.example.com/maria.jpg',
    city: 'Guadalajara',
    livesCount: 12,
    averageRating: 4.62,
    reviewCount: 37,
    store: { slug: 'tienda-aurora', name: 'Tienda Aurora', openForSales: true },
    followersCount: 120,
    isFollowing: false,
    ratingBreakdown: { '1': 1, '2': 0, '3': 2, '4': 10, '5': 24 },
    ...overrides,
  }
}

function review(overrides: Partial<SellerReviewResponse> = {}): SellerReviewResponse {
  return {
    sellerId: 'seller-1',
    storeId: null,
    buyerDisplayName: 'Daniela R.',
    descriptionAccuracyRating: 5,
    packagingConditionRating: 4,
    deliveryTimelinessRating: 5,
    sellerAttentionRating: 4,
    rankingImpactScore: 4.5,
    comment: 'Todo llegó bien.',
    anonymous: false,
    photoUrls: [],
    productRatings: [],
    createdAt: '2026-11-28T15:02:44.101Z',
    overallRating: 4.5,
    salesChannel: 'LIVE',
    purchasedInLiveTitle: 'Skincare coreano',
    ...overrides,
  }
}

function storeCard(overrides: Partial<StoreCardResponse> = {}): StoreCardResponse {
  return {
    id: 'store-9',
    name: 'Tienda Aurora',
    slug: 'tienda-aurora',
    description: null,
    logoUrl: null,
    averageRating: 4.6,
    reviewCount: 37,
    rankingPosition: null,
    followerCount: 120,
    liveNow: false,
    ownerId: 'seller-1',
    openForSales: true,
    temporarilyClosed: false,
    ...overrides,
  }
}

const NO_LIVES = { upcomingLive: null, pastLives: null }

describe('toRatingBreakdown', () => {
  it('maps the "1".."5" keys to star buckets', () => {
    expect(toRatingBreakdown({ '1': 1, '2': 0, '3': 2, '4': 10, '5': 24 })).toEqual({ 1: 1, 2: 0, 3: 2, 4: 10, 5: 24 })
  })

  it('returns null when the source failed (null)', () => {
    expect(toRatingBreakdown(null)).toBeNull()
  })

  it('returns null instead of guessing when a key is missing or not a non-negative number', () => {
    expect(toRatingBreakdown({ '1': 1, '2': 0, '3': 2, '4': 10 })).toBeNull()
    expect(toRatingBreakdown({ '1': 1, '2': -1, '3': 2, '4': 10, '5': 24 })).toBeNull()
    expect(toRatingBreakdown({ '1': 1, '2': Number.NaN, '3': 2, '4': 10, '5': 24 })).toBeNull()
  })
})

describe('reviewStarBucket', () => {
  it('rounds half-star ratings up, like the backend breakdown (4.5 → 5, 2.5 → 3)', () => {
    expect(reviewStarBucket(4.5)).toBe(5)
    expect(reviewStarBucket(2.5)).toBe(3)
    expect(reviewStarBucket(3.5)).toBe(4)
  })

  it('keeps whole ratings and clamps to 1..5', () => {
    expect(reviewStarBucket(4)).toBe(4)
    expect(reviewStarBucket(5)).toBe(5)
    expect(reviewStarBucket(0.5)).toBe(1)
    expect(reviewStarBucket(7)).toBe(5)
  })
})

describe('toSellerReviewView', () => {
  it('paints stars from overallRating and keeps the live title', () => {
    const view = toSellerReviewView(review(), 0)
    expect(view.rating).toBe(4.5)
    expect(view.purchasedInLiveTitle).toBe('Skincare coreano')
    expect(view.authorName).toBe('Daniela R.')
    expect(view.comment).toBe('Todo llegó bien.')
    expect(view.createdAt).toBe('2026-11-28T15:02:44.101Z')
  })

  it('falls back to the mean of the 4 ratings rounded to 0.5 when overallRating is missing', () => {
    const view = toSellerReviewView(review({ overallRating: undefined as unknown as number }), 0)
    // (5 + 4 + 5 + 4) / 4 = 4.5
    expect(view.rating).toBe(4.5)
    const low = toSellerReviewView(
      review({
        overallRating: Number.NaN,
        descriptionAccuracyRating: 3,
        packagingConditionRating: 3,
        deliveryTimelinessRating: 4,
        sellerAttentionRating: 3,
      }),
      0,
    )
    // 3.25 → 3.5
    expect(low.rating).toBe(3.5)
  })

  it('uses a generic author name when the buyer has none', () => {
    expect(toSellerReviewView(review({ buyerDisplayName: null }), 0).authorName).toBe('Comprador')
    expect(toSellerReviewView(review({ buyerDisplayName: '   ' }), 0).authorName).toBe('Comprador')
  })

  it('normalizes blank comments and live titles to null', () => {
    const view = toSellerReviewView(review({ comment: '  ', purchasedInLiveTitle: '' }), 0)
    expect(view.comment).toBeNull()
    expect(view.purchasedInLiveTitle).toBeNull()
  })

  it('builds a stable, unique id from the position (reviews carry no id)', () => {
    const a = toSellerReviewView(review(), 0)
    const b = toSellerReviewView(review(), 1)
    expect(a.id).not.toBe(b.id)
    expect(toSellerReviewView(review(), 0).id).toBe(a.id)
  })
})

describe('resolveSellerStore', () => {
  const open = { slug: 'tienda-aurora', name: 'Tienda Aurora', openForSales: true }

  it('has no store when the profile has none', () => {
    expect(resolveSellerStore(null, { ok: true, store: storeCard() })).toBeNull()
  })

  it('links an open store to its page by id', () => {
    expect(resolveSellerStore(open, { ok: true, store: storeCard() })).toEqual({
      name: 'Tienda Aurora',
      status: 'open',
      href: '/buyer/stores/store-9',
    })
  })

  it('marks a temporarily closed store as paused but keeps the link', () => {
    const paused = resolveSellerStore(open, { ok: true, store: storeCard({ openForSales: false, temporarilyClosed: true }) })
    expect(paused).toEqual({ name: 'Tienda Aurora', status: 'paused', href: '/buyer/stores/store-9' })
    const pausedByProfile = resolveSellerStore({ ...open, openForSales: false }, { ok: true, store: storeCard() })
    expect(pausedByProfile?.status).toBe('paused')
  })

  it('shows deactivated and suspended stores as unavailable, without a link', () => {
    expect(resolveSellerStore(open, { ok: false, reason: 'deactivated' })).toEqual({
      name: 'Tienda Aurora',
      status: 'deactivated',
      href: null,
    })
    expect(resolveSellerStore(open, { ok: false, reason: 'suspended' })).toEqual({
      name: 'Tienda Aurora',
      status: 'suspended',
      href: null,
    })
  })

  it('hides the store when the slug is unknown or the lookup failed (no id to link)', () => {
    expect(resolveSellerStore(open, { ok: false, reason: 'not-found' })).toBeNull()
    expect(resolveSellerStore(open, { ok: false, reason: 'error' })).toBeNull()
    expect(resolveSellerStore(open, null)).toBeNull()
  })
})

describe('toBuyerSellerProfileView', () => {
  const base = { reviews: [review()], storeLookup: { ok: true, store: storeCard() } as const, viewerId: null, lives: NO_LIVES }

  it('maps the profile header fields', () => {
    const view = toBuyerSellerProfileView({ ...base, profile: profile() })
    expect(view).toMatchObject({
      id: 'seller-1',
      name: 'María López',
      handle: null,
      location: 'Guadalajara',
      photoUrl: 'https://cdn.example.com/maria.jpg',
      verified: false,
      sellsOnlyInLives: false,
      rating: 4.62,
      reviewCount: 37,
      livesCount: 12,
      ratingBreakdown: { 1: 1, 2: 0, 3: 2, 4: 10, 5: 24 },
      followersCount: 120,
      follow: { following: false, followerCount: 120 },
      store: { name: 'Tienda Aurora', status: 'open', href: '/buyer/stores/store-9' },
    })
    expect(view.reviews).toHaveLength(1)
    expect(view.reviews[0].rating).toBe(4.5)
  })

  it('falls back to a generic name and keeps unknown counts as null (never 0)', () => {
    const view = toBuyerSellerProfileView({
      ...base,
      profile: profile({
        displayName: '  ',
        city: null,
        livesCount: null,
        averageRating: null,
        reviewCount: null,
        followersCount: null,
        ratingBreakdown: null,
      }),
    })
    expect(view.name).toBe('Vendedor')
    expect(view.location).toBeNull()
    expect(view.livesCount).toBeNull()
    expect(view.rating).toBeNull()
    expect(view.reviewCount).toBeNull()
    expect(view.followersCount).toBeNull()
    expect(view.ratingBreakdown).toBeNull()
  })

  it('drops the average when there are no reviews', () => {
    const view = toBuyerSellerProfileView({ ...base, profile: profile({ averageRating: 0, reviewCount: 0 }) })
    expect(view.rating).toBeNull()
    expect(view.reviewCount).toBe(0)
  })

  it('hides Follow when the status or the count is unknown', () => {
    expect(toBuyerSellerProfileView({ ...base, profile: profile({ isFollowing: null }) }).follow).toBeNull()
    expect(toBuyerSellerProfileView({ ...base, profile: profile({ followersCount: null }) }).follow).toBeNull()
  })

  it('hides Follow when the viewer is the seller, but keeps the follower count', () => {
    const view = toBuyerSellerProfileView({ ...base, viewerId: 'seller-1', profile: profile() })
    expect(view.follow).toBeNull()
    expect(view.followersCount).toBe(120)
  })

  it('reflects that the viewer already follows the seller', () => {
    const view = toBuyerSellerProfileView({ ...base, viewerId: 'buyer-7', profile: profile({ isFollowing: true }) })
    expect(view.follow).toEqual({ following: true, followerCount: 120 })
  })

  it('has no reviews when the reviews lookup failed', () => {
    expect(toBuyerSellerProfileView({ ...base, reviews: null, profile: profile() }).reviews).toEqual([])
  })
})
