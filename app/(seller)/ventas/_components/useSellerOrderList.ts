'use client'

import { useEffect, useState } from 'react'
import { getSellerOrders } from '@/lib/orderActions'
import type { OrderListFilters } from '@/lib/orderList'
import {
  appendOrderPage,
  settleSellerOrderPage,
  type SellerOrderPageOutcome,
  type SellerOrderView,
} from '@/lib/sellerOrderView'

type ListState = {
  filters: OrderListFilters
  attempt: number
  orders: SellerOrderView[]
  nextPage: number
  hasMore: boolean
  error: string | null
  loadingMore: boolean
}

/** Never rejects: request failures and malformed bodies resolve to an error outcome. */
function fetchPage(filters: OrderListFilters, page: number): Promise<SellerOrderPageOutcome> {
  return settleSellerOrderPage(getSellerOrders({ ...filters, page }), new Date())
}

/** Paged seller orders. `filters` must be referentially stable: a new object
 * reloads from page 0. `loading` is true until the first page arrives. */
export function useSellerOrderList(filters: OrderListFilters) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<ListState | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchPage(filters, 0).then((res) => {
      if (cancelled) return
      const base = { filters, attempt, loadingMore: false }
      setState(
        res.ok
          ? { ...base, orders: res.orders, nextPage: res.nextPage, hasMore: res.hasMore, error: null }
          : { ...base, orders: [], nextPage: 0, hasMore: false, error: res.error },
      )
    })
    return () => {
      cancelled = true
    }
  }, [filters, attempt])

  const current = state && state.filters === filters && state.attempt === attempt ? state : null

  function loadMore() {
    if (!current || !current.hasMore || current.loadingMore) return
    setState({ ...current, loadingMore: true, error: null })
    fetchPage(filters, current.nextPage).then((res) => {
      setState((s) => {
        if (!s || s.filters !== filters || s.attempt !== attempt) return s
        if (!res.ok) return { ...s, loadingMore: false, error: res.error }
        return { ...s, loadingMore: false, orders: appendOrderPage(s.orders, res.orders), nextPage: res.nextPage, hasMore: res.hasMore }
      })
    })
  }

  return {
    orders: current?.orders ?? [],
    loading: current === null,
    loadingMore: current?.loadingMore ?? false,
    hasMore: current?.hasMore ?? false,
    error: current?.error ?? null,
    loadMore,
    retry: () => setAttempt((n) => n + 1),
  }
}
