import { describe, expect, it } from 'vitest'
import {
  SELLER_SEARCH_MAX_LENGTH,
  appendSellerPage,
  buildSellerDirectoryQuery,
  formatSellerFollowers,
  formatSellerRating,
  hasMoreSellerPages,
  normalizeSellerSearch,
  sellerDirectoryErrorMessage,
  type SellerDirectoryCard,
} from './sellerDirectory'

function card(overrides: Partial<SellerDirectoryCard> = {}): SellerDirectoryCard {
  return {
    sellerId: 'seller-1',
    displayName: 'María López',
    avatarUrl: null,
    averageRating: 4.62,
    reviewCount: 37,
    followersCount: 120,
    live: { isLive: false, liveId: null },
    store: null,
    ...overrides,
  }
}

describe('normalizeSellerSearch', () => {
  it('trims the query', () => {
    expect(normalizeSellerSearch('  maría  ')).toBe('maría')
  })

  it('treats a blank query as no filter', () => {
    expect(normalizeSellerSearch('   ')).toBe('')
  })

  it('caps the query at the backend limit', () => {
    expect(normalizeSellerSearch('a'.repeat(150))).toHaveLength(SELLER_SEARCH_MAX_LENGTH)
    expect(SELLER_SEARCH_MAX_LENGTH).toBe(100)
  })
})

describe('buildSellerDirectoryQuery', () => {
  it('sends page and size, and no q when the search is blank', () => {
    const params = new URLSearchParams(buildSellerDirectoryQuery({ q: '  ', page: 2, size: 20 }))
    expect(params.get('page')).toBe('2')
    expect(params.get('size')).toBe('20')
    expect(params.has('q')).toBe(false)
  })

  it('sends the normalized q', () => {
    const params = new URLSearchParams(buildSellerDirectoryQuery({ q: ' lopez ', page: 0, size: 20 }))
    expect(params.get('q')).toBe('lopez')
  })

  it('never sends a sort param', () => {
    const params = new URLSearchParams(buildSellerDirectoryQuery({ q: 'x', page: 0, size: 20 }))
    expect(params.has('sort')).toBe(false)
  })
})

describe('hasMoreSellerPages', () => {
  it('is true while there are pages after the current one', () => {
    expect(hasMoreSellerPages({ number: 0, totalPages: 3 })).toBe(true)
  })

  it('is false on the last page', () => {
    expect(hasMoreSellerPages({ number: 2, totalPages: 3 })).toBe(false)
  })

  it('is false for an empty result', () => {
    expect(hasMoreSellerPages({ number: 0, totalPages: 0 })).toBe(false)
  })
})

describe('appendSellerPage', () => {
  it('keeps the server order and appends the next page', () => {
    const result = appendSellerPage([card({ sellerId: 'a' })], [card({ sellerId: 'b' }), card({ sellerId: 'c' })])
    expect(result.map((c) => c.sellerId)).toEqual(['a', 'b', 'c'])
  })

  it('drops sellers already listed (offset pages can shift between requests)', () => {
    const result = appendSellerPage([card({ sellerId: 'a' }), card({ sellerId: 'b' })], [card({ sellerId: 'b' }), card({ sellerId: 'c' })])
    expect(result.map((c) => c.sellerId)).toEqual(['a', 'b', 'c'])
  })
})

describe('formatSellerRating', () => {
  it('shows the rating with one decimal and the review count', () => {
    expect(formatSellerRating(card({ averageRating: 4.62, reviewCount: 37 }))).toBe('★ 4.6 · 37 reseñas')
  })

  it('uses the singular for one review', () => {
    expect(formatSellerRating(card({ averageRating: 5, reviewCount: 1 }))).toBe('★ 5.0 · 1 reseña')
  })

  it('shows the no-reviews variant when the rating is null', () => {
    expect(formatSellerRating(card({ averageRating: null, reviewCount: 0 }))).toBe('Sin reseñas')
  })
})

describe('formatSellerFollowers', () => {
  it('formats the count', () => {
    expect(formatSellerFollowers(1234)).toBe('1,234 seguidores')
  })

  it('uses the singular for one follower', () => {
    expect(formatSellerFollowers(1)).toBe('1 seguidor')
  })

  it('shows a real zero', () => {
    expect(formatSellerFollowers(0)).toBe('0 seguidores')
  })

  it('hides the count when the lookup failed (null), never "0"', () => {
    expect(formatSellerFollowers(null)).toBeNull()
  })
})

describe('sellerDirectoryErrorMessage', () => {
  it('explains that only buyers can browse sellers on 403', () => {
    expect(sellerDirectoryErrorMessage(403, 'Forbidden')).toBe('Solo las cuentas de comprador pueden ver vendedores')
  })

  it('explains an invalid search on 400', () => {
    expect(sellerDirectoryErrorMessage(400, 'q too long')).toBe('La búsqueda no es válida')
  })

  it('falls back to the backend message', () => {
    expect(sellerDirectoryErrorMessage(500, 'Ocurrió un error inesperado')).toBe('Ocurrió un error inesperado')
  })
})
