import { describe, expect, it } from 'vitest'
import type { SellerProfileResponse } from '@/lib/buyerStoreActions'
import { resolveLiveHeader, type LiveHeaderSources } from './liveHeader'

function profile(overrides: Partial<SellerProfileResponse> = {}): SellerProfileResponse {
  return {
    sellerId: 's1',
    displayName: 'María López',
    avatarUrl: 'https://img/avatar.jpg',
    city: null,
    livesCount: 3,
    averageRating: null,
    reviewCount: 0,
    store: { slug: 'tienda-aurora', name: 'Tienda Aurora', openForSales: true },
    followersCount: 120,
    isFollowing: false,
    ratingBreakdown: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
    ...overrides,
  }
}

function sources(overrides: Partial<LiveHeaderSources> = {}): LiveHeaderSources {
  return { profile: profile(), storeLogoUrl: null, followerCount: 120, following: false, viewerId: 'b1', ...overrides }
}

describe('resolveLiveHeader', () => {
  it('shows the seller and exposes Follow on the seller account', () => {
    const header = resolveLiveHeader(sources())
    expect(header.seller).toEqual({ name: 'María López', avatarUrl: 'https://img/avatar.jpg' })
    expect(header.follow).toEqual({ sellerId: 's1', followerCount: 120, following: false })
  })

  it('keeps Follow for a store-less seller', () => {
    const header = resolveLiveHeader(sources({ profile: profile({ store: null }) }))
    expect(header.follow).toEqual({ sellerId: 's1', followerCount: 120, following: false })
  })

  it('keeps Follow for an anonymous viewer', () => {
    expect(resolveLiveHeader(sources({ viewerId: null })).follow).not.toBeNull()
  })

  it('hides Follow when the viewer is the seller themself', () => {
    expect(resolveLiveHeader(sources({ viewerId: 's1' })).follow).toBeNull()
  })

  it('carries an already-followed state', () => {
    expect(resolveLiveHeader(sources({ following: true })).follow).toEqual({ sellerId: 's1', followerCount: 120, following: true })
  })

  it('hides Follow when the following status is unknown', () => {
    expect(resolveLiveHeader(sources({ following: null })).follow).toBeNull()
  })

  it('hides Follow when the follower count could not be loaded', () => {
    expect(resolveLiveHeader(sources({ followerCount: null })).follow).toBeNull()
  })

  it('falls back to a generic seller label and no Follow when the profile fetch failed', () => {
    const header = resolveLiveHeader(sources({ profile: null }))
    expect(header.seller).toEqual({ name: 'Vendedor', avatarUrl: null })
    expect(header.follow).toBeNull()
  })

  it('falls back to a generic label for a blank displayName', () => {
    expect(resolveLiveHeader(sources({ profile: profile({ displayName: '  ' }) })).seller.name).toBe('Vendedor')
    expect(resolveLiveHeader(sources({ profile: profile({ displayName: null }) })).seller.name).toBe('Vendedor')
  })

  it('uses the store logo as avatar when the seller has no photo', () => {
    const header = resolveLiveHeader(sources({ profile: profile({ avatarUrl: null }), storeLogoUrl: 'https://img/logo.jpg' }))
    expect(header.seller.avatarUrl).toBe('https://img/logo.jpg')
  })
})
