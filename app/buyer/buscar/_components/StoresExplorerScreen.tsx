'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Ambient } from '@/components/Ambient'
import { BuyerBottomNav } from '@/components/BuyerBottomNav'
import { withSessionRetry } from '@/lib/auth/withSessionRetry'
import { getSellerDirectory, type GetSellerDirectoryResult } from '@/lib/sellerDirectoryActions'
import {
  SELLER_SEARCH_MAX_LENGTH,
  appendSellerPage,
  formatSellerFollowers,
  formatSellerRating,
  hasMoreSellerPages,
  normalizeSellerSearch,
  type SellerDirectoryCard,
} from '@/lib/sellerDirectory'
import { fallbackGradient, storeInitials } from '@/lib/visualFallbacks'

const SEARCH_DEBOUNCE_MS = 350
const CONNECTION_ERROR = 'No se pudo conectar con el servidor'

/** The server action turns server-side failures into `{ ok: false }`, but the
 * client-to-server call itself can still reject (offline, dropped connection).
 * Fold that rejection into the same error result so the UI's error and retry
 * paths handle it instead of staying stuck in a loading state. */
async function fetchSellerPage(search: string, page: number): Promise<GetSellerDirectoryResult> {
  try {
    return await withSessionRetry(() => getSellerDirectory(search, page))
  } catch {
    return { ok: false, error: CONNECTION_ERROR }
  }
}

function useSentinel(enabled: boolean, onTrigger: () => void) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onTrigger()
      },
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [enabled, onTrigger])

  return ref
}

