'use server'

import { API, parseProblem, getToken, isNextInternalError, fetchWithAuth } from './fetchWithAuth'
import { isSessionRetryError, sessionRetryResult, type SessionRetryResult } from './auth/sessionRetry'
import { parseFollowerCount, parseFollowing, sellerFollowErrorMessage } from './sellerFollow'

const NETWORK_ERROR = 'No se pudo conectar con el servidor'

const sellerPath = (sellerId: string) => `${API}/api/sellers/${encodeURIComponent(sellerId)}`

// ─── Follow / unfollow (BUYER) ────────────────────────────────────────────────

export type FollowSellerResult = { ok: true } | { ok: false; error: string; code: string | null } | SessionRetryResult

/** `POST|DELETE /api/sellers/{sellerId}/follow`: 204, idempotent. */
async function sendFollowRequest(sellerId: string, method: 'POST' | 'DELETE'): Promise<FollowSellerResult> {
  const token = await getToken()
  if (!token) return { ok: false, error: 'Inicia sesión para seguir vendedores', code: null }

  let res: Response
  try {
    res = await fetchWithAuth(`${sellerPath(sellerId)}/follow`, { method }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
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
 * anonymous callers, so no session is a real false. Null means unknown
 * (network error, non-2xx or malformed body): callers must not treat it as
 * "not following". */
export async function getSellerFollowingStatus(sellerId: string): Promise<boolean | null> {
  const token = await getToken()
  if (!token) return false
  try {
    const res = await fetchWithAuth(`${sellerPath(sellerId)}/following`, { method: 'GET', cache: 'no-store' }, token)
    if (!res.ok) return null
    return parseFollowing(await res.json())
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return null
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
