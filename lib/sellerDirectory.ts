// Pure, isomorphic helpers for the buyer seller directory (`GET /api/sellers`,
// backend PR #59). The server fixes the order (live first, then rating, review
// count, newest, sellerId), so nothing here re-sorts.

/** Backend rejects longer `q` values with a 400. */
export const SELLER_SEARCH_MAX_LENGTH = 100

export const SELLER_DIRECTORY_PAGE_SIZE = 20

export type SellerDirectoryCard = {
  sellerId: string
  displayName: string
  avatarUrl: string | null
  /** 2 decimals; null = no reviews. */
  averageRating: number | null
  reviewCount: number
  /** null = lookup failed: hide the count, never render "0". */
  followersCount: number | null
  /** Can lag a few seconds. Badge only, no realtime logic on top of it. */
  live: { isLive: boolean; liveId: string | null }
  /** null = no store, deactivated, suspended or lookup failed. */
  store: { slug: string; name: string } | null
}

/** Spring `Page<T>`: only the fields this endpoint documents. */
export type SellerDirectoryPage = {
  content: SellerDirectoryCard[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

/** Trimmed and capped at the backend limit. Empty string = no filter. */
export function normalizeSellerSearch(raw: string): string {
  return raw.trim().slice(0, SELLER_SEARCH_MAX_LENGTH)
}

export type SellerDirectoryQuery = { q: string; page: number; size: number }

export function buildSellerDirectoryQuery({ q, page, size }: SellerDirectoryQuery): string {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  const search = normalizeSellerSearch(q)
  if (search) params.set('q', search)
  return params.toString()
}

export function hasMoreSellerPages(page: Pick<SellerDirectoryPage, 'number' | 'totalPages'>): boolean {
  return page.number + 1 < page.totalPages
}

/** Appends the next page in server order. Offset pages can shift between
 * requests (live status changes the order), so already-listed sellers are
 * dropped instead of rendered twice. */
export function appendSellerPage(
  previous: readonly SellerDirectoryCard[],
  next: readonly SellerDirectoryCard[],
): SellerDirectoryCard[] {
  const seen = new Set(previous.map((c) => c.sellerId))
  return [...previous, ...next.filter((c) => !seen.has(c.sellerId))]
}

/** "★ 4.6 · 37 reseñas", or "Sin reseñas" when there is no rating. Tolerates
 * undefined/non-finite values so one bad card can never crash the list. */
export function formatSellerRating(card: Pick<SellerDirectoryCard, 'averageRating' | 'reviewCount'>): string {
  const rating = card.averageRating
  if (rating == null || !Number.isFinite(rating)) return 'Sin reseñas'
  const count = Number.isFinite(card.reviewCount) ? card.reviewCount : 0
  const reviews = count === 1 ? '1 reseña' : `${count.toLocaleString('es-MX')} reseñas`
  return `★ ${rating.toFixed(1)} · ${reviews}`
}

/** "1,234 seguidores"; null (hide it) when the count is unknown. */
export function formatSellerFollowers(count: number | null): string | null {
  if (count == null || !Number.isFinite(count)) return null
  return count === 1 ? '1 seguidor' : `${count.toLocaleString('es-MX')} seguidores`
}

const DEFAULT_SELLER_DISPLAY_NAME = 'Vendedor'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** Validates one card from the backend. Entries without a usable `sellerId`
 * (the card key and profile link) are dropped (null); every display field the
 * card can render without is coerced to its documented "unknown" value, so a
 * single malformed card never takes down the whole list. */
export function normalizeSellerDirectoryCard(raw: unknown): SellerDirectoryCard | null {
  if (!isRecord(raw)) return null
  const sellerId = nonEmptyString(raw.sellerId)
  if (!sellerId) return null

  const live = isRecord(raw.live) ? raw.live : null
  const store = isRecord(raw.store) ? raw.store : null
  const storeSlug = store ? nonEmptyString(store.slug) : null
  const storeName = store ? nonEmptyString(store.name) : null

  return {
    sellerId,
    displayName: nonEmptyString(raw.displayName) ?? DEFAULT_SELLER_DISPLAY_NAME,
    avatarUrl: nonEmptyString(raw.avatarUrl),
    averageRating: finiteNumber(raw.averageRating),
    reviewCount: finiteNumber(raw.reviewCount) ?? 0,
    followersCount: finiteNumber(raw.followersCount),
    live: {
      isLive: live?.isLive === true,
      liveId: live ? nonEmptyString(live.liveId) : null,
    },
    store: storeSlug && storeName ? { slug: storeSlug, name: storeName } : null,
  }
}

export function sellerDirectoryErrorMessage(status: number, message: string): string {
  if (status === 403) return 'Solo las cuentas de comprador pueden ver vendedores'
  if (status === 400) return 'La búsqueda no es válida'
  return message
}
