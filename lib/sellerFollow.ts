// Error mapping and response parsing for following a seller account
// (/api/sellers/{sellerId}/follow*). Pure: shared by server actions and client code.

import { normalizeProblemCode } from './liveChat/chatErrors'

const FOLLOW_ERROR_MESSAGES: Record<string, string> = {
  SELLER_NOT_FOUND: 'Este vendedor ya no está disponible',
  CANNOT_FOLLOW_SELF: 'No puedes seguirte a ti mismo',
}

/** `code` is the problem's `code`, else its `type` slug (both normalized). */
export function sellerFollowErrorMessage(code: string | null, message: string): string {
  const normalized = normalizeProblemCode(code)
  return (normalized && FOLLOW_ERROR_MESSAGES[normalized]) || message
}

/** `{ followerCount }` body; null when it is not a non-negative number. */
export function parseFollowerCount(data: unknown): number | null {
  const value = (data as { followerCount?: unknown } | null)?.followerCount
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
}

/** `{ following }` body; null (unknown) when it is not a boolean. */
export function parseFollowing(data: unknown): boolean | null {
  const value = (data as { following?: unknown } | null)?.following
  return typeof value === 'boolean' ? value : null
}
