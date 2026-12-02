// Types and query building for the paginated order lists
// (GET /api/seller/orders and GET /api/buyer/orders). Pure: shared by server
// actions and client code.

import type { OrderResponse, SalesChannel } from './liveActions'
import { normalizeProblemCode } from './liveChat/chatErrors'

export type OrderStatus = OrderResponse['status']

/** Order as returned by the list endpoints. Commission fields only appear for
 * the seller of the order, from PAID on (absent otherwise, never null). */
export type OrderListItem = OrderResponse & {
  buyerId: string
  shippingAddress: string | null
  trackingNumber: string | null
  createdAt: string
  updatedAt: string
  commissionRate?: number
  commissionAmount?: number
}

/** Spring `Page<T>` (only the fields the frontend reads). */
export type Page<T> = {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
  empty: boolean
}

export type OrderListFilters = {
  channel?: SalesChannel
  /** Without status the seller list includes OPEN (unpaid) orders. */
  status?: readonly OrderStatus[]
  /** ISO instant or yyyy-MM-dd (UTC), inclusive. */
  from?: string
  /** ISO instant or yyyy-MM-dd (UTC), exclusive. */
  to?: string
  page?: number
  size?: number
}

export type BuyerOrderListFilters = Pick<OrderListFilters, 'status' | 'page' | 'size'>

export const ORDER_LIST_DEFAULT_SIZE = 20
export const ORDER_LIST_MAX_SIZE = 100

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.trunc(value)))

/** Query string for the order list endpoints. URLSearchParams encodes the `+`
 * of an offset as %2B, as the backend requires. */
export function buildOrderListQuery(filters: OrderListFilters): string {
  const params = new URLSearchParams()
  if (filters.channel) params.set('channel', filters.channel)
  if (filters.status?.length) params.set('status', filters.status.join(','))
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  params.set('page', String(Math.max(0, Math.trunc(filters.page ?? 0))))
  params.set('size', String(clamp(filters.size ?? ORDER_LIST_DEFAULT_SIZE, 1, ORDER_LIST_MAX_SIZE)))
  return params.toString()
}

/** `code` is the problem's `code`, else its `type` slug (both normalized). */
export function orderListErrorMessage(code: string | null, message: string): string {
  if (normalizeProblemCode(code) === 'INVALID_ORDER_FILTER') return 'Los filtros de pedidos no son válidos'
  return message
}
