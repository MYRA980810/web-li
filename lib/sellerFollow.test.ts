import { describe, expect, it } from 'vitest'
import { buildFollowListQuery, parseFollowerCount, parseFollowing, sellerFollowErrorMessage } from './sellerFollow'

describe('buildFollowListQuery', () => {
  it('sends default paging when nothing is given', () => {
    expect(buildFollowListQuery({})).toBe('page=0&size=20')
  })

  it('clamps size to 1..100 and page to >= 0', () => {
    expect(new URLSearchParams(buildFollowListQuery({ size: 500 })).get('size')).toBe('100')
    expect(new URLSearchParams(buildFollowListQuery({ size: 0 })).get('size')).toBe('1')
    expect(new URLSearchParams(buildFollowListQuery({ page: -1 })).get('page')).toBe('0')
    expect(buildFollowListQuery({ page: 2.7, size: 30 })).toBe('page=2&size=30')
  })
})

describe('sellerFollowErrorMessage', () => {
  it('maps SELLER_NOT_FOUND from the code or the type slug', () => {
    expect(sellerFollowErrorMessage('SELLER_NOT_FOUND', 'raw')).toBe('Este vendedor ya no está disponible')
    expect(sellerFollowErrorMessage('seller-not-found', 'raw')).toBe('Este vendedor ya no está disponible')
  })

  it('maps CANNOT_FOLLOW_SELF', () => {
    expect(sellerFollowErrorMessage('CANNOT_FOLLOW_SELF', 'raw')).toBe('No puedes seguirte a ti mismo')
  })

  it('maps FOLLOWERS_LIST_FORBIDDEN', () => {
    expect(sellerFollowErrorMessage('FOLLOWERS_LIST_FORBIDDEN', 'raw')).toBe('Solo el vendedor puede ver sus seguidores')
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
  it('is true only for a literal true', () => {
    expect(parseFollowing({ following: true })).toBe(true)
    expect(parseFollowing({ following: false })).toBe(false)
    expect(parseFollowing({ following: 'true' })).toBe(false)
    expect(parseFollowing(null)).toBe(false)
    expect(parseFollowing({})).toBe(false)
  })
})
