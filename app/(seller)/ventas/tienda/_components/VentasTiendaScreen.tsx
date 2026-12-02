'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Ambient } from '@/components/Ambient'
import { SellerBottomNav } from '@/components/SellerBottomNav'
import { formatMxnWhole } from '@/lib/format'
import type { OrderListFilters } from '@/lib/orderList'
import { ORDER_STATUS_META, periodStart, type SellerOrderView } from '@/lib/sellerOrderView'
import { PERIOD_LABELS, type StoreReportPeriod } from './mockTienda'
import { OrderListStatus } from '../../_components/OrderListStatus'
import { OrderThumb } from '../../_components/OrderThumb'
import { SellerOrderDetailOverlay } from '../../_components/SellerOrderDetailOverlay'
import { useSellerOrderList } from '../../_components/useSellerOrderList'

type FilterTab = StoreReportPeriod

/** Paid-and-later store sales (never OPEN, unpaid orders). */
function storeSalesFilters(period: FilterTab): OrderListFilters {
  return { channel: 'STORE', status: ['PAID', 'SHIPPED', 'DELIVERED'], from: periodStart(period, new Date()) }
}

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'recientes', label: 'Recientes' },
  { id: 'hoy', label: 'Hoy' },
  { id: 'semana', label: 'Semana' },
  { id: 'mes', label: 'Mes' },
]

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 2v8M4.5 7L8 10.5 11.5 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.5 12.5v1a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

function SaleRow({ sale, onOpen }: { sale: SellerOrderView; onOpen: () => void }) {
  const meta = ORDER_STATUS_META[sale.status]

  return (
    <button type="button" className={`live-order-row status-${meta.rowClass}`} onClick={onOpen}>
      <OrderThumb src={sale.imageUrl} alt={sale.productLabel} />
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[13px] font-bold text-(--ink-0) truncate">{sale.productLabel}</span>
          <span className="text-[13px] font-bold text-(--ink-0) shrink-0">
            {formatMxnWhole(sale.amount)} <span className="text-[10px] font-semibold text-(--ink-3)">MXN</span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-(--ink-3) truncate">{sale.orderCode}</span>
          <span className="text-[10px] text-(--ink-3) shrink-0">
            {sale.dateLabel} · {sale.timeLabel}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <span className={`account-status-pill ${meta.pillClass}`}>{meta.label}</span>
          <span className="text-(--ink-3) text-[13px]">→</span>
        </div>
      </div>
    </button>
  )
}

function VentasContent() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterTab>('recientes')
  const [filters, setFilters] = useState<OrderListFilters>(() => storeSalesFilters('recientes'))
  const [selectedSale, setSelectedSale] = useState<SellerOrderView | null>(null)
  const list = useSellerOrderList(filters)

  // Search only covers the loaded pages: the endpoint has no text filter.
  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase()
    return list.orders.filter((sale) => !q || sale.productLabel.toLowerCase().includes(q) || sale.orderCode.toLowerCase().includes(q))
  }, [search, list.orders])

  function selectFilter(tab: FilterTab) {
    setFilter(tab)
    setFilters(storeSalesFilters(tab))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="stock-search-wrap">
        <span className="stock-search-icon">🔍</span>
        <input
          type="search"
          className="stock-search"
          placeholder="Buscar producto o pedido..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="stock-filter-chips">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`stock-filter-chip${filter === tab.id ? ' selected' : ''}`}
            onClick={() => selectFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Link href={`/ventas/tienda/reporte/${filter}`} className="live-launch-btn w-full justify-center text-[13px]">
        <DownloadIcon />
        Descargar Reporte de {PERIOD_LABELS[filter]}
      </Link>

      <div className="flex flex-col gap-3">
        <span className="text-[10px] font-bold tracking-[0.16em] text-(--ink-3) uppercase px-0.5">
          Últimos Productos Vendidos
        </span>
        <div className="flex flex-col gap-3">
          {filteredSales.map((sale) => (
            <SaleRow key={sale.id} sale={sale} onOpen={() => setSelectedSale(sale)} />
          ))}
          <OrderListStatus
            list={list}
            visibleCount={filteredSales.length}
            emptyLabel={search.trim() ? `Sin resultados para "${search}"` : 'Aún no hay ventas en este periodo'}
          />
        </div>
      </div>

      {selectedSale && <SellerOrderDetailOverlay order={selectedSale} onClose={() => setSelectedSale(null)} />}
    </div>
  )
}

export function VentasTiendaScreen() {
  return (
    <>
      <Ambient />

      {/* ===== MOBILE ===== */}
      <div className="lg:hidden stage screen-enter">
        <div className="store-back-header">
          <Link href="/ventas" className="store-back-btn" aria-label="Volver">
            ←
          </Link>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[9px] font-bold tracking-[0.20em] text-(--ink-3) uppercase">Tienda</span>
            <span className="font-display font-bold text-[14px] text-(--ink-0) tracking-[0.06em] uppercase">
              Historial de Ventas
            </span>
          </div>
          <span className="w-8 h-8" />
        </div>

        <div className="px-5 pt-6 pb-2 reveal d1">
          <VentasContent />
        </div>

        <SellerBottomNav active="ventas" />
        <div className="h-24" />
      </div>

      {/* ===== DESKTOP ===== */}
      <div className="hidden lg:flex flex-col stage screen-enter">
        <div className="sticky top-0 z-20 flex items-center justify-between px-12 py-5 border-b border-(--line) bg-(--bg-0)/85 backdrop-blur-xl">
          <Link
            href="/ventas"
            className="flex items-center gap-2 text-[14px] font-semibold text-(--ink-2) hover:text-(--ink-0) transition-colors"
          >
            ← Volver
          </Link>
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-bold tracking-[0.20em] text-(--ink-3) uppercase">Tienda</span>
            <span className="font-display font-bold text-[14px] text-(--ink-0) tracking-[0.06em] uppercase">
              Historial de Ventas
            </span>
          </div>
          <span className="w-8 h-8" />
        </div>

        <div className="flex items-start justify-center py-10 px-8">
          <div className="w-full max-w-sm">
            <VentasContent />
          </div>
        </div>
      </div>
    </>
  )
}
