// Maps seller order list items onto the Ventas screens. Only server data:
// fields the contract lacks (buyer name/phone, carrier, delivery estimate) are
// not part of the view.

import type { SalesChannel } from './liveActions'
import type { OrderListResult } from './orderActions'
import type { OrderListItem, OrderStatus } from './orderList'

export type SellerOrderView = {
  id: string
  orderCode: string
  productLabel: string
  imageUrl: string | null
  /** Products + shipping. Excludes the buyer service fee (platform charge). */
  amount: number
  currency: string
  status: OrderStatus
  channel: SalesChannel
  dateLabel: string
  timeLabel: string
  fullDateLabel: string
  shippingAddress: string | null
  trackingNumber: string | null
}

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; pillClass: string; rowClass: string }> = {
  OPEN: { label: 'Sin Pagar', pillClass: 'waiting', rowClass: 'pendiente' },
  PAID: { label: 'Por Enviar', pillClass: 'waiting', rowClass: 'pendiente' },
  SHIPPED: { label: 'En Camino', pillClass: 'scheduled', rowClass: 'en-camino' },
  DELIVERED: { label: 'Entregado', pillClass: 'paid', rowClass: 'entregado' },
  CANCELLED: { label: 'Cancelado', pillClass: 'danger', rowClass: 'alerta' },
}

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

const pad = (n: number) => String(n).padStart(2, '0')
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const daysBetween = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86_400_000)

export function toSellerOrderView(order: OrderListItem, now: Date): SellerOrderView {
  const liveItems = order.items.filter((item) => item.status !== 'EXPIRED')
  const first = liveItems[0] ?? order.items[0]
  const extra = liveItems.length > 1 ? ` +${liveItems.length - 1}` : ''

  const created = new Date(order.createdAt)
  const time = `${pad(created.getHours())}:${pad(created.getMinutes())}`
  const ago = daysBetween(created, now)
  const day = `${pad(created.getDate())} ${MONTHS[created.getMonth()]}`

  return {
    id: order.id,
    orderCode: `#${order.id.slice(0, 8).toUpperCase()}`,
    productLabel: `${first?.productName ?? 'Pedido'}${extra}`,
    imageUrl: first?.imageUrl ?? null,
    amount: order.productsSubtotal + order.shippingTotal,
    currency: order.currency,
    status: order.status,
    channel: order.salesChannel,
    dateLabel: ago === 0 ? 'HOY' : ago === 1 ? 'AYER' : day.slice(0, 6).toUpperCase(),
    timeLabel: time,
    fullDateLabel: `${ago === 0 ? 'Hoy' : ago === 1 ? 'Ayer' : day}, ${time}`,
    shippingAddress: order.shippingAddress,
    trackingNumber: order.trackingNumber,
  }
}

export type OrderTimelineStep = {
  label: string
  detail: string
  state: 'done' | 'current' | 'pending'
}

export function buildOrderTimeline(order: SellerOrderView): OrderTimelineStep[] {
  const shipped = order.status === 'SHIPPED' || order.status === 'DELIVERED'
  const delivered = order.status === 'DELIVERED'
  return [
    { label: 'Pedido Pagado', detail: order.fullDateLabel, state: 'done' },
    {
      label: 'Enviado',
      detail: order.trackingNumber ? `Guía ${order.trackingNumber}` : shipped ? 'Sin número de guía' : 'Pendiente de envío',
      state: shipped ? 'done' : 'current',
    },
    {
      label: 'Entregado',
      detail: delivered ? 'Confirmado por el comprador' : 'Pendiente',
      state: delivered ? 'done' : shipped ? 'current' : 'pending',
    },
  ]
}

export type SalesPeriod = 'recientes' | 'hoy' | 'semana' | 'mes'

const PERIOD_DAYS: Record<Exclude<SalesPeriod, 'recientes'>, number> = { hoy: 0, semana: 6, mes: 29 }

/** Inclusive lower bound (`from`) for a period: local midnight N days ago. */
export function periodStart(period: SalesPeriod, now: Date): string | undefined {
  if (period === 'recientes') return undefined
  const start = startOfDay(now)
  start.setDate(start.getDate() - PERIOD_DAYS[period])
  return start.toISOString()
}

/** Newest-first pages shift when new orders arrive: skip ids already listed. */
export function appendOrderPage(existing: SellerOrderView[], incoming: SellerOrderView[]): SellerOrderView[] {
  const seen = new Set(existing.map((o) => o.id))
  return [...existing, ...incoming.filter((o) => !seen.has(o.id))]
}

export const ORDER_LIST_NETWORK_ERROR = 'No se pudo conectar con el servidor'
export const ORDER_LIST_MALFORMED_ERROR = 'No se pudieron cargar los pedidos'

export type SellerOrderPageOutcome =
  | { ok: true; orders: SellerOrderView[]; nextPage: number; hasMore: boolean }
  | { ok: false; error: string }

/** Settles one order list request into a view outcome. Never rejects: a failed
 * request or a malformed response body becomes a user-facing error. */
export async function settleSellerOrderPage(request: Promise<OrderListResult>, now: Date): Promise<SellerOrderPageOutcome> {
  let res: OrderListResult
  try {
    res = await request
  } catch {
    return { ok: false, error: ORDER_LIST_NETWORK_ERROR }
  }
  if (!res.ok) return { ok: false, error: res.error }
  try {
    return {
      ok: true,
      orders: res.page.content.map((o) => toSellerOrderView(o, now)),
      nextPage: res.page.number + 1,
      hasMore: !res.page.last,
    }
  } catch {
    return { ok: false, error: ORDER_LIST_MALFORMED_ERROR }
  }
}
