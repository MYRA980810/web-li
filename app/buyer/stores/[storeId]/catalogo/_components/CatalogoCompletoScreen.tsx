'use client'

import { useMemo, useState } from 'react'
import type { BuyerProductCardView, BuyerStoreView } from '@/lib/types'
import {
  CATALOG_SORT_OPTIONS,
  filterCatalog,
  groupCategories,
  sortCatalog,
  type CatalogSort,
} from '../../_lib/storeShowcase'
import { CatalogProductTile } from './CatalogProductTile'
import { CatalogSortSheet } from './CatalogSortSheet'

export type CatalogoCompletoScreenProps = {
  store: BuyerStoreView
  products: BuyerProductCardView[]
  /** Preselected category from `?category=`; ignored when the store has no such category. */
  initialCategory: string | null
  /** Prefilled search from `?q=`. */
  initialQuery: string
}

export function CatalogoCompletoScreen({ store, products, initialCategory, initialQuery }: CatalogoCompletoScreenProps) {
  const categories = useMemo(() => groupCategories(products), [products])
  const [category, setCategory] = useState<string | null>(() =>
    initialCategory != null && categories.some((c) => c.name === initialCategory) ? initialCategory : null,
  )
  const [query, setQuery] = useState(initialQuery)
  const [sort, setSort] = useState<CatalogSort>('destacados')

  const visible = useMemo(
    () => sortCatalog(filterCatalog(products, { category, query }), sort),
    [products, category, query, sort],
  )

  const [sheetOpen, setSheetOpen] = useState(false)
  const hasActiveSort = sort !== 'destacados'
  const sortLabel = CATALOG_SORT_OPTIONS.find((o) => o.value === sort)?.label ?? ''

  const sidebarItems =[{ key: null, name: 'Todo', count: products.length }, ...categories.map((c) => ({ key: c.name, ...c }))]

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 min-h-0 px-4 pt-4 flex flex-col gap-4 reveal d1">
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="buyer-search-bar flex-1">
          <span className="shrink-0" aria-hidden="true">🔍</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Buscar en ${store.name}`}
            aria-label={`Buscar en ${store.name}`}
            className="flex-1 bg-transparent outline-none text-[14px] text-(--ink-0) placeholder:text-(--ink-3) min-w-0"
          />
        </div>
        <button
          type="button"
          className="buyer-icon-btn"
          style={{ width: 46, height: 46 }}
          onClick={() => setSheetOpen(true)}
          aria-label="Filtros"
        >
          🎚
          {hasActiveSort && <span className="buyer-icon-btn-badge">1</span>}
        </button>
      </div>

      <div className="flex-1 min-h-0 flex gap-3">
        <nav className="flex flex-col gap-1.5 w-[84px] shrink-0 overflow-y-auto scrollbar-hide pb-32" aria-label="Categorías">
          {sidebarItems.map((item) => (
            <button
              key={item.key ?? '__all__'}
              type="button"
              className={`buyer-category-sidebar-item${category === item.key ? ' active' : ''}`}
              aria-pressed={category === item.key}
              onClick={() => setCategory(item.key)}
            >
              <span className="break-words">{item.name}</span>
              <span className="buyer-category-sidebar-count">
                {item.count} {item.count === 1 ? 'producto' : 'productos'}
              </span>
            </button>
          ))}
        </nav>

        <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 shrink-0">
            <span className="font-display font-bold text-[15px] text-(--ink-0) truncate">
              {category ?? 'Todo'} · {visible.length}
            </span>
            {hasActiveSort && (
              <span className="stock-filter-chip selected !cursor-default shrink-0">
                {sortLabel}
                <button
                  type="button"
                  className="ml-1"
                  aria-label="Quitar orden"
                  onClick={() => setSort('destacados')}
                >
                  ✕
                </button>
              </span>
            )}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-hide pb-32">
            {visible.length === 0 ? (
              <p className="text-[13px] text-(--ink-3) text-center py-10">Sin productos para este filtro.</p>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                {visible.map((p) => (
                  <CatalogProductTile key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {sheetOpen && (
        <CatalogSortSheet
          sort={sort}
          resultCount={visible.length}
          onClose={() => setSheetOpen(false)}
          onApply={(next) => {
            setSort(next)
            setSheetOpen(false)
          }}
        />
      )}
    </div>
  )
}
