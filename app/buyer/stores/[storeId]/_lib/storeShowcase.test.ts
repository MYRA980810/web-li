import { describe, expect, it } from 'vitest'
import { cardProduct } from './testProducts'
import {
  catalogHref,
  discountBadgeText,
  discountPercent,
  filterCatalog,
  formatSlideCounter,
  groupCategories,
  rankBestSellers,
  resolveQuickAdd,
  selectOffers,
  soldPercent,
  sortCatalog,
} from './storeShowcase'

describe('discountPercent', () => {
  it('rounds the saving against the compare-at price', () => {
    expect(discountPercent(540, 720)).toBe(25)
    expect(discountPercent(710, 890)).toBe(20)
  })

  it('is null when there is no real discount', () => {
    expect(discountPercent(500, null)).toBeNull()
    expect(discountPercent(500, 500)).toBeNull()
    expect(discountPercent(500, 400)).toBeNull()
  })
})

describe('discountBadgeText', () => {
  it('prefers the seller discount label when present', () => {
    expect(discountBadgeText(cardProduct({ price: 540, compareAtPrice: 720, discountLabel: '2x1' }))).toBe('2x1')
  })

  it('falls back to the computed percentage', () => {
    expect(discountBadgeText(cardProduct({ price: 540, compareAtPrice: 720, discountLabel: '  ' }))).toBe('-25%')
  })

  it('is null without label nor discount', () => {
    expect(discountBadgeText(cardProduct())).toBeNull()
  })
})

describe('selectOffers', () => {
  it('keeps only products priced below compare-at, biggest discount first', () => {
    const products = [
      cardProduct({ id: 'a', price: 710, compareAtPrice: 890 }),
      cardProduct({ id: 'b', price: 500, compareAtPrice: null }),
      cardProduct({ id: 'c', price: 380, compareAtPrice: 520 }),
      cardProduct({ id: 'd', price: 600, compareAtPrice: 600 }),
    ]
    expect(selectOffers(products).map((p) => p.id)).toEqual(['c', 'a'])
  })
})

describe('soldPercent', () => {
  it('is the share of sold units over sold plus available', () => {
    expect(soldPercent(18, 6)).toBe(75)
    expect(soldPercent(1, 2)).toBe(33)
  })

  it('handles empty and sold-out stock', () => {
    expect(soldPercent(0, 0)).toBe(0)
    expect(soldPercent(5, 0)).toBe(100)
    expect(soldPercent(0, 10)).toBe(0)
  })
})

describe('rankBestSellers', () => {
  const products = [
    cardProduct({ id: 'a', soldCount: 10 }),
    cardProduct({ id: 'b', soldCount: 0 }),
    cardProduct({ id: 'c', soldCount: 210 }),
    cardProduct({ id: 'd', soldCount: 180 }),
    cardProduct({ id: 'e', soldCount: 10 }),
  ]

  it('ranks by units sold, skips unsold products and keeps ties stable', () => {
    const ranked = rankBestSellers(products, (p) => p.soldCount)
    expect(ranked.map((r) => [r.rank, r.product.id, r.sold])).toEqual([
      [1, 'c', 210],
      [2, 'd', 180],
      [3, 'a', 10],
      [4, 'e', 10],
    ])
  })

  it('limits the list', () => {
    expect(rankBestSellers(products, (p) => p.soldCount, 2)).toHaveLength(2)
  })
})

describe('groupCategories', () => {
  it('counts products per category, largest first, uncategorized last', () => {
    const products = [
      cardProduct({ category: 'Blusas' }),
      cardProduct({ category: null }),
      cardProduct({ category: 'Vestidos' }),
      cardProduct({ category: 'Vestidos' }),
      cardProduct({ category: 'Accesorios' }),
      cardProduct({ category: null }),
      cardProduct({ category: null }),
    ]
    expect(groupCategories(products)).toEqual([
      { name: 'Vestidos', count: 2 },
      { name: 'Accesorios', count: 1 },
      { name: 'Blusas', count: 1 },
      { name: 'Otros', count: 3 },
    ])
  })
})

describe('filterCatalog', () => {
  const products = [
    cardProduct({ id: 'a', name: 'Vestido rojo', category: 'Vestidos' }),
    cardProduct({ id: 'b', name: 'Blusa roja', category: 'Blusas' }),
    cardProduct({ id: 'c', name: 'Aretes', category: null }),
  ]

  it('filters by category and case-insensitive name query', () => {
    expect(filterCatalog(products, { category: null, query: '' }).map((p) => p.id)).toEqual(['a', 'b', 'c'])
    expect(filterCatalog(products, { category: 'Blusas', query: '' }).map((p) => p.id)).toEqual(['b'])
    expect(filterCatalog(products, { category: 'Otros', query: '' }).map((p) => p.id)).toEqual(['c'])
    expect(filterCatalog(products, { category: null, query: '  ROJ ' }).map((p) => p.id)).toEqual(['a', 'b'])
  })
})

describe('sortCatalog', () => {
  const products = [
    cardProduct({ id: 'a', price: 300, rating: 4, isLive: true }),
    cardProduct({ id: 'b', price: 100, rating: 5 }),
    cardProduct({ id: 'c', price: 200, rating: 3, isLive: true }),
  ]

  it('keeps store order for destacados', () => {
    expect(sortCatalog(products, 'destacados').map((p) => p.id)).toEqual(['a', 'b', 'c'])
  })

  it('sorts by price, rating, or keeps live products only', () => {
    expect(sortCatalog(products, 'precio').map((p) => p.id)).toEqual(['b', 'c', 'a'])
    expect(sortCatalog(products, 'mejor_valorado').map((p) => p.id)).toEqual(['b', 'a', 'c'])
    expect(sortCatalog(products, 'en_vivo').map((p) => p.id)).toEqual(['a', 'c'])
  })

  it('does not mutate the input', () => {
    sortCatalog(products, 'precio')
    expect(products.map((p) => p.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('resolveQuickAdd', () => {
  it('adds simple products directly with their only variant, if any', () => {
    expect(resolveQuickAdd(cardProduct())).toEqual({ kind: 'add', variantId: null })
    expect(resolveQuickAdd(cardProduct({ quickAddVariantId: 'v1' }))).toEqual({ kind: 'add', variantId: 'v1' })
  })

  it('sends multi-variant and live-exclusive products to the product page', () => {
    expect(resolveQuickAdd(cardProduct({ requiresVariantSelection: true }))).toEqual({ kind: 'navigate' })
    expect(resolveQuickAdd(cardProduct({ exclusiveToActiveLive: true }))).toEqual({ kind: 'navigate' })
  })

  it('is unavailable when out of stock', () => {
    expect(resolveQuickAdd(cardProduct({ availableQuantity: 0 }))).toEqual({ kind: 'unavailable' })
  })
})

describe('catalogHref', () => {
  it('builds the catalog URL with optional category and query', () => {
    expect(catalogHref('store-9')).toBe('/buyer/stores/store-9/catalogo')
    expect(catalogHref('store-9', { category: 'Ropa & más' })).toBe(
      '/buyer/stores/store-9/catalogo?category=Ropa+%26+m%C3%A1s',
    )
    expect(catalogHref('store-9', { q: ' lino ' })).toBe('/buyer/stores/store-9/catalogo?q=lino')
  })
})

describe('formatSlideCounter', () => {
  it('zero-pads the current slide and total', () => {
    expect(formatSlideCounter(0, 3)).toBe('01 / 03')
    expect(formatSlideCounter(11, 12)).toBe('12 / 12')
  })
})
