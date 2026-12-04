// Failure classification for public store and seller-profile lookups
// (GET /api/stores/{slug}, GET /api/sellers/{sellerId}/profile). Pure: shared
// by server actions and their tests.

import { normalizeProblemCode } from './liveChat/chatErrors'

/** Why `GET /api/stores/{slug}` did not return a store. */
export type StoreLookupFailure = 'deactivated' | 'suspended' | 'not-found' | 'error'

/** Only a 404 says something about the store itself; its `code` (or `type`
 * slug) tells deactivated and suspended apart. A suspended store that is also
 * deactivated arrives as STORE_SUSPENDED (the backend resolves the precedence). */
export function classifyStoreLookupFailure(status: number, code: string | null): StoreLookupFailure {
  if (status !== 404) return 'error'
  switch (normalizeProblemCode(code)) {
    case 'STORE_SUSPENDED':
      return 'suspended'
    case 'STORE_DEACTIVATED':
      return 'deactivated'
    default:
      return 'not-found'
  }
}

/** Why `GET /api/sellers/{sellerId}/profile` did not return a profile. */
export type SellerProfileFailure = 'not-found' | 'error'

/** 404 (unknown, deactivated or non-seller id) and 400 (id is not a UUID) are
 * "not found"; anything else (5xx, network) is a retryable error. */
export function classifySellerProfileFailure(status: number): SellerProfileFailure {
  return status === 404 || status === 400 ? 'not-found' : 'error'
}
