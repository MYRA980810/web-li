'use server'

import { API, parseProblem, parseProblemDetail, getToken, isNextInternalError } from './fetchWithAuth'
import {
  classifySellerProfileFailure,
  classifyStoreLookupFailure,
  type SellerProfileFailure,
  type StoreLookupFailure,
} from './storeLookup'

// ─── Types ────────────────────────────────────────────────────────────────────

export type PageResponse<T> = {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
}

export type StoreCardResponse = {
  id: string
  name: string
  slug: string
  description: string | null
  logoUrl: string | null
  averageRating: number
  reviewCount: number
  rankingPosition: number | null
  followerCount: number
  liveNow: boolean
  /** PR D (#52): false while the store is paused (temporarilyClosed). */
  openForSales: boolean
  /** PR D (#52): true when the seller paused the store (visible, no purchases). */
  temporarilyClosed: boolean
  /** PR E (#53): user UUID of the seller who owns the store (seller profile id). */
  ownerId: string
}

export type StoreReviewResponse = {
  sellerId: string
  /** Informational only; null for orders of a store-less seller. */
  storeId: string | null
  buyerDisplayName: string | null
  descriptionAccuracyRating: number
  packagingConditionRating: number
  deliveryTimelinessRating: number
  sellerAttentionRating: number
  rankingImpactScore: number
  comment: string | null
  anonymous: boolean
  photoUrls: string[]
  productRatings: { productId: string; rating: number }[]
  createdAt: string
  /** PR D (#52): mean of the 4 ratings rounded to 0.5 steps. Paint stars with it. */
  overallRating: number
  /** PR D (#52): null when its lookup failed. */
  salesChannel: 'LIVE' | 'STORE' | null
  /** PR D (#52): title of the live the review's order was bought in; null for
   * store purchases or when its lookup failed. */
  purchasedInLiveTitle: string | null
}

/** Same item shape for `/api/sellers/{id}/reviews`, `/api/stores/{id}/reviews`
 * and `/api/products/{id}/reviews` (handoff §11.1, PR D). */
export type SellerReviewResponse = StoreReviewResponse

// ─── getStores ────────────────────────────────────────────────────────────────

export type GetStoresResult =
  | { ok: true;  page: PageResponse<StoreCardResponse> }
  | { ok: false; error: string }

/** Public store explorer listing. No filter/sort params exist server-side —
 * only pagination. Callers filter/sort the accumulated list client-side. */
export async function getStores(page = 0, size = 20): Promise<GetStoresResult> {
  const params = new URLSearchParams({ page: String(page), size: String(size) })

  let res: Response
  try {
    res = await fetch(`${API}/api/stores?${params}`)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const page_ = await res.json()
  return { ok: true, page: page_ as PageResponse<StoreCardResponse> }
}

// ─── getStoreBySlug ───────────────────────────────────────────────────────────

export type StoreLookupResult =
  | { ok: true; store: StoreCardResponse }
  | { ok: false; reason: StoreLookupFailure }

/** Public `GET /api/stores/{slug}`. A paused store is a 200 with
 * `temporarilyClosed`; deactivated / suspended / unknown slugs are 404s told
 * apart by their problem `code` (see classifyStoreLookupFailure). */
export async function lookupStoreBySlug(slug: string): Promise<StoreLookupResult> {
  let res: Response
  try {
    res = await fetch(`${API}/api/stores/${encodeURIComponent(slug)}`)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, reason: 'error' }
  }

  if (!res.ok) {
    const { code } = await parseProblem(res)
    return { ok: false, reason: classifyStoreLookupFailure(res.status, code) }
  }

  try {
    return { ok: true, store: (await res.json()) as StoreCardResponse }
  } catch {
    return { ok: false, reason: 'error' }
  }
}

/** Null on any failure; use lookupStoreBySlug when the reason matters. */
export async function getStoreBySlug(slug: string): Promise<StoreCardResponse | null> {
  const result = await lookupStoreBySlug(slug)
  return result.ok ? result.store : null
}

// ─── getSellerProfile ─────────────────────────────────────────────────────────

