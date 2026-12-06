import { describe, expect, it } from 'vitest'
import { loginNoticeFor, postLoginPath, SESSION_RETRY_LOGIN_NOTICE } from './loginRedirect'

describe('postLoginPath', () => {
  it('returns a safe same-origin next path', () => {
    expect(postLoginPath('/buyer/lives?cat=a')).toBe('/buyer/lives?cat=a')
  })

  it('falls back to / for a protocol-relative next', () => {
    expect(postLoginPath('//evil.com')).toBe('/')
  })

  it('falls back to / for a backslash next', () => {
    expect(postLoginPath('/\\evil.com')).toBe('/')
  })

  it('falls back to / for an absolute URL', () => {
    expect(postLoginPath('https://evil.com/buyer')).toBe('/')
  })

  it('rejects control characters that URL parsers strip into //evil.com', () => {
    expect(postLoginPath('/\t/evil.com')).toBe('/')
    expect(postLoginPath('/\n/evil.com')).toBe('/')
    expect(postLoginPath(decodeURIComponent('/%09/evil.com'))).toBe('/')
  })

  it('falls back to / when next is missing', () => {
    expect(postLoginPath(undefined)).toBe('/')
    expect(postLoginPath(null)).toBe('/')
    expect(postLoginPath('')).toBe('/')
  })

  it('ignores a repeated next param', () => {
    expect(postLoginPath(['/buyer', '/home'])).toBe('/')
  })
})

describe('loginNoticeFor', () => {
  it('explains a session-retry login', () => {
    expect(loginNoticeFor('session-retry')).toBe(SESSION_RETRY_LOGIN_NOTICE)
  })

  it('shows nothing for a missing or unknown reason', () => {
    expect(loginNoticeFor(undefined)).toBeNull()
    expect(loginNoticeFor('other')).toBeNull()
    expect(loginNoticeFor(['session-retry'])).toBeNull()
  })
})
