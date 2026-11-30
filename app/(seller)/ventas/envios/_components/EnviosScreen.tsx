'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Ambient } from '@/components/Ambient'
import { SellerBottomNav } from '@/components/SellerBottomNav'
import type { SalesChannel } from '@/lib/liveActions'
import type { OrderListFilters, OrderStatus } from '@/lib/orderList'
import { ORDER_STATUS_META, type SellerOrderView } from '@/lib/sellerOrderView'
import { OrderListStatus } from '../../_components/OrderListStatus'
import { SellerOrderDetailOverlay } from '../../_components/SellerOrderDetailOverlay'
import { useSellerOrderList } from '../../_components/useSellerOrderList'

type FilterTab = 'todos' | 'pendientes' | 'en-camino' | 'entregados'

// Shipping states per the handoff: PAID (to ship) and SHIPPED; DELIVERED is history.
const FILTER_TABS: { id: FilterTab; label: string; status: OrderStatus[] }[] = [
  { id: 'todos', label: 'Todos', status: ['PAID', 'SHIPPED'] },
  { id: 'pendientes', label: 'Pendientes', status: ['PAID'] },
  { id: 'en-camino', label: 'En Camino', status: ['SHIPPED'] },
  { id: 'entregados', label: 'Entregados', status: ['DELIVERED'] },
]

function ShipmentRow({ shipment, onOpen }: { shipment: SellerOrderView; onOpen: () => void }) {
  const meta = ORDER_STATUS_META[shipment.status]

  return (
    <button type="button" className={`live-order-row status-${meta.rowClass}`} onClick={onOpen}>
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <span className="text-[13px] font-bold text-(--ink-0) truncate">{shipment.productLabel}</span>
        <span className="text-[11px] text-(--ink-3)">
          {shipment.orderCode} · {shipment.dateLabel}
        </span>
      </div>
      <span className={`account-status-pill ${meta.pillClass} shrink-0`}>{meta.label}</span>
    </button>
  )
}

function EnviosContent() {
  const [channel, setChannel] = useState<SalesChannel>('LIVE')
  const [filter, setFilter] = useState<FilterTab>('todos')
  const [selectedShipment, setSelectedShipment] = useState<SellerOrderView | null>(null)

  const filters = useMemo<OrderListFilters>(
    () => ({ channel, status: FILTER_TABS.find((tab) => tab.id === filter)?.status }),
    [channel, filter]
  )
  const list = useSellerOrderList(filters)
  const activeLabel = filter === 'entregados' ? 'Historial de Entregas' : 'Envíos Activos'

  return (
    <div className="flex flex-col gap-6">
      <div className="channel-toggle">
        <button
          type="button"
          className={`channel-toggle-btn${channel === 'LIVE' ? ' active' : ''}`}
          onClick={() => setChannel('LIVE')}
        >
          Lives
        </button>
        <button
          type="button"
          className={`channel-toggle-btn${channel === 'STORE' ? ' active' : ''}`}
          onClick={() => setChannel('STORE')}
        >
          Tienda
        </button>
      </div>

      <div className="stock-filter-chips">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`stock-filter-chip${filter === tab.id ? ' selected' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {list.orders.length > 0 && (
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-bold tracking-[0.16em] text-(--ink-3) uppercase px-0.5">
            {activeLabel}
          </span>
          <div className="flex flex-col gap-3">
            {list.orders.map((shipment) => (
              <ShipmentRow key={shipment.id} shipment={shipment} onOpen={() => setSelectedShipment(shipment)} />
            ))}
          </div>
        </div>
      )}

      <OrderListStatus list={list} visibleCount={list.orders.length} emptyLabel="Sin envíos en esta categoría" />

      {selectedShipment && (
        <SellerOrderDetailOverlay order={selectedShipment} onClose={() => setSelectedShipment(null)} />
      )}
    </div>
  )
}

export function EnviosScreen() {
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
            <span className="text-[9px] font-bold tracking-[0.20em] text-(--ink-3) uppercase">Operación</span>
            <span className="font-display font-bold text-[14px] text-(--ink-0) tracking-[0.06em] uppercase">
              Gestión de Envíos
            </span>
          </div>
          <span className="w-8 h-8" />
        </div>

        <div className="px-5 pt-6 pb-2 reveal d1">
          <EnviosContent />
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
            <span className="text-[9px] font-bold tracking-[0.20em] text-(--ink-3) uppercase">Operación</span>
            <span className="font-display font-bold text-[14px] text-(--ink-0) tracking-[0.06em] uppercase">
              Gestión de Envíos
            </span>
          </div>
          <span className="w-8 h-8" />
        </div>

        <div className="flex items-start justify-center py-10 px-8">
          <div className="w-full max-w-sm">
            <EnviosContent />
          </div>
        </div>
      </div>
    </>
  )
}
