import { describe, expect, it } from 'vitest'
import { classifySellerProfileFailure, classifyStoreLookupFailure } from './storeLookup'

describe('classifyStoreLookupFailure', () => {
  it('maps the STORE_SUSPENDED code (or its type slug) to suspended', () => {
    expect(classifyStoreLookupFailure(404, 'STORE_SUSPENDED')).toBe('suspended')
    expect(classifyStoreLookupFailure(404, 'store-suspended')).toBe('suspended')
  })

  it('maps the STORE_DEACTIVATED code (or its type slug) to deactivated', () => {
    expect(classifyStoreLookupFailure(404, 'STORE_DEACTIVATED')).toBe('deactivated')
    expect(classifyStoreLookupFailure(404, 'store-deactivated')).toBe('deactivated')
  })

  it('treats a 404 without a known code as a plain not-found', () => {
    expect(classifyStoreLookupFailure(404, null)).toBe('not-found')
    expect(classifyStoreLookupFailure(404, 'store-not-found')).toBe('not-found')
    expect(classifyStoreLookupFailure(404, 'SOMETHING_ELSE')).toBe('not-found')
  })

  it('treats every non-404 failure as a transient error, whatever its code', () => {
    expect(classifyStoreLookupFailure(500, null)).toBe('error')
    expect(classifyStoreLookupFailure(503, 'STORE_SUSPENDED')).toBe('error')
    expect(classifyStoreLookupFailure(0, null)).toBe('error')
  })
})

describe('classifySellerProfileFailure', () => {
  it('maps 404 (unknown/unavailable seller) and 400 (non-UUID id) to not-found', () => {
    expect(classifySellerProfileFailure(404)).toBe('not-found')
    expect(classifySellerProfileFailure(400)).toBe('not-found')
  })

  it('maps 5xx, network (0) and anything else to a retryable error', () => {
    expect(classifySellerProfileFailure(500)).toBe('error')
    expect(classifySellerProfileFailure(503)).toBe('error')
    expect(classifySellerProfileFailure(0)).toBe('error')
    expect(classifySellerProfileFailure(403)).toBe('error')
  })
})