/** Public seller profile (`GET /api/sellers/{sellerId}/profile`). Every field is
 * always present; `null` means "unknown" (its lookup failed). `store` is null
 * when the seller has no store or it is deactivated / suspended — the UI must
 * not distinguish why. PR D (#52) added `store.openForSales`, `followersCount`,
 * `isFollowing` and `ratingBreakdown`. */
export type SellerProfileResponse = {
  sellerId: string
  displayName: string | null
  avatarUrl: string | null
  city: string | null
  livesCount: number | null
  averageRating: number | null
  reviewCount: number | null
  store: { slug: string; name: string; openForSales: boolean } | null
  followersCount: number | null
  /** False for anonymous callers. */
  isFollowing: boolean | null
  /** Always the 5 keys "1".."5" (0 when there are no reviews). */
  ratingBreakdown: Record<string, number> | null
}

export type SellerProfileResult =
  | { ok: true; profile: SellerProfileResponse }
  | { ok: false; reason: SellerProfileFailure }

/** The endpoint is public; the session token (when present) is sent only so
 * `isFollowing` reflects the viewer. An invalid or expired token is treated
 * as anonymous by the backend (no 401), so no refresh is attempted. */
export async function fetchSellerProfile(sellerId: string): Promise<SellerProfileResult> {
  const token = await getToken()
  let res: Response
  try {
    res = await fetch(`${API}/api/sellers/${encodeURIComponent(sellerId)}/profile`, {
      cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, reason: 'error' }
  }

  if (!res.ok) return { ok: false, reason: classifySellerProfileFailure(res.status) }

  try {
    return { ok: true, profile: (await res.json()) as SellerProfileResponse }
  } catch {
    return { ok: false, reason: 'error' }
  }
}

/** Returns null on 404 (unknown/disabled seller), any other non-OK status or a
 * network failure — callers degrade instead of failing the page. */
export async function getSellerProfile(sellerId: string): Promise<SellerProfileResponse | null> {
  const result = await fetchSellerProfile(sellerId)
  return result.ok ? result.profile : null
}

// ─── getStoreById ─────────────────────────────────────────────────────────────

/**
 * WORKAROUND: the backend has no by-id store lookup, only by-slug
 * (`GET /api/stores/{slug}`). Cart lines and the product-detail page only
 * carry a `storeId`, so this scans the store listing instead of a real
 * lookup. Backend debt — flag for a real `GET /api/stores/by-id/{id}` or a
 * batch `?ids=` endpoint if this ever needs to scale past a few hundred stores.
 */
export async function getStoreById(storeId: string): Promise<StoreCardResponse | null> {
  const result = await getStores(0, 200)
  if (!result.ok) return null
  return result.page.content.find((s) => s.id === storeId) ?? null
}

// ─── getStoreReviews ──────────────────────────────────────────────────────────

export type GetStoreReviewsResult =
  | { ok: true;  page: PageResponse<StoreReviewResponse> }
  | { ok: false; error: string }

export async function getStoreReviews(storeId: string, page = 0, size = 20): Promise<GetStoreReviewsResult> {
  const params = new URLSearchParams({ page: String(page), size: String(size) })

  let res: Response
  try {
    res = await fetch(`${API}/api/stores/${storeId}/reviews?${params}`)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const page_ = await res.json()
  return { ok: true, page: page_ as PageResponse<StoreReviewResponse> }
}

// ─── getSellerReviews ─────────────────────────────────────────────────────────

export type GetSellerReviewsResult =
  | { ok: true;  page: PageResponse<SellerReviewResponse> }
  | { ok: false; error: string }

/** Public `GET /api/sellers/{sellerId}/reviews`, most recent first. An unknown
 * seller is an empty page, not a 404. */
export async function getSellerReviews(sellerId: string, page = 0, size = 20): Promise<GetSellerReviewsResult> {
  const params = new URLSearchParams({ page: String(page), size: String(size) })

  let res: Response
  try {
    res = await fetch(`${API}/api/sellers/${encodeURIComponent(sellerId)}/reviews?${params}`, { cache: 'no-store' })
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  try {
    return { ok: true, page: (await res.json()) as PageResponse<SellerReviewResponse> }
  } catch {
    return { ok: false, error: 'Ocurrió un error inesperado' }
  }
}
