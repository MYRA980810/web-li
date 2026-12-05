import type { BuyerProductCardView } from '@/lib/types'

/** Category bucket for products the seller left uncategorized. */
export const UNCATEGORIZED_LABEL = 'Otros'

export type CategoryCount = { name: string; count: number }

export type RankedProduct = { rank: number; product: BuyerProductCardView; sold: number }

export type CatalogSort = 'destacados' | 'en_vivo' | 'mejor_valorado' | 'precio'

export const CATALOG_SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
  { value: 'destacados', label: 'Destacados' },
  { value: 'en_vivo', label: 'En vivo' },
  { value: 'mejor_valorado', label: 'Mejor valorado' },
  { value: 'precio', label: 'Precio' },
]

export type QuickAddDecision = { kind: 'add'; variantId: string | null } | { kind: 'navigate' } | { kind: 'unavailable' }

export function categoryOf(product: BuyerProductCardView): string {
  return product.category ?? UNCATEGORIZED_LABEL
}

/** Whole-number discount against the compare-at price; null when there is no real discount. */
export function discountPercent(price: number, compareAtPrice: number | null): number | null {
  if (compareAtPrice == null || compareAtPrice <= price || compareAtPrice <= 0) return null
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
}

export function discountBadgeText(product: BuyerProductCardView): string | null {
  const label = product.discountLabel?.trim()
  if (label) return label
  const pct = discountPercent(product.price, product.compareAtPrice)
  return pct == null ? null : `-${pct}%`
}

/** Products priced below their compare-at price, biggest discount first. */
export function selectOffers(products: BuyerProductCardView[]): BuyerProductCardView[] {
  return products
    .map((product) => ({ product, pct: discountPercent(product.price, product.compareAtPrice) }))
    .filter((o): o is { product: BuyerProductCardView; pct: number } => o.pct != null)
    .sort((a, b) => b.pct - a.pct)
    .map((o) => o.product)
}

/** Share of the stock already sold: sold / (sold + available), 0-100. */
export function soldPercent(soldCount: number, availableQuantity: number): number {
  const total = soldCount + Math.max(availableQuantity, 0)
  if (total <= 0) return 0
  return Math.min(100, Math.round((soldCount / total) * 100))
}

export function rankBestSellers(
  products: BuyerProductCardView[],
  soldCountOf: (product: BuyerProductCardView) => number,
  limit = 5,
): RankedProduct[] {
  return products
    .map((product) => ({ product, sold: soldCountOf(product) }))
    .filter((p) => p.sold > 0)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, limit)
    .map((p, i) => ({ rank: i + 1, ...p }))
}

/** Product count per category, largest first (ties by name), uncategorized last. */
export function groupCategories(products: BuyerProductCardView[]): CategoryCount[] {
  const counts = new Map<string, number>()
  for (const product of products) {
    const key = categoryOf(product)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) => {
    if (a.name === UNCATEGORIZED_LABEL) return 1
    if (b.name === UNCATEGORIZED_LABEL) return -1
    return b.count - a.count || a.name.localeCompare(b.name, 'es')
  })
}

export function filterCatalog(
  products: BuyerProductCardView[],
  { category, query }: { category: string | null; query: string },
): BuyerProductCardView[] {
  const needle = query.trim().toLowerCase()
  return products.filter((p) => {
    if (category != null && categoryOf(p) !== category) return false
    if (needle && !p.name.toLowerCase().includes(needle)) return false
    return true
  })
}

export function sortCatalog(products: BuyerProductCardView[], sort: CatalogSort): BuyerProductCardView[] {
  switch (sort) {
    case 'en_vivo':
      return products.filter((p) => p.isLive)
    case 'mejor_valorado':
      return [...products].sort((a, b) => b.rating - a.rating)
    case 'precio':
      return [...products].sort((a, b) => a.price - b.price)
    default:
      return [...products]
  }
}

/** What the "+" button does: add directly, open the product page to pick a variant, or nothing. */
export function resolveQuickAdd(product: BuyerProductCardView): QuickAddDecision {
  if (product.requiresVariantSelection || product.exclusiveToActiveLive) return { kind: 'navigate' }
  if (product.availableQuantity <= 0) return { kind: 'unavailable' }
  return { kind: 'add', variantId: product.quickAddVariantId }
}

export function productHref(product: Pick<BuyerProductCardView, 'id' | 'storeId'>): string {
  return `/buyer/product/${encodeURIComponent(product.id)}?storeId=${encodeURIComponent(product.storeId)}`
}

export function storeHref(storeId: string): string {
  return `/buyer/stores/${encodeURIComponent(storeId)}`
}

export function offersHref(storeId: string): string {
  return `${storeHref(storeId)}/ofertas`
}

export function catalogHref(storeId: string, filters: { category?: string; q?: string } = {}): string {
  const params = new URLSearchParams()
  if (filters.category) params.set('category', filters.category)
  const q = filters.q?.trim()
  if (q) params.set('q', q)
  const query = params.toString()
  return `${storeHref(storeId)}/catalogo${query ? `?${query}` : ''}`
}

export function formatSlideCounter(index: number, total: number): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(index + 1)} / ${pad(total)}`
}
