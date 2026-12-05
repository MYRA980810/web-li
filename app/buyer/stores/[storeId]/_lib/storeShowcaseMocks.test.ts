import { describe, expect, it } from 'vitest'
import { cardProduct } from './testProducts'
import {
  FEATURED_TAGS,
  getMockMonthlySoldCount,
  getMockOfferEndsAt,
  parseMockFavorites,
  selectMockFeaturedProducts,
  toggleMockFavorite,
} from './storeShowcaseMocks'

describe('selectMockFeaturedProducts', () => {
  it('picks live products first, then the newest, up to three, with tags', () => {
    const products = [
      cardProduct({ id: 'old', createdAt: '2026-01-01T00:00:00Z' }),
      cardProduct({ id: 'newest', createdAt: '2026-11-20T00:00:00Z' }),
      cardProduct({ id: 'live', isLive: true, createdAt: '2025-01-01T00:00:00Z' }),
      cardProduct({ id: 'mid', createdAt: '2026-06-01T00:00:00Z' }),
    ]
    const featured = selectMockFeaturedProducts(products)
    expect(featured.map((f) => f.product.id)).toEqual(['live', 'newest', 'mid'])
    expect(featured.map((f) => f.tag)).toEqual(FEATURED_TAGS.slice(0, 3))
  })

  it('returns nothing for an empty store', () => {
    expect(selectMockFeaturedProducts([])).toEqual([])
  })
})

describe('getMockOfferEndsAt', () => {
  it('ends at the last millisecond of the local day', () => {
    const now = new Date(2026, 11, 4, 21, 13, 10).getTime()
    expect(getMockOfferEndsAt(now)).toBe(new Date(2026, 11, 4, 23, 59, 59, 999).getTime())
  })
})

describe('getMockMonthlySoldCount', () => {
  it('uses the all-time sold count as a stand-in', () => {
    expect(getMockMonthlySoldCount(cardProduct({ soldCount: 210 }))).toBe(210)
  })
})

describe('mock favorites', () => {
  it('parses stored ids defensively', () => {
    expect(parseMockFavorites(null)).toEqual([])
    expect(parseMockFavorites('not json')).toEqual([])
    expect(parseMockFavorites('{"a":1}')).toEqual([])
    expect(parseMockFavorites('["a", 3, "b"]')).toEqual(['a', 'b'])
  })

  it('toggles a product id', () => {
    expect(toggleMockFavorite(['a'], 'b')).toEqual(['a', 'b'])
    expect(toggleMockFavorite(['a', 'b'], 'a')).toEqual(['b'])
  })
})
