import { describe, expect, it } from 'vitest'
import type { StoreCardResponse } from './buyerStoreActions'
import { toBuyerStoreView } from './buyerViewMappers'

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
