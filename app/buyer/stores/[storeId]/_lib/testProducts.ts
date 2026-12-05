import type { BuyerProductCardView } from '@/lib/types'

/** Test fixture builder for store showcase helpers. */
export function cardProduct(overrides: Partial<BuyerProductCardView> = {}): BuyerProductCardView {
  return {
    id: 'p1',
    storeId: 'store-9',
    storeName: 'Boutique Mar',
    category: 'Vestidos',
    name: 'Vestido midi',
    price: 690,
    compareAtPrice: null,
    currency: 'MXN',
    rating: 4.5,
    isLive: false,
    exclusiveToActiveLive: false,
    stockLabel: null,
    imageUrl: null,
    soldCount: 0,
    availableQuantity: 5,
    discountLabel: null,
    createdAt: '2026-11-01T10:00:00Z',
    requiresVariantSelection: false,
    quickAddVariantId: null,
    ...overrides,
  }
}
