import { describe, expect, it } from 'vitest'
import {
  SELLER_SEARCH_MAX_LENGTH,
  appendSellerPage,
  buildSellerDirectoryQuery,
  formatSellerFollowers,
  formatSellerRating,
  hasMoreSellerPages,
  normalizeSellerDirectoryCard,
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

/** Copy of `obj` without `key` (simulates a field omitted by the backend). */
function omit<T extends object>(obj: T, key: keyof T): Partial<T> {
  const copy: Partial<T> = { ...obj }
  delete copy[key]
  return copy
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

  it('does not throw when the rating is undefined or not finite', () => {
    const undef = { averageRating: undefined as unknown as number | null, reviewCount: 3 }
    expect(formatSellerRating(undef)).toBe('Sin reseñas')
    expect(formatSellerRating(card({ averageRating: Number.NaN }))).toBe('Sin reseñas')
  })

  it('treats a missing review count as zero', () => {
    const noCount = { averageRating: 4.5, reviewCount: undefined as unknown as number }
    expect(formatSellerRating(noCount)).toBe('★ 4.5 · 0 reseñas')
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

  it('hides the count when it is undefined or not finite instead of throwing', () => {
    expect(formatSellerFollowers(undefined as unknown as number | null)).toBeNull()
    expect(formatSellerFollowers(Number.NaN)).toBeNull()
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

describe('normalizeSellerDirectoryCard', () => {
  it('keeps a valid card as is', () => {
    const valid = card({ live: { isLive: true, liveId: 'live-1' }, store: { slug: 'tienda', name: 'Tienda' } })
    expect(normalizeSellerDirectoryCard(valid)).toEqual(valid)
  })

  it('drops null, non-object and array entries', () => {
    expect(normalizeSellerDirectoryCard(null)).toBeNull()
    expect(normalizeSellerDirectoryCard(undefined)).toBeNull()
    expect(normalizeSellerDirectoryCard('seller-1')).toBeNull()
    expect(normalizeSellerDirectoryCard([card()])).toBeNull()
  })

  it('drops entries without a string sellerId', () => {
    expect(normalizeSellerDirectoryCard({ displayName: 'X' })).toBeNull()
    expect(normalizeSellerDirectoryCard({ sellerId: 42, displayName: 'X' })).toBeNull()
    expect(normalizeSellerDirectoryCard({ sellerId: '', displayName: 'X' })).toBeNull()
  })

  it('defaults a missing or blank displayName', () => {
    expect(normalizeSellerDirectoryCard({ sellerId: 's1' })?.displayName).toBe('Vendedor')
    expect(normalizeSellerDirectoryCard({ sellerId: 's1', displayName: '   ' })?.displayName).toBe('Vendedor')
  })

  it('defaults a missing live to not live', () => {
    const rest = omit(card(), 'live')
    expect(normalizeSellerDirectoryCard(rest)?.live).toEqual({ isLive: false, liveId: null })
  })

  it('coerces a malformed live object', () => {
    expect(normalizeSellerDirectoryCard({ ...card(), live: { isLive: 'yes', liveId: 7 } })?.live).toEqual({
      isLive: false,
      liveId: null,
    })
  })

  it('coerces a missing averageRating to null', () => {
    const rest = omit(card(), 'averageRating')
    expect(normalizeSellerDirectoryCard(rest)?.averageRating).toBeNull()
  })

  it('coerces a string rating to null', () => {
    expect(normalizeSellerDirectoryCard({ ...card(), averageRating: '4.5' })?.averageRating).toBeNull()
  })

  it('coerces a missing followersCount to null (hidden, never "0")', () => {
    const rest = omit(card(), 'followersCount')
    expect(normalizeSellerDirectoryCard(rest)?.followersCount).toBeNull()
  })

  it('coerces a missing or invalid reviewCount to 0', () => {
    const rest = omit(card(), 'reviewCount')
    expect(normalizeSellerDirectoryCard(rest)?.reviewCount).toBe(0)
    expect(normalizeSellerDirectoryCard({ ...card(), reviewCount: 'many' })?.reviewCount).toBe(0)
  })

  it('coerces an invalid avatarUrl to null', () => {
    expect(normalizeSellerDirectoryCard({ ...card(), avatarUrl: 12 })?.avatarUrl).toBeNull()
    expect(normalizeSellerDirectoryCard({ ...card(), avatarUrl: '' })?.avatarUrl).toBeNull()
  })

  it('coerces a missing or incomplete store to null', () => {
    const rest = omit(card(), 'store')
    expect(normalizeSellerDirectoryCard(rest)?.store).toBeNull()
    expect(normalizeSellerDirectoryCard({ ...card(), store: { slug: 'x' } })?.store).toBeNull()
  })

  it('normalizes a minimal card so the formatters can render it', () => {
    const normalized = normalizeSellerDirectoryCard({ sellerId: 's1' })
    expect(normalized).toEqual({
      sellerId: 's1',
      displayName: 'Vendedor',
      avatarUrl: null,
      averageRating: null,
      reviewCount: 0,
      followersCount: null,
      live: { isLive: false, liveId: null },
      store: null,
    })
    if (!normalized) throw new Error('expected a card')
    expect(formatSellerRating(normalized)).toBe('Sin reseñas')
    expect(formatSellerFollowers(normalized.followersCount)).toBeNull()
  })
})
