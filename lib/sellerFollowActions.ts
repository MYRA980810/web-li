'use server'

import { API, parseProblem, getToken, requireToken, isNextInternalError, fetchWithAuth } from './fetchWithAuth'
import type { Page } from './orderList'
import {
  buildFollowListQuery,
  parseFollowerCount,
  parseFollowing,
  sellerFollowErrorMessage,
  type FollowedSellerItem,
  type FollowListParams,
  type SellerFollowerItem,
} from './sellerFollow'

const NETWORK_ERROR = 'No se pudo conectar con el servidor'

const sellerPath = (sellerId: string) => `${API}/api/sellers/${encodeURIComponent(sellerId)}`

// ─── Follow / unfollow (BUYER) ────────────────────────────────────────────────

export type FollowSellerResult = { ok: true } | { ok: false; error: string; code: string | null }

/** `POST|DELETE /api/sellers/{sellerId}/follow`: 204, idempotent. */
async function sendFollowRequest(sellerId: string, method: 'POST' | 'DELETE'): Promise<FollowSellerResult> {
  const token = await getToken()
  if (!token) return { ok: false, error: 'Inicia sesión para seguir vendedores', code: null }

  let res: Response
  try {
    res = await fetchWithAuth(`${sellerPath(sellerId)}/follow`, { method }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, error: NETWORK_ERROR, code: null }
  }

  if (res.ok) return { ok: true }
  const { message, code } = await parseProblem(res)
  return { ok: false, error: sellerFollowErrorMessage(code, message), code }
}

export async function followSeller(sellerId: string): Promise<FollowSellerResult> {
  return sendFollowRequest(sellerId, 'POST')
}

export async function unfollowSeller(sellerId: string): Promise<FollowSellerResult> {
  return sendFollowRequest(sellerId, 'DELETE')
}

// ─── Status and count (public) ────────────────────────────────────────────────

/** `GET /api/sellers/{sellerId}/following` is public and returns false for
 * anonymous callers; any failure here also resolves to false. */
export async function getSellerFollowingStatus(sellerId: string): Promise<boolean> {
  const token = await getToken()
  if (!token) return false
  try {
    const res = await fetchWithAuth(`${sellerPath(sellerId)}/following`, { method: 'GET', cache: 'no-store' }, token)
    if (!res.ok) return false
    return parseFollowing(await res.json())
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return false
  }
}

export type GetSellerFollowerCountResult =
  | { ok: true; count: number }
  | { ok: false; error: string }

/** Public `GET /api/sellers/{sellerId}/followers/count`. */
export async function getSellerFollowerCount(sellerId: string): Promise<GetSellerFollowerCountResult> {
  let res: Response
  try {
    res = await fetch(`${sellerPath(sellerId)}/followers/count`, { cache: 'no-store' })
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, error: NETWORK_ERROR }
  }

  if (!res.ok) {
    const { message, code } = await parseProblem(res)
    return { ok: false, error: sellerFollowErrorMessage(code, message) }
  }

  let count: number | null = null
  try {
    count = parseFollowerCount(await res.json())
  } catch {
    // malformed body: fall through to the generic error
  }
  return count === null ? { ok: false, error: 'Ocurrió un error inesperado' } : { ok: true, count }
}

// ─── Lists ────────────────────────────────────────────────────────────────────

export type FollowListResult<T> =
  | { ok: true; page: Page<T> }
  | { ok: false; error: string; code: string | null }

async function fetchFollowList<T>(url: string): Promise<FollowListResult<T>> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(url, { method: 'GET', cache: 'no-store' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, error: NETWORK_ERROR, code: null }
  }

  if (!res.ok) {
    const { message, code } = await parseProblem(res)
    return { ok: false, error: sellerFollowErrorMessage(code, message), code }
  }

  return { ok: true, page: (await res.json()) as Page<T> }
}

/** SELLER, own id only; anyone else gets 403 FOLLOWERS_LIST_FORBIDDEN. */
export async function getSellerFollowers(
  sellerId: string,
  params: FollowListParams = {},
): Promise<FollowListResult<SellerFollowerItem>> {
  return fetchFollowList(`${sellerPath(sellerId)}/followers?${buildFollowListQuery(params)}`)
}

/** BUYER. Sellers the current buyer follows. */
export async function getFollowedSellers(params: FollowListParams = {}): Promise<FollowListResult<FollowedSellerItem>> {
  return fetchFollowList(`${API}/api/buyer/followed-sellers?${buildFollowListQuery(params)}`)
}