function SellerCard({ seller }: { seller: SellerDirectoryCard }) {
  const followers = formatSellerFollowers(seller.followersCount)

  return (
    <Link href={`/buyer/sellers/${encodeURIComponent(seller.sellerId)}`} className="buyer-store-card">
      <div className="buyer-store-card-avatar-wrap">
        {seller.avatarUrl ? (
          <div className="buyer-store-avatar">
            <Image src={seller.avatarUrl} alt={seller.displayName} fill sizes="64px" className="object-cover" />
          </div>
        ) : (
          <div className="buyer-store-avatar" style={{ background: fallbackGradient(seller.sellerId) }}>
            {storeInitials(seller.displayName)}
          </div>
        )}
        {seller.live.isLive && (
          <span className="live-badge buyer-store-card-live">
            <span className="dot" />
            En vivo
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="text-[14px] font-bold text-(--ink-0) truncate">{seller.displayName}</span>
        <span className="text-[12px] text-(--ink-2)">
          {formatSellerRating(seller)}
          {followers && ` · ${followers}`}
        </span>
        {seller.store && <span className="text-[11px] text-(--ink-3) truncate">🏪 {seller.store.name}</span>}
      </div>

      <span className="seller-ghost-sm text-[12px] shrink-0">Ver perfil</span>
    </Link>
  )
}

export type StoresExplorerScreenProps = {
  initialSellers: SellerDirectoryCard[]
  initialTotal: number
  initialHasMore: boolean
  initialError: string | null
}

export function StoresExplorerScreen({ initialSellers, initialTotal, initialHasMore, initialError }: StoresExplorerScreenProps) {
  const [query, setQuery] = useState('')
  const [sellers, setSellers] = useState(initialSellers)
  const [total, setTotal] = useState(initialTotal)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [error, setError] = useState<string | null>(initialError)
  const [searching, setSearching] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreFailed, setLoadMoreFailed] = useState(false)
  const [activeSearch, setActiveSearch] = useState('')

  // The search the list belongs to; bumping requestId discards in-flight responses.
  const searchRef = useRef('')
  const requestIdRef = useRef(0)
  const loadingMoreRef = useRef(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
  }, [])

  const runSearch = useCallback(async (search: string) => {
    const requestId = ++requestIdRef.current
    searchRef.current = search
    loadingMoreRef.current = false
    setActiveSearch(search)
    setSearching(true)
    setLoadingMore(false)
    setLoadMoreFailed(false)

    const result = await fetchSellerPage(search, 0)
    if (requestId !== requestIdRef.current) return

    if (result.ok) {
      setSellers(result.page.content)
      setTotal(result.page.totalElements)
      setPage(result.page.number)
      setHasMore(hasMoreSellerPages(result.page))
      setError(null)
    } else {
      setSellers([])
      setTotal(0)
      setHasMore(false)
      setError(result.error)
    }
    setSearching(false)
  }, [])

  function handleQueryChange(value: string) {
    setQuery(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const search = normalizeSellerSearch(value)
    if (search === searchRef.current && !error) return
    debounceRef.current = setTimeout(() => void runSearch(search), SEARCH_DEBOUNCE_MS)
  }

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore) return
    const requestId = requestIdRef.current
    loadingMoreRef.current = true
    setLoadingMore(true)
    setLoadMoreFailed(false)

    const result = await fetchSellerPage(searchRef.current, page + 1)
    if (requestId !== requestIdRef.current) return

    if (result.ok) {
      setSellers((prev) => appendSellerPage(prev, result.page.content))
      setTotal(result.page.totalElements)
      setPage(result.page.number)
      setHasMore(hasMoreSellerPages(result.page))
    } else {
      setLoadMoreFailed(true)
    }
    loadingMoreRef.current = false
    setLoadingMore(false)
  }, [hasMore, page])

  const sentinelEnabled = hasMore && !loadingMore && !loadMoreFailed && !searching
  const mobileSentinelRef = useSentinel(sentinelEnabled, loadMore)
  const desktopSentinelRef = useSentinel(sentinelEnabled, loadMore)

  const content = (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display font-extrabold text-[26px] tracking-[-0.02em] text-(--ink-0)">Tiendas</h1>
        <p className="text-[12px] text-(--ink-3) mt-1">{total.toLocaleString('es-MX')} vendedores</p>
      </div>

      <div className="buyer-search-bar">
        <span className="shrink-0">🔍</span>
        <input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          maxLength={SELLER_SEARCH_MAX_LENGTH}
          placeholder="Buscar vendedor"
          aria-label="Buscar vendedor"
          className="flex-1 bg-transparent outline-none text-[14px] text-(--ink-0) placeholder:text-(--ink-3) min-w-0"
        />
      </div>

      {searching ? (
        <p className="text-[13px] text-(--ink-3) text-center py-10">Buscando vendedores...</p>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 py-10">
          <p className="text-[13px] text-red-400 text-center">{error}</p>
          <button className="seller-ghost-sm text-[12px]" onClick={() => void runSearch(normalizeSellerSearch(query))}>
            Reintentar
          </button>
        </div>
      ) : sellers.length === 0 ? (
        <p className="text-[13px] text-(--ink-3) text-center py-10">
          {activeSearch ? 'No encontramos vendedores para tu búsqueda.' : 'Todavía no hay vendedores.'}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {sellers.map((seller) => (
            <SellerCard key={seller.sellerId} seller={seller} />
          ))}
        </div>
      )}
    </div>
  )

  const footer = (
    <>
      {loadingMore && <p className="text-[12px] text-(--ink-3) text-center py-4">Cargando más...</p>}
      {loadMoreFailed && (
        <div className="flex flex-col items-center gap-2 py-4">
          <p className="text-[12px] text-(--ink-3)">No pudimos cargar más vendedores.</p>
          <button className="seller-ghost-sm text-[12px]" onClick={() => void loadMore()}>
            Reintentar
          </button>
        </div>
      )}
    </>
  )

  return (
    <>
      <Ambient />

      {/* ===== MOBILE ===== */}
      <div className="lg:hidden stage screen-enter">
        <div className="px-5 pt-5 pb-2 reveal d1">
          {content}
          <div ref={mobileSentinelRef} className="h-1" />
          {footer}
        </div>
        <BuyerBottomNav active="buscar" />
        <div className="h-24" />
      </div>

      {/* ===== DESKTOP ===== */}
      <div className="hidden lg:flex flex-col stage screen-enter">
        <div className="flex items-start justify-center py-10 px-8">
          <div className="w-full max-w-2xl">
            {content}
            <div ref={desktopSentinelRef} className="h-1" />
            {footer}
          </div>
        </div>
      </div>
    </>
  )
}
