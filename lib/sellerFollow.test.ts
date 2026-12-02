import { describe, expect, it } from 'vitest'
import { parseFollowerCount, parseFollowing, sellerFollowErrorMessage } from './sellerFollow'

describe('sellerFollowErrorMessage', () => {
  it('maps SELLER_NOT_FOUND from the code or the type slug', () => {
    expect(sellerFollowErrorMessage('SELLER_NOT_FOUND', 'raw')).toBe('Este vendedor ya no está disponible')
    expect(sellerFollowErrorMessage('seller-not-found', 'raw')).toBe('Este vendedor ya no está disponible')
  })

  it('maps CANNOT_FOLLOW_SELF', () => {
    expect(sellerFollowErrorMessage('CANNOT_FOLLOW_SELF', 'raw')).toBe('No puedes seguirte a ti mismo')
  })

  it('keeps the server message for other or missing codes', () => {
    expect(sellerFollowErrorMessage('SOMETHING_ELSE', 'raw')).toBe('raw')
    expect(sellerFollowErrorMessage(null, 'raw')).toBe('raw')
  })
})

describe('parseFollowerCount', () => {
  it('reads a non-negative followerCount', () => {
    expect(parseFollowerCount({ followerCount: 12 })).toBe(12)
    expect(parseFollowerCount({ followerCount: 0 })).toBe(0)
  })

  it('returns null for a malformed body', () => {
    expect(parseFollowerCount(null)).toBeNull()
    expect(parseFollowerCount({})).toBeNull()
    expect(parseFollowerCount({ followerCount: '12' })).toBeNull()
    expect(parseFollowerCount({ followerCount: -1 })).toBeNull()
    expect(parseFollowerCount({ followerCount: Number.NaN })).toBeNull()
  })
})

describe('parseFollowing', () => {
  it('reads a boolean following', () => {
    expect(parseFollowing({ following: true })).toBe(true)
    expect(parseFollowing({ following: false })).toBe(false)
  })

  it('returns null (unknown) for a malformed body', () => {
    expect(parseFollowing({ following: 'true' })).toBeNull()
    expect(parseFollowing(null)).toBeNull()
    expect(parseFollowing({})).toBeNull()
  })
})
