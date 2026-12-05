import { describe, expect, it } from 'vitest'
import type { StoreCardResponse } from './buyerStoreActions'
import { toBuyerProductCardView, toBuyerStoreView } from './buyerViewMappers'
import type { ProductView, VariantView } from './types'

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
    openForSales: true,
    temporarilyClosed: false,
    ownerId: '6f1c2b1e-2f3a-4d5b-9c8e-1a2b3c4d5e6f',
    ...overrides,
  }
}

describe('toBuyerStoreView', () => {
  it('links the store to its seller profile through ownerId', () => {
    expect(toBuyerStoreView(storeCard()).ownerId).toBe('6f1c2b1e-2f3a-4d5b-9c8e-1a2b3c4d5e6f')
  })

  it('has no owner when the payload lacks a usable ownerId', () => {
    expect(toBuyerStoreView(storeCard({ ownerId: '' })).ownerId).toBeNull()
    const legacy = storeCard()
    delete (legacy as Partial<StoreCardResponse>).ownerId
    expect(toBuyerStoreView(legacy).ownerId).toBeNull()
  })
})

function variant(overrides: Partial<VariantView> = {}): VariantView {
  return {
    id: 'variant-1',
    productId: 'product-1',
    sku: null,
    priceOverride: null,
    effectivePrice: 690,
    isDefault: true,
    position: 0,
    options: [],
    stock: { totalQuantity: 5, availableQuantity: 5, reservedQuantity: 0 },
    ...overrides,
  }
}

function productView(overrides: Partial<ProductView> = {}): ProductView {
  return {
    id: 'product-1',
    storeId: 'store-9',
    name: 'Vestido midi lino natural',
    description: null,
    basePrice: 690,
    compareAtPrice: 890,
    discountLabel: 'HOT SALE',
    currency: 'MXN',
    sku: null,
    active: true,
    paused: false,
    categoryId: 'cat-1',
    categoryName: 'Vestidos',
    stock: { totalQuantity: 10, availableQuantity: 6, reservedQuantity: 4 },
    stockLabel: null,
    soldCount: 42,
    images: [],
    options: [],
    variants: [],
    averageRating: 4.5,
    reviewCount: 3,
    pinnedNow: false,
    exclusiveToActiveLive: false,
    createdAt: '2026-11-01T10:00:00Z',
    updatedAt: '2026-11-02T10:00:00Z',
    ...overrides,
  }
}

describe('toBuyerProductCardView', () => {
  it('carries sales, stock and discount data for the store showcase', () => {
    const card = toBuyerProductCardView(productView(), 'Tienda Aurora')
    expect(card.soldCount).toBe(42)
    expect(card.availableQuantity).toBe(6)
    expect(card.discountLabel).toBe('HOT SALE')
    expect(card.createdAt).toBe('2026-11-01T10:00:00Z')
  })

  it('lets a product without variants be added straight to the cart', () => {
    const card = toBuyerProductCardView(productView({ variants: [] }), 'Tienda Aurora')
    expect(card.requiresVariantSelection).toBe(false)
    expect(card.quickAddVariantId).toBeNull()
  })

  it('quick-adds the only variant of a single-variant product', () => {
    const card = toBuyerProductCardView(productView({ variants: [variant({ id: 'only' })] }), 'Tienda Aurora')
    expect(card.requiresVariantSelection).toBe(false)
    expect(card.quickAddVariantId).toBe('only')
  })

  it('requires a variant choice when the product has several variants', () => {
    const card = toBuyerProductCardView(
      productView({ variants: [variant({ id: 'a' }), variant({ id: 'b', isDefault: false })] }),
      'Tienda Aurora',
    )
    expect(card.requiresVariantSelection).toBe(true)
    expect(card.quickAddVariantId).toBeNull()
  })
})
