'use server'

import { API, parseProblem, requireToken, isNextInternalError, fetchWithAuth } from './fetchWithAuth'
import { isSessionRetryError, sessionRetryResult, type SessionRetryResult } from './auth/sessionRetry'
import {
  buildOrderListQuery,
  orderListErrorMessage,
  type BuyerOrderListFilters,
  type OrderListFilters,
  type OrderListItem,
  type Page,
} from './orderList'

export type OrderListResult =
  | { ok: true; page: Page<OrderListItem> }
  | { ok: false; error: string; code: string | null }
  | SessionRetryResult

async function fetchOrderList(path: string, query: string): Promise<OrderListResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}${path}?${query}`, { method: 'GET', cache: 'no-store' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor', code: null }
  }

  if (!res.ok) {
    const { message, code } = await parseProblem(res)
    return { ok: false, error: orderListErrorMessage(code, message), code }
  }

  return { ok: true, page: (await res.json()) as Page<OrderListItem> }
}

/** SELLER. Always pass `status` for sales views: without it OPEN (unpaid)
 * orders are included. */
export async function getSellerOrders(filters: OrderListFilters): Promise<OrderListResult> {
  return fetchOrderList('/api/seller/orders', buildOrderListQuery(filters))
}

/** BUYER. Own purchase history; no commission fields. */
export async function getBuyerOrders(filters: BuyerOrderListFilters): Promise<OrderListResult> {
  return fetchOrderList('/api/buyer/orders', buildOrderListQuery(filters))
}
