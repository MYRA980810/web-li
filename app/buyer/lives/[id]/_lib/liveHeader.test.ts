import { describe, expect, it } from 'vitest'
import type { SellerProfileResponse, StoreCardResponse } from '@/lib/buyerStoreActions'
import { resolveLiveHeader } from './liveHeader'

function profile(overrides: Partial<SellerProfileResponse> = {}): SellerProfileResponse {
  return {
    sellerId: 's1',
    displayName: 'María López',
    avatarUrl: 'https://img/avatar.jpg',
    city: null,
    livesCount: 3,
    averageRating: null,
    reviewCount: 0,
    store: { slug: 'tienda-aurora', name: 'Tienda Aurora' },
    ...overrides,
  }
}

function storeCard(overrides: Partial<StoreCardResponse> = {}): StoreCardResponse {
  return {
    id: 'st1',
    name: 'Tienda Aurora',
    slug: 'tienda-aurora',
    description: null,
    logoUrl: 'https://img/logo.jpg',
    averageRating: 0,
    reviewCount: 0,
    rankingPosition: null,
    followerCount: 120,
    liveNow: true,
    ...overrides,
  }
}

describe('resolveLiveHeader', () => {
  it('shows the seller and exposes the store for Follow when both resolve', () => {
    const header = resolveLiveHeader(profile(), storeCard())
    expect(header.seller).toEqual({ name: 'María López', avatarUrl: 'https://img/avatar.jpg' })
    expect(header.store).toEqual({ id: 'st1', name: 'Tienda Aurora', logoUrl: 'https://img/logo.jpg', followerCount: 120 })
  })

  it('hides Follow (no store) for a store-less seller but keeps name and avatar', () => {
    const header = resolveLiveHeader(profile({ store: null }), null)
    expect(header.seller).toEqual({ name: 'María López', avatarUrl: 'https://img/avatar.jpg' })
    expect(header.store).toBeNull()
  })

  it('falls back to a generic seller label when the profile fetch failed', () => {
    const header = resolveLiveHeader(null, null)
    expect(header.seller).toEqual({ name: 'Vendedor', avatarUrl: null })
    expect(header.store).toBeNull()
  })

  it('falls back to a generic label for a blank displayName', () => {
    expect(resolveLiveHeader(profile({ displayName: '  ' }), null).seller.name).toBe('Vendedor')
    expect(resolveLiveHeader(profile({ displayName: null }), null).seller.name).toBe('Vendedor')
  })

  it('uses the store logo as avatar when the seller has no photo', () => {
    const header = resolveLiveHeader(profile({ avatarUrl: null }), storeCard())
    expect(header.seller.avatarUrl).toBe('https://img/logo.jpg')
  })

  it('ignores a store card when the profile reports no store', () => {
    expect(resolveLiveHeader(profile({ store: null }), storeCard()).store).toBeNull()
  })
})
