import { describe, expect, it } from 'vitest'
import { filterReviews, ratingDistribution, reviewFilterOptions } from './reviewFilters'
import type { RatingBreakdown, SellerReviewView } from './sellerProfileView'

function review(id: string, rating: number): SellerReviewView {
  return { id, authorName: id, rating, comment: '', createdAt: '2026-11-20T12:00:00Z', purchasedInLiveTitle: null }
}

const reviews = [review('a', 5), review('b', 4), review('c', 3), review('d', 1), review('e', 5), review('f', 2)]

const breakdown: RatingBreakdown = { 5: 182, 4: 21, 3: 6, 2: 2, 1: 1 }

describe('filterReviews', () => {
  it('returns every review for "all"', () => {
    expect(filterReviews(reviews, 'all').map((r) => r.id)).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
  })

  it('keeps only exact 5-star and 4-star reviews', () => {
    expect(filterReviews(reviews, '5').map((r) => r.id)).toEqual(['a', 'e'])
    expect(filterReviews(reviews, '4').map((r) => r.id)).toEqual(['b'])
  })

  it('buckets half-star ratings by rounding up, like the backend breakdown', () => {
    const halves = [review('h45', 4.5), review('h35', 3.5), review('h25', 2.5), review('h40', 4)]
    expect(filterReviews(halves, '5').map((r) => r.id)).toEqual(['h45'])
    expect(filterReviews(halves, '4').map((r) => r.id)).toEqual(['h35', 'h40'])
    expect(filterReviews(halves, '3-or-less').map((r) => r.id)).toEqual(['h25'])
  })

  it('groups 3 stars or less together', () => {
    expect(filterReviews(reviews, '3-or-less').map((r) => r.id)).toEqual(['c', 'd', 'f'])
  })

  it('does not mutate the input list', () => {
    const copy = [...reviews]
    filterReviews(reviews, '5')
    expect(reviews).toEqual(copy)
  })
})

describe('ratingDistribution', () => {
  it('lists rows from 5 to 1 stars with counts and rounded percents', () => {
    expect(ratingDistribution(breakdown)).toEqual([
      { stars: 5, count: 182, percent: 86 },
      { stars: 4, count: 21, percent: 10 },
      { stars: 3, count: 6, percent: 3 },
      { stars: 2, count: 2, percent: 1 },
      { stars: 1, count: 1, percent: 0 },
    ])
  })

  it('returns 0% everywhere when there are no reviews', () => {
    const rows = ratingDistribution({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })
    expect(rows.every((r) => r.percent === 0)).toBe(true)
  })
})

describe('reviewFilterOptions', () => {
  it('builds chip labels from the whole-seller breakdown', () => {
    expect(reviewFilterOptions(breakdown)).toEqual([
      { id: 'all', label: 'Todas · 212', count: 212 },
      { id: '5', label: '5★ · 182', count: 182 },
      { id: '4', label: '4★ · 21', count: 21 },
      { id: '3-or-less', label: '3★ o menos · 9', count: 9 },
    ])
  })
})
