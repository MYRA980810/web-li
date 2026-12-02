import type { useSellerOrderList } from './useSellerOrderList'

export type OrderListStatusProps = {
  list: ReturnType<typeof useSellerOrderList>
  /** Rows shown after client-side filtering (search). */
  visibleCount: number
  emptyLabel: string
}

/** Loading, error, empty and "Cargar más" states shared by the Ventas lists. */
export function OrderListStatus({ list, visibleCount, emptyLabel }: OrderListStatusProps) {
  if (list.loading) return <p className="text-[13px] text-(--ink-3) text-center py-8">Cargando pedidos...</p>

  return (
    <>
      {list.error && (
        <div className="flex flex-col items-center gap-3 py-4">
          <p className="text-[13px] text-[#f87171] text-center">{list.error}</p>
          {list.orders.length === 0 && (
            <button type="button" className="seller-ghost-sm justify-center" onClick={list.retry}>
              Reintentar
            </button>
          )}
        </div>
      )}
      {!list.error && visibleCount === 0 && (
        <p className="text-[13px] text-(--ink-3) text-center py-8">{emptyLabel}</p>
      )}
      {list.hasMore && (
        <button
          type="button"
          className="seller-ghost-sm w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
          onClick={list.loadMore}
          disabled={list.loadingMore}
        >
          {list.loadingMore ? 'Cargando...' : 'Cargar más'}
        </button>
      )}
    </>
  )
}
