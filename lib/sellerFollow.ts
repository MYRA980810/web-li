// Types, query building and response parsing for following a seller account
// (/api/sellers/{sellerId}/follow*, /api/buyer/followed-sellers). Pure: shared
// by server actions and client code.

import { normalizeProblemCode } from './liveChat/chatErrors'

/** Item of `GET /api/sellers/{sellerId}/followers` (seller-only). */
export type SellerFollowerItem = {
  userId: string
  displayName: string | null
  avatarUrl: string | null
  followedAt: string
}

/** Item of `GET /api/buyer/followed-sellers` (BUYER). */
export type FollowedSellerItem = {
  sellerId: string
  displayName: string | null
  avatarUrl: string | null
  followedAt: string
}

/** Both lists are newest-first; the backend ignores `sort`. */
export type FollowListParams = {
  page?: number
  size?: number
}

export const FOLLOW_LIST_DEFAULT_SIZE = 20
export const FOLLOW_LIST_MAX_SIZE = 100

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.trunc(value)))

export function buildFollowListQuery(params: FollowListParams): string {
  const query = new URLSearchParams()
  query.set('page', String(Math.max(0, Math.trunc(params.page ?? 0))))
  query.set('size', String(clamp(params.size ?? FOLLOW_LIST_DEFAULT_SIZE, 1, FOLLOW_LIST_MAX_SIZE)))
  return query.toString()
}

const FOLLOW_ERROR_MESSAGES: Record<string, string> = {
  SELLER_NOT_FOUND: 'Este vendedor ya no está disponible',
  CANNOT_FOLLOW_SELF: 'No puedes seguirte a ti mismo',
  FOLLOWERS_LIST_FORBIDDEN: 'Solo el vendedor puede ver sus seguidores',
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

/** `{ following }` body; anything but a literal true counts as not following. */
export function parseFollowing(data: unknown): boolean {
  return (data as { following?: unknown } | null)?.following === true
}
