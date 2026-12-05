/**
 * Store showcase mocks — the ONLY place where data the backend does not
 * provide yet is faked. Every export is a small swap point: replace its body
 * with real data once the backend ships the field; screens stay untouched.
 *
 * Tracked in Notion "Fix pendientes — Frontend".
 *
 * Keep this module free of React imports: it is used by Server Components.
 */
import type { BuyerProductCardView } from '@/lib/types'

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend"
// (no featured flag / tag per product).
export const FEATURED_TAGS = ['NUEVA COLECCIÓN', 'ELEGIDO', 'TENDENCIA'] as const

export type FeaturedTag = (typeof FEATURED_TAGS)[number]

export type FeaturedProduct = { product: BuyerProductCardView; tag: FeaturedTag }

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend"
// Featured = live (pinned) products first, then newest by createdAt.
export function selectMockFeaturedProducts(products: BuyerProductCardView[], limit = 3): FeaturedProduct[] {
  return [...products]
    .sort((a, b) => Number(b.isLive) - Number(a.isLive) || Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, Math.min(limit, FEATURED_TAGS.length))
    .map((product, i) => ({ product, tag: FEATURED_TAGS[i]! }))
}

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend"
// (no offer end time). Offers "end" at the end of the buyer's local day.
export function getMockOfferEndsAt(now: number): number {
  const end = new Date(now)
  end.setHours(23, 59, 59, 999)
  return end.getTime()
}

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend"
// (no units-sold-this-month). Returns the ALL-TIME soldCount as a stand-in
// even though the UI labels the ranking "Este mes".
export function getMockMonthlySoldCount(product: BuyerProductCardView): number {
  return product.soldCount
}

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend"
// (no favorites API). Favorites live only in this browser's localStorage.
export const MOCK_FAVORITES_STORAGE_KEY = 'livento.buyer.favoriteProducts'

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend"
export function parseMockFavorites(raw: string | null): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend"
export function toggleMockFavorite(ids: string[], productId: string): string[] {
  return ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]
}
