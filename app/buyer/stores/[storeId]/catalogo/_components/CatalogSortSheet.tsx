'use client'

import { useState } from 'react'
import { createPortal } from 'react-dom'
import { CATALOG_SORT_OPTIONS, type CatalogSort } from '../../_lib/storeShowcase'

export type CatalogSortSheetProps = {
  sort: CatalogSort
  onClose: () => void
  onApply: (sort: CatalogSort) => void
  /** Products that match the current category + search, shown on the apply button. */
  resultCount: number
}

/**
 * Bottom-sheet filters for the store catalog, same look as the stores explorer
 * (`StoreFiltersSheet`). Render it only while open so the draft starts from `sort`.
 */
export function CatalogSortSheet({ sort, onClose, onApply, resultCount }: CatalogSortSheetProps) {
  const [draft, setDraft] = useState<CatalogSort>(sort)

  return createPortal(
    <>
      <div className="stock-filter-overlay" onClick={onClose} aria-hidden="true" />

      <div className="stock-filter-drawer" role="dialog" aria-modal="true" aria-label="Filtros del catálogo">
        <div className="stock-filter-handle" />

        <div className="stock-filter-header">
          <span className="stock-filter-title">Filtros</span>
          <button
            type="button"
            className="text-[12px] font-semibold text-(--ink-3) hover:text-(--ink-1) transition-colors"
            onClick={() => setDraft('destacados')}
          >
            Restablecer
          </button>
        </div>

        <div className="stock-filter-body">
          <div className="stock-filter-section">
            <span className="stock-filter-section-label">Ordenar por</span>
            <div className="stock-filter-chips">
              {CATALOG_SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`stock-filter-chip${draft === opt.value ? ' selected' : ''}`}
                  aria-pressed={draft === opt.value}
                  onClick={() => setDraft(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="stock-filter-footer">
          <button type="button" className="stock-filter-apply-btn w-full" onClick={() => onApply(draft)}>
            Ver {resultCount} {resultCount === 1 ? 'producto' : 'productos'}
          </button>
        </div>
      </div>
    </>,
    document.body,
  )
}
