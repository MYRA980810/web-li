import { describe, expect, it } from 'vitest'
import { preserveSellerAvatars } from './sellerAvatars'

type Card = { id: string; sellerId: string; sellerAvatarUrl?: string | null }

describe('preserveSellerAvatars', () => {
  it('keeps the known avatar when the refreshed card lacks it', () => {
    const previous: Card[] = [{ id: 'l1', sellerId: 's1', sellerAvatarUrl: 'https://cdn/a.jpg' }]
    const fresh: Card[] = [
      { id: 'l1', sellerId: 's1', sellerAvatarUrl: null },
      { id: 'l2', sellerId: 's1' },
    ]
    expect(preserveSellerAvatars(previous, fresh)).toEqual([
      { id: 'l1', sellerId: 's1', sellerAvatarUrl: 'https://cdn/a.jpg' },
      { id: 'l2', sellerId: 's1', sellerAvatarUrl: 'https://cdn/a.jpg' },
    ])
  })

  it('takes a fresh avatar over the known one', () => {
    const previous: Card[] = [{ id: 'l1', sellerId: 's1', sellerAvatarUrl: 'https://cdn/old.jpg' }]
    const fresh: Card[] = [{ id: 'l1', sellerId: 's1', sellerAvatarUrl: 'https://cdn/new.jpg' }]
    expect(preserveSellerAvatars(previous, fresh)[0]?.sellerAvatarUrl).toBe('https://cdn/new.jpg')
  })

  it('leaves cards of sellers with no known avatar untouched', () => {
    const fresh: Card[] = [{ id: 'l3', sellerId: 's2', sellerAvatarUrl: null }]
    const result = preserveSellerAvatars([{ id: 'l1', sellerId: 's1', sellerAvatarUrl: null }], fresh)
    expect(result).toEqual(fresh)
    expect(result[0]).toBe(fresh[0])
  })
})
